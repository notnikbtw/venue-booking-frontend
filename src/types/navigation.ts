import type { LucideIcon } from 'lucide-react';

export type NavItem = {
  title: string;
  /** May include a query string, e.g. /explore?favorites=1 */
  path: string;
  icon: LucideIcon;
};

export type NavSection = {
  label: string;
  items: NavItem[];
};
