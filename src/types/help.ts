import type { LucideIcon } from 'lucide-react';

export type FaqItem = {
  question: string;
  answer: string;
};

export type FaqGroup = {
  id: string;
  label: string;
  icon: LucideIcon;
  items: FaqItem[];
};
