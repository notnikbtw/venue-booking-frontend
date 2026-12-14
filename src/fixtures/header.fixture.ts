import logo from '@/assets/logo.webp';
import type { HeaderConfig } from '@/types/header';
import type { Role } from '@/types/common';

export const HEADER: Record<Role, HeaderConfig> = {
  GUEST: {
    image: logo,
    imageTitle: 'Company logo',
    imageLink: '/',
  },
  USER: {
    imageTitle: 'Company logo',
    imageLink: '/',
    image: logo,
  },
  MODERATOR: {
    imageTitle: 'Company logo',
    imageLink: '/',
    image: logo,
    backgroundColor: 'bg-green-900',
  },
  OWNER: {
    imageTitle: 'Company logo',
    imageLink: '/',
    image: logo,
    backgroundColor: 'bg-violet-900',
  },
  SUPER_ADMIN: {
    imageTitle: 'Company logo',
    imageLink: '/',
    image: logo,
    backgroundColor: 'bg-gray-600',
  },
};
