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

export const BOOKING_STEPS = [
  {
    title: 'Find your spot',
    desc: 'Search by name, filter by type and rating, or open the map to see what is near you.',
  },
  {
    title: 'Reserve a table',
    desc: 'Pick a day, a time and how many people are coming. The venue gets your request straight away.',
  },
  {
    title: 'Show up and enjoy',
    desc: 'Your bookings wait for you under My bookings. After the visit, tell others how it went with a review.',
  },
];

export const AUDIENCE = [
  {
    title: 'Guests',
    desc: 'Browse venues and the map without an account.',
  },
  {
    title: 'Diners',
    desc: 'Book tables, save favourites and write reviews.',
  },
  {
    title: 'Owners',
    desc: 'Manage your venue, opening hours and bookings.',
  },
  {
    title: 'Moderators',
    desc: 'Keep reviews fair on the venues you help run.',
  },
];
