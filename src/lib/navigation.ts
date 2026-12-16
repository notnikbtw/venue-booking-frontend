import type { NavItem } from '@/types/navigation';

const ALIASES: Record<string, string> = { '/admin': '/admin/dashboard' };

const split = (path: string) => {
  const [pathname, search = ''] = path.split('?');
  return { pathname: ALIASES[pathname] ?? pathname, params: new URLSearchParams(search) };
};

/**
 * The item that matches the current location best: same pathname, and all of
 * its query params present. More params win, so /explore?favorites=1 beats
 * /explore when favorites are shown.
 */
export const findActivePath = (
  items: NavItem[],
  pathname: string,
  search: string
): string | null => {
  const current = split(`${pathname}${search}`);
  let best: { path: string; score: number } | null = null;

  for (const item of items) {
    const target = split(item.path);
    if (target.pathname !== current.pathname) continue;

    const entries = [...target.params.entries()];
    if (!entries.every(([key, value]) => current.params.get(key) === value)) {
      continue;
    }
    if (!best || entries.length > best.score) {
      best = { path: item.path, score: entries.length };
    }
  }

  return best?.path ?? null;
};
