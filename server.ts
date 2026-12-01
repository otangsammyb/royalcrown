import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'royalcrown-db.json');
const ADMIN_AUTH_PATH = path.resolve(DATA_DIR, 'admin-auth.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

interface ArtworkRecord {
  id: string;
  title: string;
  category: string;
  barber: string;
  durationMins: number;
  bladeNotes: string;
  imageUrl: string;
  appreciations: number;
  featured: boolean;
  isSeeded: boolean;
  createdAt: string;
}

interface BookingRecord {
  id: string;
  confirmationCode: string;
  clientName: string;
  clientContact: string;
  serviceId: string;
  serviceName: string;
  barberName: string;
  date: string;
  timeSlot: string;
  notes: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

interface SupabaseBookingRow {
  id: string;
  confirmation_code: string;
  client_name: string;
  client_contact: string;
  service_id: string;
  service_name: string;
  barber_name: string;
  date: string;
  time_slot: string;
  notes: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}

interface DatabaseSchema {
  artworks: ArtworkRecord[];
  bookings: BookingRecord[];
}

interface AdminCredentialFile {
  salt: string;
  hash: string;
  claimedAt: string;
}

const ALLOWED_CATEGORIES = new Set([
  'Skin Fade',
  'Straight-Razor Shave',
  'Beard Sculpt',
  'Line-Up & Design',
  'Classic Scissor',
]);

const ALLOWED_BOOKING_STATUSES = new Set(['confirmed', 'completed', 'cancelled']);

const SEED_ARTWORKS: ArtworkRecord[] = [
  {
    id: 'seed-high-skin-fade',
    title: 'Architectural High Skin Fade',
    category: 'Skin Fade',
    barber: 'Marcus Vance',
    durationMins: 45,
    bladeNotes:
      'Zero-gap foil transition with crisp temple geometry, natural crown texture, and razor-finished nape taper.',
    imageUrl: '/src/assets/images/cut_precision_fade_1796161750998.jpg',
    appreciations: 38,
    featured: true,
    isSeeded: true,
    createdAt: '2026-11-28T16:30:00.000Z',
  },
  {
    id: 'seed-hot-towel-shave',
    title: 'Savile Hot Towel Straight Shave',
    category: 'Straight-Razor Shave',
    barber: 'Julian Sterling',
    durationMins: 45,
    bladeNotes:
      'Three-pass Japanese Feather single-blade ritual with cedarwood lather, eucalyptus steam towels, and cold alum seal.',
    imageUrl: '/src/assets/images/cut_razor_shave_1796161751585.jpg',
    appreciations: 52,
    featured: false,
    isSeeded: true,
    createdAt: '2026-11-27T14:15:00.000Z',
  },
  {
    id: 'seed-beard-sculpt',
    title: 'Tailored Beard & Classic Side Part',
    category: 'Beard Sculpt',
    barber: 'Darius Thorne',
    durationMins: 60,
    bladeNotes:
      'Scissor-over-comb crown graduation paired with a razor-defined cheek contour and cold-pressed argan conditioning.',
    imageUrl: '/src/assets/images/cut_beard_sculpt_1796161751139.jpg',
    appreciations: 41,
    featured: false,
    isSeeded: true,
    createdAt: '2026-11-26T11:45:00.000Z',
  },
  {
    id: 'seed-textured-crop',
    title: 'Textured French Crop & Razor Line',
    category: 'Line-Up & Design',
    barber: 'Rafael Costa',
    durationMins: 45,
    bladeNotes:
      'Point-cut fringe texture, seamless low drop taper, and subtle straight-razor temple accent finished with matte clay.',
    imageUrl: '/src/assets/images/cut_textured_crop_1796161752555.jpg',
    appreciations: 29,
    featured: false,
    isSeeded: true,
    createdAt: '2026-11-25T17:10:00.000Z',
  },
];

function ensureStorage(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      artworks: SEED_ARTWORKS,
      bookings: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readDatabase(): DatabaseSchema {
  ensureStorage();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      artworks: Array.isArray(parsed.artworks) ? parsed.artworks : SEED_ARTWORKS,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return { artworks: SEED_ARTWORKS, bookings: [] };
  }
}

function writeDatabase(data: DatabaseSchema): void {
  ensureStorage();
  const tempPath = `${DB_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_PATH);
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || '';
}

function readAdminCredential(): AdminCredentialFile | null {
  ensureStorage();
  if (!fs.existsSync(ADMIN_AUTH_PATH)) return null;
  try {
    const raw = fs.readFileSync(ADMIN_AUTH_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AdminCredentialFile>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string, saltHex: string): Buffer {
  return crypto.scryptSync(passcode, Buffer.from(saltHex, 'hex'), 64);
}

function verifyPasscode(passcode: string): boolean {
  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    const candidateDigest = crypto.createHash('sha256').update(passcode).digest();
    const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(candidateDigest, expectedDigest);
  }

  const stored = readAdminCredential();
  if (!stored) return false;
  const candidateHash = hashPasscode(passcode, stored.salt);
  const expectedHash = Buffer.from(stored.hash, 'hex');
  if (candidateHash.length !== expectedHash.length) return false;
  return crypto.timingSafeEqual(candidateHash, expectedHash);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 12 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest();
  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return false;
  }
  if (providedSig.length !== expectedSig.length) return false;
  if (!crypto.timingSafeEqual(providedSig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin sign-in is required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function mapSupabaseBooking(row: SupabaseBookingRow): BookingRecord {
  return {
    id: row.id,
    confirmationCode: row.confirmation_code,
    clientName: row.client_name,
    clientContact: row.client_contact,
    serviceId: row.service_id,
    serviceName: row.service_name,
    barberName: row.barber_name,
    date: row.date,
    timeSlot: row.time_slot,
    notes: row.notes || '',
    status: row.status || 'confirmed',
    createdAt: row.created_at,
  };
}

async function startServer(): Promise<void> {
  ensureStorage();
  const app = express();

  app.use(express.json({ limit: '16mb' }));
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'deny',
      maxAge: '7d',
    }),
  );

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'royalcrown', supabaseConnected: Boolean(supabase) });
  });

  // Admin status & auth routes
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envConfigured = Boolean(getEnvPasscode());
    const claimed = envConfigured || Boolean(readAdminCredential());
    res.json({
      claimed,
      envConfigured,
      supabaseConnected: Boolean(supabase),
    });
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (getEnvPasscode() || readAdminCredential()) {
      res.status(409).json({ error: 'Admin Studio passcode is already configured.' });
      return;
    }

    const passcode = sanitizeText((req.body as Record<string, unknown>).passcode, 128);
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Choose an admin passcode of at least 6 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt).toString('hex');
    const record: AdminCredentialFile = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(ADMIN_AUTH_PATH, JSON.stringify(record, null, 2), {
        encoding: 'utf-8',
        flag: 'wx',
      });
    } catch {
      res.status(409).json({ error: 'Admin Studio passcode has already been claimed.' });
      return;
    }

    res.status(201).json({ token: signAdminToken() });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const passcode = sanitizeText((req.body as Record<string, unknown>).passcode, 128);
    if (!passcode || !verifyPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  // Public Lookbook read + appreciation
  app.get('/api/artworks', (req: Request, res: Response) => {
    const db = readDatabase();
    const categoryFilter = sanitizeText(req.query.category, 60);
    const barberFilter = sanitizeText(req.query.barber, 80);

    const items = db.artworks
      .filter((item) => {
        if (categoryFilter && categoryFilter !== 'All' && item.category !== categoryFilter) {
          return false;
        }
        if (barberFilter && barberFilter !== 'All' && item.barber !== barberFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

    res.json({ artworks: items });
  });

  app.post('/api/artworks/:id/appreciate', (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 80);
    const db = readDatabase();
    const target = db.artworks.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }
    target.appreciations += 1;
    writeDatabase(db);
    res.json({ artwork: target });
  });

  // Protected Admin Studio Artwork mutations
  app.post('/api/artworks', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const title = sanitizeText(body.title, 90);
    const category = sanitizeText(body.category, 50);
    const barber = sanitizeText(body.barber, 60);
    const bladeNotes = sanitizeText(body.bladeNotes, 320);
    const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl.trim() : '';
    const durationRaw = Number(body.durationMins);
    const durationMins =
      Number.isFinite(durationRaw) && durationRaw >= 15 && durationRaw <= 180
        ? Math.round(durationRaw)
        : 45;
    const featured = Boolean(body.featured);

    if (!title || title.length < 2) {
      res.status(400).json({ error: 'Please provide a descriptive cut or shave title.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Please select a valid grooming category.' });
      return;
    }
    if (!barber) {
      res.status(400).json({ error: 'Please select the barber who crafted this work.' });
      return;
    }

    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(
      imageDataUrl,
    );
    if (!match) {
      res.status(400).json({
        error: 'Please upload a valid JPEG, PNG, or WebP photograph.',
      });
      return;
    }

    const mimeSubtype = match[1].toLowerCase();
    const ext = mimeSubtype === 'jpeg' || mimeSubtype === 'jpg' ? 'jpg' : mimeSubtype;
    const buffer = Buffer.from(match[2], 'base64');

    if (buffer.byteLength === 0 || buffer.byteLength > 10 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be under 10 MB.' });
      return;
    }

    const fileId = `cut_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const filename = `${fileId}.${ext}`;
    const outputPath = path.resolve(UPLOADS_DIR, filename);

    if (!outputPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(outputPath, buffer);

    const newArtwork: ArtworkRecord = {
      id: fileId,
      title,
      category,
      barber,
      durationMins,
      bladeNotes:
        bladeNotes ||
        `Crafted at RoyalCrown by ${barber} with tailored blade precision and hot-towel finish.`,
      imageUrl: `/uploads/${filename}`,
      appreciations: 1,
      featured,
      isSeeded: false,
      createdAt: new Date().toISOString(),
    };

    const db = readDatabase();
    if (featured) {
      db.artworks = db.artworks.map((art) => ({ ...art, featured: false }));
    }
    db.artworks.unshift(newArtwork);
    writeDatabase(db);

    res.status(201).json({ artwork: newArtwork });
  });

  app.patch('/api/artworks/:id', requireAdmin, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 80);
    const body = req.body as Record<string, unknown>;
    const db = readDatabase();
    const target = db.artworks.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }

    if (typeof body.featured === 'boolean') {
      if (body.featured) {
        db.artworks = db.artworks.map((item) => ({
          ...item,
          featured: item.id === id,
        }));
      } else {
        target.featured = false;
      }
    }

    const updated = db.artworks.find((item) => item.id === id);
    writeDatabase(db);
    res.json({ artwork: updated });
  });

  app.delete('/api/artworks/:id', requireAdmin, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 80);
    const db = readDatabase();
    const existing = db.artworks.find((item) => item.id === id);
    if (!existing) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }

    if (!existing.isSeeded && existing.imageUrl.startsWith('/uploads/')) {
      const safeName = path.basename(existing.imageUrl);
      const targetPath = path.resolve(UPLOADS_DIR, safeName);
      if (targetPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
    }

    db.artworks = db.artworks.filter((item) => item.id !== id);
    writeDatabase(db);
    res.json({ deletedId: id });
  });

  // Bookings: Public POST + Protected Admin GET/PATCH, backed by Supabase when configured
  app.post('/api/bookings', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const clientName = sanitizeText(body.clientName, 80);
    const clientContact = sanitizeText(body.clientContact, 100);
    const serviceId = sanitizeText(body.serviceId, 60);
    const serviceName = sanitizeText(body.serviceName, 100);
    const barberName = sanitizeText(body.barberName, 60);
    const date = sanitizeText(body.date, 20);
    const timeSlot = sanitizeText(body.timeSlot, 20);
    const notes = sanitizeText(body.notes, 280);

    if (!clientName || clientName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!clientContact || clientContact.length < 5) {
      res.status(400).json({ error: 'Please provide an email address or phone number.' });
      return;
    }
    if (!serviceId || !serviceName || !barberName || !date || !timeSlot) {
      res.status(400).json({ error: 'Please select a service, barber, date, and time.' });
      return;
    }

    const codeNum = 1000 + crypto.randomInt(0, 8999);
    const booking: BookingRecord = {
      id: `bk_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      confirmationCode: `RC-${codeNum}`,
      clientName,
      clientContact,
      serviceId,
      serviceName,
      barberName,
      date,
      timeSlot,
      notes,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          id: booking.id,
          confirmation_code: booking.confirmationCode,
          client_name: booking.clientName,
          client_contact: booking.clientContact,
          service_id: booking.serviceId,
          service_name: booking.serviceName,
          barber_name: booking.barberName,
          date: booking.date,
          time_slot: booking.timeSlot,
          notes: booking.notes,
          status: booking.status,
          created_at: booking.createdAt,
        })
        .select('*')
        .single();

      if (error || !data) {
        console.error('Supabase booking insert failed:', error?.message);
        res.status(502).json({
          error: 'Could not save reservation to Supabase. Please verify your bookings table.',
        });
        return;
      }

      res.status(201).json({
        booking: mapSupabaseBooking(data as SupabaseBookingRow),
        storage: 'supabase',
      });
      return;
    }

    const db = readDatabase();
    db.bookings.unshift(booking);
    writeDatabase(db);
    res.status(201).json({ booking, storage: 'local' });
  });

  app.get('/api/bookings', requireAdmin, async (_req: Request, res: Response) => {
    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase bookings fetch failed:', error.message);
        res.status(502).json({
          error: 'Unable to fetch bookings from Supabase.',
        });
        return;
      }

      const bookings = ((data || []) as SupabaseBookingRow[]).map(mapSupabaseBooking);
      res.json({ bookings, storage: 'supabase' });
      return;
    }

    const db = readDatabase();
    const sorted = [...db.bookings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    res.json({ bookings: sorted, storage: 'local' });
  });

  app.patch('/api/bookings/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 80);
    const status = sanitizeText((req.body as Record<string, unknown>).status, 20);

    if (!ALLOWED_BOOKING_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid booking status.' });
      return;
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select('*')
        .single();

      if (error || !data) {
        res.status(404).json({ error: 'Booking not found in Supabase.' });
        return;
      }

      res.json({ booking: mapSupabaseBooking(data as SupabaseBookingRow) });
      return;
    }

    const db = readDatabase();
    const target = db.bookings.find((b) => b.id === id);
    if (!target) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    target.status = status as BookingRecord['status'];
    writeDatabase(db);
    res.json({ booking: target });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RoyalCrown atelier server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RoyalCrown server:', err);
  process.exit(1);
});
