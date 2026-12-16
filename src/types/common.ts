import type { ROLES } from '@/constants/roles';

export type Role = (typeof ROLES)[keyof typeof ROLES];

export type InputType =
  'text' | 'password' | 'email' | 'file' | 'image' | 'search' | 'number';
