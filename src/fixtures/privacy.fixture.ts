import { SITE } from '@/config/site';
import type { PrivacySection } from '@/types/privacy';

export const PRIVACY_LAST_UPDATED = '2026-12-14';

export const PRIVACY_INTRO = `${SITE.name} is a portfolio project that demonstrates venue booking. We don't sell data, show ads or use tracking cookies.`;

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: 'collect',
    title: 'What we collect',
    paragraphs: [
      'Only what the booking features need. You give us all of it yourself, either when you sign up or when you use the site.',
    ],
    items: [
      {
        term: 'Account details',
        description:
          'Your name, email address, phone number and password. Passwords are stored as a bcrypt hash, never as plain text, so nobody can read them.',
      },
      {
        term: 'Bookings',
        description:
          'The venue, date, time, number of guests and status of each table you book.',
      },
      {
        term: 'Favorites and avatar',
        description:
          'The venues you save, and the avatar you choose or upload in Settings.',
      },
    ],
  },
  {
    id: 'browser',
    title: 'What is stored in your browser',
    paragraphs: [
      "When you sign in, two login tokens are saved in your browser's local storage: an access token that expires after 15 minutes, and a refresh token that keeps you signed in for up to 7 days. Signing out removes them.",
      `${SITE.name} doesn't set cookies of its own.`,
    ],
  },
  {
    id: 'third-parties',
    title: 'Third-party services',
    paragraphs: [
      'A few features rely on outside services, which receive only what they need to work:',
    ],
    items: [
      {
        term: 'Google Maps',
        description:
          'Loads the interactive map on the Find a venue page, and only there. Google receives the usual request details from your browser, such as your IP address.',
      },
      {
        term: 'DiceBear',
        description:
          'Draws the generated avatars. It receives a random seed, not your name or email.',
      },
      {
        term: 'Sentry',
        description:
          'Receives crash reports when error reporting is switched on: the error, your browser, the page, your account ID and email, and a snapshot of what the app was showing at the time. Passwords, login tokens and what you type into forms are never included.',
      },
    ],
  },
  {
    id: 'access',
    title: 'Who can see your data',
    paragraphs: [
      "When you book a table, that venue's owner and moderators see the booking along with your name and contact details, so they can prepare for your visit.",
      'Administrators can view and manage accounts in order to run the service and handle support requests.',
    ],
  },
  {
    id: 'choices',
    title: 'Your choices',
    paragraphs: [
      'You can change your name, password and avatar at any time in Settings, where you can also see all your bookings.',
      "To change your email address or phone number, or to delete your account and the data linked to it, email us from your account's email address. We'll confirm once it's done.",
    ],
  },
];
