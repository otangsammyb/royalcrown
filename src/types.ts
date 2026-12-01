export type CutCategory =
  | 'Skin Fade'
  | 'Straight-Razor Shave'
  | 'Beard Sculpt'
  | 'Line-Up & Design'
  | 'Classic Scissor';

export const CUT_CATEGORIES: CutCategory[] = [
  'Skin Fade',
  'Straight-Razor Shave',
  'Beard Sculpt',
  'Line-Up & Design',
  'Classic Scissor',
];

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';

export interface ArtworkItem {
  id: string;
  title: string;
  category: CutCategory;
  barber: string;
  durationMins: number;
  bladeNotes: string;
  imageUrl: string;
  appreciations: number;
  featured: boolean;
  isSeeded: boolean;
  createdAt: string;
}

export interface CreateArtworkPayload {
  title: string;
  category: CutCategory;
  barber: string;
  durationMins: number;
  bladeNotes: string;
  imageDataUrl: string;
  featured?: boolean;
}

export interface ServiceItem {
  id: string;
  index: string;
  name: string;
  category: CutCategory;
  durationMins: number;
  description: string;
  ritualIncludes: string;
}

export interface MasterBarber {
  id: string;
  chairNumber: string;
  name: string;
  role: string;
  tenureYears: number;
  specialty: string;
  bio: string;
  portraitUrl?: string;
  initials: string;
}

export interface BookingRecord {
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
  status: BookingStatus;
  createdAt: string;
}

export interface CreateBookingPayload {
  clientName: string;
  clientContact: string;
  serviceId: string;
  barberName: string;
  date: string;
  timeSlot: string;
  notes: string;
}

export interface AdminStatus {
  claimed: boolean;
  envConfigured: boolean;
  supabaseConnected: boolean;
}
