import type { MasterBarber, ServiceItem } from '../types.ts';

export const HERO_ATELIER_IMAGE =
  '/src/assets/images/hero_royalcrown_atelier_1796161751320.jpg';

export const MASTER_BARBERS: MasterBarber[] = [
  {
    id: 'julian-sterling',
    chairNumber: 'Chair 01',
    name: 'Julian Sterling',
    role: 'Founder & Master Razor',
    tenureYears: 18,
    specialty: 'Straight-Razor Shave · Classic Scissor',
    bio: 'Trained on Jermyn Street and Savile Row. Specializes in three-pass wet shaves, hot eucalyptus towel rituals, and structured executive scissor work.',
    portraitUrl: '/src/assets/images/barber_master_portrait_1796161754208.jpg',
    initials: 'JS',
  },
  {
    id: 'marcus-vance',
    chairNumber: 'Chair 02',
    name: 'Marcus Vance',
    role: 'Senior Fade Architect',
    tenureYears: 11,
    specialty: 'Skin Fade · Geometric Line-Up',
    bio: 'Known for seamless zero-gap foil transitions, sharp temple architecture, and precision beard blending built for clean grow-out.',
    initials: 'MV',
  },
  {
    id: 'darius-thorne',
    chairNumber: 'Chair 03',
    name: 'Darius Thorne',
    role: 'Beard & Texture Specialist',
    tenureYears: 9,
    specialty: 'Beard Sculpt · Scissor Graduation',
    bio: 'Sculpts full-weight beards to match jawline bone structure, paired with natural-movement scissor crops and botanical conditioning.',
    initials: 'DT',
  },
  {
    id: 'rafael-costa',
    chairNumber: 'Chair 04',
    name: 'Rafael Costa',
    role: 'Editorial Stylist',
    tenureYears: 8,
    specialty: 'Line-Up & Design · Textured Crop',
    bio: 'Combines Continental scissor texture with razor-etched hairline accents and editorial matte finishing for modern silhouettes.',
    initials: 'RC',
  },
];

export const ATELIER_SERVICES: ServiceItem[] = [
  {
    id: 'royal-shave',
    index: '01.',
    name: 'The RoyalCrown Straight-Razor Shave',
    category: 'Straight-Razor Shave',
    durationMins: 45,
    description:
      'Three aromatic hot towels, hand-whipped sandalwood lather, two-pass Feather straight-razor shave, chilled rosewater compress, and restorative balm.',
    ritualIncludes: 'Hot Towel · Straight Razor · Alum Seal',
  },
  {
    id: 'precision-fade',
    index: '02.',
    name: 'Architectural Skin Fade & Finish',
    category: 'Skin Fade',
    durationMins: 45,
    description:
      'Graduated foil-to-scissor blend tailored to cranial contour, razor-clean nape and temple framing, wash, and matte clay styling.',
    ritualIncludes: 'Zero-Gap Foil · Scissor Crown · Wash',
  },
  {
    id: 'beard-sculpt',
    index: '03.',
    name: 'Bespoke Beard Sculpt & Cheek Line',
    category: 'Beard Sculpt',
    durationMins: 35,
    description:
      'Precision clipper and shear shaping for balanced density, steam-softened straight-razor cheek and neck detailing, and cold-pressed argan oil.',
    ritualIncludes: 'Steam Compress · Razor Line · Conditioning Oil',
  },
  {
    id: 'classic-scissor',
    index: '04.',
    name: 'Savile Classic Scissor Cut',
    category: 'Classic Scissor',
    durationMins: 60,
    description:
      'Full hand-scissored silhouette designed for natural movement and longevity, complete with invigorating scalp massage and hot-towel finish.',
    ritualIncludes: 'Consultation · Japanese Shears · Scalp Wash',
  },
  {
    id: 'crown-complete',
    index: '05.',
    name: 'The Sovereign Cut & Shave Ritual',
    category: 'Line-Up & Design',
    durationMins: 90,
    description:
      'Our flagship 90-minute grooming commission combining a bespoke haircut or skin fade with the complete hot-towel straight-razor shave.',
    ritualIncludes: 'Full Haircut · Hot-Towel Shave · Espresso',
  },
];

export const TIME_SLOTS: string[] = [
  '09:30',
  '10:30',
  '11:45',
  '13:15',
  '14:30',
  '16:00',
  '17:30',
  '18:45',
];
