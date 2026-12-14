export type PrivacySection = {
  id: string;
  title: string;
  paragraphs: string[];
  items?: { term: string; description: string }[];
};
