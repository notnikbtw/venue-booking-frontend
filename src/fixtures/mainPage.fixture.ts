import {
  CalendarCheck,
  Bell,
  Heart,
  Star,
  BarChart2,
  Map,
  ShieldCheck,
  UserCheck,
  Building2,
} from 'lucide-react';
import type { ResponsiveImage } from '@/types/image';
import venue1Sm from '@/assets/carousel/venue-1-sm.webp';
import venue1Md from '@/assets/carousel/venue-1-md.webp';
import venue1Lg from '@/assets/carousel/venue-1-lg.webp';
import venue2Sm from '@/assets/carousel/venue-2-sm.webp';
import venue2Md from '@/assets/carousel/venue-2-md.webp';
import venue2Lg from '@/assets/carousel/venue-2-lg.webp';
import venue3Sm from '@/assets/carousel/venue-3-sm.webp';
import venue3Md from '@/assets/carousel/venue-3-md.webp';
import venue3Lg from '@/assets/carousel/venue-3-lg.webp';
import venue4Sm from '@/assets/carousel/venue-4-sm.webp';
import venue4Md from '@/assets/carousel/venue-4-md.webp';
import venue4Lg from '@/assets/carousel/venue-4-lg.webp';
import venue5Sm from '@/assets/carousel/venue-5-sm.webp';
import venue5Md from '@/assets/carousel/venue-5-md.webp';
import venue5Lg from '@/assets/carousel/venue-5-lg.webp';

export const HERO_STATS = [
  { num: '500+', label: 'Establishments' },
  { num: '12k', label: 'Bookings made' },
  { num: '4.8★', label: 'Average rating' },
] as const;

export const CAROUSEL_IMAGES: ResponsiveImage[] = [
  {
    sm: venue1Sm,
    md: venue1Md,
    lg: venue1Lg,
    alt: 'Modern restaurant hall with dark chairs and gold slatted partitions',
  },
  {
    sm: venue2Sm,
    md: venue2Md,
    lg: venue2Lg,
    alt: 'Industrial-style café with exposed ceiling and wooden tables',
  },
  {
    sm: venue3Sm,
    md: venue3Md,
    lg: venue3Lg,
    alt: 'Plated dish served at a candlelit dinner table',
  },
  {
    sm: venue4Sm,
    md: venue4Md,
    lg: venue4Lg,
    alt: 'Cosy dining room with green booths and hanging plants',
  },
  {
    sm: venue5Sm,
    md: venue5Md,
    lg: venue5Lg,
    alt: 'Waterfront terrace with tables overlooking the mountains',
  },
];

export const FEATURES = [
  {
    icon: Map,
    title: 'Interactive Map',
    desc: 'Explore venues near you with live Google Maps. Filter by type, rating, and real-time availability.',
  },
  {
    icon: CalendarCheck,
    title: 'Instant Booking',
    desc: 'Reserve a table in seconds — choose date, time, and party size. Confirmation arrives immediately.',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    desc: 'Automated reminders keep guests and staff in sync. No more no-shows or missed reservations.',
  },
  {
    icon: Heart,
    title: 'Wishlist',
    desc: 'Save establishments you love or want to try. Your personal discovery list, always one tap away.',
  },
  {
    icon: Star,
    title: 'Reviews',
    desc: 'Genuine guest reviews help establishments grow and help future visitors choose wisely.',
  },
  {
    icon: BarChart2,
    title: 'Owner Analytics',
    desc: 'Occupancy rates, peak hours, repeat visitors — all in one clean dashboard for establishment owners.',
  },
];

export const ROLES = [
  {
    icon: UserCheck,
    label: 'Guest',
    badge: 'Open to all',
    desc: 'Browse the full catalogue and explore the map — no account required.',
  },
  {
    icon: CalendarCheck,
    label: 'User',
    badge: 'Registered',
    desc: 'Book tables, manage reservations, build your wishlist, and leave reviews.',
  },
  {
    icon: Building2,
    label: 'Owner',
    badge: 'Establishment',
    desc: 'Create and manage your venue profile, view analytics, and respond to reviews.',
  },
  {
    icon: ShieldCheck,
    label: 'Moderator',
    badge: 'Admin',
    desc: 'Review and approve content. Maintain quality and safety standards platform-wide.',
  },
];

export const BOOKING_STEPS = [
  {
    title: 'Find your spot',
    desc: 'Open the interactive map and search by location, cuisine type, or name. Filter by rating, distance, and availability.',
  },
  {
    title: 'Reserve a table',
    desc: 'Pick date, time, and party size, then confirm — the whole flow takes under a minute. No phone calls needed.',
  },
  {
    title: 'Show up & enjoy',
    desc: "You'll get a reminder before your booking. After the visit, share your experience with a review.",
  },
];
