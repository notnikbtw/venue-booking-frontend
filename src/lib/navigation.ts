import type { NavItem } from '@/types/navigation';

const ALIASES: Record<string, string> = { '/admin': '/admin/dashboard' };

const split = (path: string) => {
  const [pathname, search = ''] = path.split('?');
  return { pathname: ALIASES[pathname] ?? pathname, params: new URLSearchParams(search) };
};

/**
 * The item that matches the current location best: same pathname, and all of
 * its query params present, or a parent of the current pathname. More params
 * win, so /explore?favorites=1 beats /explore when favorites are shown.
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
    const exact = target.pathname === current.pathname;
    const nested =
      target.pathname !== '/' &&
      current.pathname.startsWith(`${target.pathname}/`);
    if (!exact && !nested) continue;

    const entries = [...target.params.entries()];
    if (!entries.every(([key, value]) => current.params.get(key) === value)) {
      continue;
    }
    const score = entries.length + (exact ? 1 : 0);
    if (!best || score > best.score) {
      best = { path: item.path, score };
    }
  }

  return best?.path ?? null;
};
