import type { Role } from '@/types/common';

export const ROLE_CONFIG: Record<
  Role,
  { label: string; className: string } | null
> = {
  GUEST: null,
  USER: null,
  MODERATOR: {
    label: 'Mod',
    className: 'bg-rp-foam/15 text-rp-foam border border-rp-foam/40',
  },
  SUPER_ADMIN: {
    label: 'Admin',
    className: 'bg-rp-love/15 text-rp-love border border-rp-love/40',
  },
  OWNER: {
    label: 'Owner',
    className: 'bg-rp-iris/15 text-rp-iris border border-rp-iris/40',
  },
};
