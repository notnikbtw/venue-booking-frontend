import {
  BarChart3,
  CalendarCheck,
  Heart,
  LifeBuoy,
  Search,
  Settings,
  Store,
  Users,
} from 'lucide-react';
import type { Role } from '@/types/common';
import type { NavItem, NavSection } from '@/types/navigation';

const FIND_A_VENUE: NavItem = {
  title: 'Find a venue',
  path: '/explore',
  icon: Search,
};
const HELP: NavItem = {
  title: 'Help & contact',
  path: '/help',
  icon: LifeBuoy,
};

/** Header links for guests on desktop, and the mobile menu for guests. */
export const GUEST_NAV: NavItem[] = [FIND_A_VENUE, HELP];

/** First sidebar group for anyone signed in. */
export const MAIN_NAV: NavItem[] = [
  FIND_A_VENUE,
  {
    title: 'My bookings',
    path: '/settings?tab=bookings',
    icon: CalendarCheck,
  },
  { title: 'Favorites', path: '/explore?favorites=1', icon: Heart },
];

/** Extra sidebar group for roles that have their own pages. */
export const ROLE_NAV: Partial<Record<Role, NavSection>> = {
  OWNER: {
    label: 'Owner',
    items: [{ title: 'My venues', path: '/owner', icon: Store }],
  },
  SUPER_ADMIN: {
    label: 'Admin',
    items: [
      { title: 'Dashboard', path: '/admin/dashboard', icon: BarChart3 },
      { title: 'Users', path: '/admin/user', icon: Users },
      { title: 'Venues', path: '/admin/establishments', icon: Store },
    ],
  },
};

/** Bottom of the sidebar. */
export const SECONDARY_NAV: NavItem[] = [
  HELP,
  { title: 'Settings', path: '/settings', icon: Settings },
];

export const FOOTER_NAV: Omit<NavItem, 'icon'>[] = [
  { title: 'Find a venue', path: '/explore' },
  { title: 'Help & contact', path: '/help' },
  { title: 'Privacy policy', path: '/privacy' },
];
