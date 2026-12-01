import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  ImagePlus,
  Lock,
  LogOut,
  Pin,
  Trash2,
  Upload,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MASTER_BARBERS } from '../data/atelierData.ts';
import {
  CUT_CATEGORIES,
  type AdminStatus,
  type ArtworkItem,
  type BookingRecord,
  type BookingStatus,
  type CreateArtworkPayload,
  type CutCategory,
} from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface AdminStudioProps {
  artworks: ArtworkItem[];
  onRefreshArtworks: () => Promise<void>;
  onExitAdmin: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function AdminStudio({
  artworks,
  onRefreshArtworks,
  onExitAdmin,
}: AdminStudioProps) {
  // Token kept strictly in React memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [activeTab, setActiveTab] = useState<'upload' | 'bookings'>('upload');

  // Upload form state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CutCategory>('Skin Fade');
  const [barber, setBarber] = useState(MASTER_BARBERS[0].name);
  const [durationMins, setDurationMins] = useState(45);
  const [bladeNotes, setBladeNotes] = useState('');
  const [featured, setFeatured] = useState(false);
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [pendingArtId, setPendingArtId] = useState<string | null>(null);

  // Bookings state
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [bookingStorage, setBookingStorage] = useState<'supabase' | 'local'>('local');
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);

  const loadAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (!res.ok) return;
      const data = (await res.json()) as AdminStatus;
      setAdminStatus(data);
    } catch {
      // Ignore network blip
    }
  }, []);

  const fetchBookings = useCallback(
    async (token: string) => {
      setIsLoadingBookings(true);
      setBookingError(null);
      try {
        const res = await fetch('/api/bookings', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setAuthToken(null);
          return;
        }
        const data = (await res.json()) as {
          bookings?: BookingRecord[];
          storage?: 'supabase' | 'local';
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || 'Could not load reservations.');
        }
        setBookings(data.bookings || []);
        setBookingStorage(data.storage || 'local');
      } catch (err) {
        setBookingError(err instanceof Error ? err.message : 'Unable to load bookings.');
      } finally {
        setIsLoadingBookings(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadAdminStatus();
  }, [loadAdminStatus]);

  useEffect(() => {
    if (authToken) {
      void fetchBookings(authToken);
    }
  }, [authToken, fetchBookings]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const isClaimFlow = adminStatus !== null && !adminStatus.claimed;
    if (isClaimFlow) {
      if (passcodeInput.trim().length < 6) {
        setAuthError('Choose a passcode with at least 6 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setIsAuthenticating(true);
    try {
      const endpoint = isClaimFlow ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setAuthToken(data.token);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      await loadAdminStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const processFile = async (file: File) => {
    setUploadFeedback(null);
    if (!file.type.startsWith('image/')) {
      setUploadFeedback({
        type: 'error',
        message: 'Please select a JPEG, PNG, or WebP photograph.',
      });
      return;
    }
    try {
      const optimized = await compressImageToDataUrl(file);
      setImageDataUrl(optimized);
      setFileName(file.name);
    } catch (err) {
      setUploadFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to process image.',
      });
    }
  };

  const handlePublishCut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setUploadFeedback(null);

    if (!imageDataUrl) {
      setUploadFeedback({
        type: 'error',
        message: 'Please select or drop a photograph of the finished cut or shave.',
      });
      return;
    }
    if (title.trim().length < 2) {
      setUploadFeedback({
        type: 'error',
        message: 'Please enter a descriptive plate title.',
      });
      return;
    }

    setIsPublishing(true);
    try {
      const payload: CreateArtworkPayload = {
        title: title.trim(),
        category,
        barber,
        durationMins,
        bladeNotes: bladeNotes.trim(),
        imageDataUrl,
        featured,
      };
      const res = await fetch('/api/artworks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Upload failed.');

      setTitle('');
      setBladeNotes('');
      setImageDataUrl('');
      setFileName('');
      setFeatured(false);
      setUploadFeedback({
        type: 'success',
        message: 'Published to the RoyalCrown public lookbook.',
      });
      await onRefreshArtworks();
    } catch (err) {
      setUploadFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not publish plate.',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleToggleFeatured = async (art: ArtworkItem) => {
    if (!authToken) return;
    setPendingArtId(art.id);
    try {
      const res = await fetch(`/api/artworks/${encodeURIComponent(art.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ featured: !art.featured }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      if (res.ok) await onRefreshArtworks();
    } finally {
      setPendingArtId(null);
    }
  };

  const handleDeleteArtwork = async (id: string) => {
    if (!authToken) return;
    setPendingArtId(id);
    try {
      const res = await fetch(`/api/artworks/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      if (res.ok) await onRefreshArtworks();
    } finally {
      setPendingArtId(null);
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: BookingStatus) => {
    if (!authToken) return;
    setPendingBookingId(id);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      const data = (await res.json()) as { booking?: BookingRecord };
      if (res.ok && data.booking) {
        setBookings((prev) => prev.map((b) => (b.id === id ? data.booking! : b)));
      }
    } finally {
      setPendingBookingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) =>
    bookingFilter === 'all' ? true : b.status === bookingFilter,
  );

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F1EA]">
      {/* Admin Top Bar (3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-[#0B0B0D] border-b border-[#222227]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onExitAdmin();
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0"
          >
            RoyalCrown
          </a>

          <div className="hidden sm:flex items-center gap-6 text-xs text-[#9E978B]">
            <span>Admin Studio</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              {adminStatus?.supabaseConnected ? 'Supabase Connected' : 'Local Preview Store'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {authToken && (
              <button
                type="button"
                onClick={() => setAuthToken(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#141417] border border-[#2C2C32] text-xs font-medium text-[#D6D0C4] hover:text-[#F4F1EA] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#C59B43] hover:bg-[#D4AD56] text-[#0B0B0D] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Public Site</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
        {!authToken ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="max-w-md mx-auto bg-[#141417] border border-[#28282F] p-8 mt-6"
          >
            <div className="w-10 h-10 bg-[#1B1B20] border border-[#2E2E35] flex items-center justify-center text-[#C59B43] mb-5">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>

            {adminStatus && !adminStatus.claimed ? (
              <>
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C59B43] mb-1.5">
                  First-Run Setup
                </p>
                <h1 className="font-display text-3xl font-semibold text-[#F4F1EA]">
                  Claim Admin Studio
                </h1>
                <p className="text-sm text-[#9E978B] mt-2 leading-relaxed">
                  Set the studio passcode for RoyalCrown barbers to upload fresh shaves and manage
                  client reservations.
                </p>
              </>
            ) : (
              <>
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C59B43] mb-1.5">
                  Owner & Barber Access
                </p>
                <h1 className="font-display text-3xl font-semibold text-[#F4F1EA]">
                  Enter Admin Studio
                </h1>
                <p className="text-sm text-[#9E978B] mt-2 leading-relaxed">
                  Sign in with your studio passcode to publish cuts to the lookbook and review chair
                  bookings.
                </p>
              </>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-xs font-medium text-[#D6D0C4] mb-1.5"
                >
                  Studio Passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full bg-[#0F0F12] border border-[#2C2C32] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#C59B43]"
                />
              </div>

              {adminStatus && !adminStatus.claimed && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-medium text-[#D6D0C4] mb-1.5"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    required
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Repeat passcode"
                    className="w-full bg-[#0F0F12] border border-[#2C2C32] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#C59B43]"
                  />
                </div>
              )}

              {authError && (
                <div className="bg-[#231414] border border-[#5A2B2B] px-3.5 py-2.5 text-xs text-[#F2B8B8]">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full py-3 bg-[#C59B43] hover:bg-[#D4AD56] text-[#0B0B0D] text-xs font-semibold tracking-wide transition-colors cursor-pointer disabled:opacity-60"
              >
                {isAuthenticating
                  ? 'Verifying...'
                  : adminStatus && !adminStatus.claimed
                    ? 'Claim & Open Studio'
                    : 'Unlock Admin Studio'}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="space-y-8"
          >
            {/* Studio Header & Segmented Switch */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#222227]">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#C59B43] mb-2">
                  RoyalCrown Backstage
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                  Barber Upload & Chair Operations
                </h1>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#121215] border border-[#26262C] self-start">
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'upload'
                      ? 'bg-[#C59B43] text-[#0B0B0D]'
                      : 'text-[#B8B2A6] hover:text-[#F4F1EA]'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload & Gallery ({artworks.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'bookings'
                      ? 'bg-[#C59B43] text-[#0B0B0D]'
                      : 'text-[#B8B2A6] hover:text-[#F4F1EA]'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bookings ({bookings.length})</span>
                </button>
              </div>
            </div>

            {activeTab === 'upload' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: Publish New Cut Form */}
                <section className="lg:col-span-5 bg-[#141417] border border-[#26262C] p-6">
                  <h2 className="font-display text-2xl font-semibold text-[#F4F1EA] mb-1">
                    Publish Fresh Cut or Shave
                  </h2>
                  <p className="text-xs text-[#9E978B] mb-5">
                    Photographs uploaded here appear immediately on the public RoyalCrown lookbook.
                  </p>

                  <form onSubmit={handlePublishCut} className="space-y-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void processFile(file);
                      }}
                    />

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) void processFile(file);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`aspect-[4/3] border border-dashed flex flex-col items-center justify-center text-center p-4 cursor-pointer transition-colors overflow-hidden relative ${
                        isDragging
                          ? 'border-[#C59B43] bg-[#1D1A12]'
                          : 'border-[#383840] bg-[#0F0F12] hover:border-[#C59B43]'
                      }`}
                    >
                      {imageDataUrl ? (
                        <>
                          <img
                            src={imageDataUrl}
                            alt="Preview of uploaded cut"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-2.5 left-2.5 right-2.5 bg-[#0B0B0D] border border-[#2C2C32] py-1 px-2.5 text-[11px] text-[#F4F1EA] truncate">
                            {fileName || 'Click to change photo'}
                          </span>
                        </>
                      ) : (
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 bg-[#1A1A1F] border border-[#2C2C32] flex items-center justify-center text-[#C59B43] mb-2.5">
                            <Camera className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <p className="text-xs font-medium text-[#F4F1EA]">
                            Drop chair photo or click to browse
                          </p>
                          <span className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 bg-[#1B1B20] border border-[#2F2F36] text-[11px] text-[#D6D0C4]">
                            <ImagePlus className="w-3 h-3 text-[#C59B43]" aria-hidden="true" />
                            <span>Select Image</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="adm-title" className="block text-xs font-medium text-[#D6D0C4] mb-1">
                        Plate Title
                      </label>
                      <input
                        id="adm-title"
                        type="text"
                        required
                        maxLength={90}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Low Drop Skin Fade & Razor Part"
                        className="w-full bg-[#0F0F12] border border-[#2C2C32] px-3 py-2 text-sm text-[#F4F1EA] focus:outline-none focus:border-[#C59B43]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="adm-cat"
                          className="block text-xs font-medium text-[#D6D0C4] mb-1"
                        >
                          Discipline
                        </label>
                        <select
                          id="adm-cat"
                          value={category}
                          onChange={(e) => setCategory(e.target.value as CutCategory)}
                          className="w-full bg-[#0F0F12] border border-[#2C2C32] px-2.5 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C59B43]"
                        >
                          {CUT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-barber"
                          className="block text-xs font-medium text-[#D6D0C4] mb-1"
                        >
                          Master Barber
                        </label>
                        <select
                          id="adm-barber"
                          value={barber}
                          onChange={(e) => setBarber(e.target.value)}
                          className="w-full bg-[#0F0F12] border border-[#2C2C32] px-2.5 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C59B43]"
                        >
                          {MASTER_BARBERS.map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#D6D0C4] mb-1.5">
                        Chair Time
                      </span>
                      <div className="flex items-center gap-2">
                        {[30, 45, 60, 90].map((mins) => (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => setDurationMins(mins)}
                            className={`px-3 py-1.5 text-xs font-mono tabular-nums border cursor-pointer ${
                              durationMins === mins
                                ? 'bg-[#C59B43] text-[#0B0B0D] border-[#C59B43] font-semibold'
                                : 'bg-[#0F0F12] text-[#B8B2A6] border-[#2C2C32]'
                            }`}
                          >
                            {mins}m
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="adm-notes" className="block text-xs font-medium text-[#D6D0C4] mb-1">
                        Blade & Finish Notes
                      </label>
                      <textarea
                        id="adm-notes"
                        rows={3}
                        maxLength={320}
                        value={bladeNotes}
                        onChange={(e) => setBladeNotes(e.target.value)}
                        placeholder="Guard graduation, razor detailing, hot-towel finish..."
                        className="w-full bg-[#0F0F12] border border-[#2C2C32] px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C59B43] resize-none"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[#D6D0C4] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="w-4 h-4 accent-[#C59B43]"
                      />
                      <span>Pin as Signature Plate</span>
                    </label>

                    {uploadFeedback && (
                      <div
                        className={`px-3.5 py-2.5 text-xs border ${
                          uploadFeedback.type === 'success'
                            ? 'bg-[#132018] border-[#2B593B] text-[#B7E4C7]'
                            : 'bg-[#231414] border-[#5A2B2B] text-[#F2B8B8]'
                        }`}
                      >
                        {uploadFeedback.message}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isPublishing}
                      className="w-full py-3 bg-[#C59B43] hover:bg-[#D4AD56] text-[#0B0B0D] text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {isPublishing ? 'Publishing Plate...' : 'Publish to Lookbook'}
                    </button>
                  </form>
                </section>

                {/* Right: Gallery Curation */}
                <section className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                      Archived Lookbook Plates
                    </h2>
                    <span className="text-xs font-mono text-[#9E978B] tabular-nums">
                      {artworks.length} Total
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {artworks.map((art) => (
                      <article
                        key={art.id}
                        className="bg-[#141417] border border-[#26262C] flex flex-col justify-between"
                      >
                        <div className="aspect-[4/3] bg-[#0F0F12] overflow-hidden border-b border-[#222227]">
                          <ResilientImage
                            src={art.imageUrl}
                            alt={art.title}
                            fallbackTitle={art.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="p-4">
                          <div className="text-[11px] text-[#9E978B] flex items-center gap-1.5">
                            {art.featured && (
                              <>
                                <span className="text-[#C59B43] font-medium">Signature</span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span>{art.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{art.barber}</span>
                          </div>
                          <h3 className="font-display text-xl font-semibold text-[#F4F1EA] mt-1">
                            {art.title}
                          </h3>

                          <div className="mt-4 pt-3 border-t border-[#222227] flex items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={pendingArtId === art.id}
                              onClick={() => void handleToggleFeatured(art)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border cursor-pointer ${
                                art.featured
                                  ? 'bg-[#C59B43] text-[#0B0B0D] border-[#C59B43]'
                                  : 'bg-[#1A1A1F] text-[#D6D0C4] border-[#2E2E35] hover:border-[#C59B43]'
                              }`}
                            >
                              <Pin className="w-3 h-3" aria-hidden="true" />
                              <span>{art.featured ? 'Pinned' : 'Pin Lead'}</span>
                            </button>

                            <button
                              type="button"
                              disabled={pendingArtId === art.id}
                              onClick={() => void handleDeleteArtwork(art.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#1F1515] border border-[#4A2626] text-[#E5A5A5] hover:bg-[#2B1A1A] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            ) : (
              /* Bookings Ledger Tab */
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                      Chair Reservations Ledger
                    </h2>
                    <p className="text-xs text-[#9E978B] mt-1">
                      Storage backend:{' '}
                      <span className="text-[#C59B43] font-medium">
                        {bookingStorage === 'supabase'
                          ? 'Supabase PostgreSQL (public.bookings)'
                          : 'Local Server Store (add SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY in Secrets to sync Supabase)'}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-[#121215] border border-[#26262C] p-1 self-start">
                    {(['all', 'confirmed', 'completed', 'cancelled'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setBookingFilter(status)}
                        className={`px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                          bookingFilter === status
                            ? 'bg-[#C59B43] text-[#0B0B0D] font-semibold'
                            : 'text-[#B8B2A6] hover:text-[#F4F1EA]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {bookingError && (
                  <div className="bg-[#231414] border border-[#5A2B2B] p-4 text-xs text-[#F2B8B8]">
                    {bookingError}
                  </div>
                )}

                {isLoadingBookings ? (
                  <div className="bg-[#141417] border border-[#26262C] p-8 text-xs text-[#9E978B]">
                    Loading chair reservations...
                  </div>
                ) : filteredBookings.length === 0 ? (
                  <div className="bg-[#141417] border border-[#26262C] p-10 text-center">
                    <p className="font-display text-2xl text-[#F4F1EA]">
                      No reservations in this view.
                    </p>
                    <p className="text-xs text-[#9E978B] mt-1">
                      Client bookings submitted on the public site will appear here immediately.
                    </p>
                  </div>
                ) : (
                  <div className="bg-[#141417] border border-[#26262C] overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#242429] text-[#9E978B] bg-[#101013]">
                          <th className="py-3.5 px-4 font-medium">Code</th>
                          <th className="py-3.5 px-4 font-medium">Client</th>
                          <th className="py-3.5 px-4 font-medium">Service</th>
                          <th className="py-3.5 px-4 font-medium">Master Barber</th>
                          <th className="py-3.5 px-4 font-medium">Schedule</th>
                          <th className="py-3.5 px-4 font-medium">Status</th>
                          <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#222227]">
                        {filteredBookings.map((bk) => (
                          <tr key={bk.id} className="hover:bg-[#18181C]">
                            <td className="py-3.5 px-4 font-mono text-[#C59B43] tabular-nums whitespace-nowrap">
                              {bk.confirmationCode}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-[#F4F1EA]">{bk.clientName}</div>
                              <div className="text-[#9E978B]">{bk.clientContact}</div>
                            </td>
                            <td className="py-3.5 px-4 text-[#D6D0C4]">
                              <div>{bk.serviceName}</div>
                              {bk.notes && (
                                <div className="text-[#8E887E] mt-0.5 max-w-xs truncate">
                                  {bk.notes}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-[#D6D0C4] whitespace-nowrap">
                              {bk.barberName}
                            </td>
                            <td className="py-3.5 px-4 font-mono tabular-nums text-[#F4F1EA] whitespace-nowrap">
                              {bk.date} · {bk.timeSlot}
                            </td>
                            <td className="py-3.5 px-4 capitalize whitespace-nowrap">
                              <span
                                className={
                                  bk.status === 'completed'
                                    ? 'text-[#8FD19E]'
                                    : bk.status === 'cancelled'
                                      ? 'text-[#E5989B]'
                                      : 'text-[#C59B43]'
                                }
                              >
                                {bk.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                {bk.status !== 'completed' && (
                                  <button
                                    type="button"
                                    disabled={pendingBookingId === bk.id}
                                    onClick={() =>
                                      void handleUpdateBookingStatus(bk.id, 'completed')
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#16231A] border border-[#2C4F36] text-[#A8DFB5] hover:bg-[#1E3024] cursor-pointer"
                                  >
                                    <Check className="w-3 h-3" aria-hidden="true" />
                                    <span>Complete</span>
                                  </button>
                                )}
                                {bk.status !== 'cancelled' && (
                                  <button
                                    type="button"
                                    disabled={pendingBookingId === bk.id}
                                    onClick={() =>
                                      void handleUpdateBookingStatus(bk.id, 'cancelled')
                                    }
                                    className="px-2.5 py-1 bg-[#221616] border border-[#4D2A2A] text-[#E5A5A5] hover:bg-[#2E1D1D] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
