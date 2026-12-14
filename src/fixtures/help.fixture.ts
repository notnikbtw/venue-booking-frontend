import { Building2, CalendarCheck, UserRound } from 'lucide-react';
import type { FaqGroup } from '@/types/help';

export const FAQ: FaqGroup[] = [
  {
    id: 'booking',
    label: 'Booking',
    icon: CalendarCheck,
    items: [
      {
        question: 'How do I book a table?',
        answer:
          'Find a venue on the Explore map or in the list, open its page and fill in the booking form: date, time and number of guests. You need to be signed in to book.',
      },
      {
        question: 'Where can I see my bookings?',
        answer:
          'Open Settings from the menu in the top right corner. The Order History section lists all your bookings.',
      },
      {
        question: 'Can I cancel or change a booking?',
        answer:
          "Bookings can't be changed from your account yet. Email us with the venue, date and time, and we'll sort it out with the venue.",
      },
      {
        question: 'Do I need an account to browse venues?',
        answer:
          'No. Anyone can explore the map, open venue pages and read reviews. An account is only needed to book, save favorites and leave reviews.',
      },
    ],
  },
  {
    id: 'account',
    label: 'Account',
    icon: UserRound,
    items: [
      {
        question: 'How do I change my name, password or avatar?',
        answer:
          'Go to Settings. You can update your username, set a new password and upload a new avatar there.',
      },
      {
        question: 'I forgot my password. What should I do?',
        answer:
          "Password reset isn't available in the app yet. Email us from the address you registered with, and we'll help you get back into your account.",
      },
      {
        question: 'How do favorites work?',
        answer:
          'Tap the heart on any venue to save it. On the Explore page, switch to your favorites to see only the places you saved.',
      },
    ],
  },
  {
    id: 'owners',
    label: 'Venue owners',
    icon: Building2,
    items: [
      {
        question: 'How do I list my venue?',
        answer:
          "Owner accounts are set up by our team. Email us with your venue's name and address, and we'll upgrade your account so you can add it from the owner dashboard.",
      },
      {
        question: 'How do I edit my venue?',
        answer:
          "In the owner dashboard, open the menu on your venue's row and choose Edit Establishment. You can change its name, description, type, number of seats, address, cover photo and additional photos.",
      },
      {
        question: 'Can I add moderators to my venue?',
        answer:
          "Moderators are assigned by our team. Email us with the venue and the moderator's account email, and we'll add them.",
      },
      {
        question: 'Where can I see bookings for my venue?',
        answer:
          "In the owner dashboard, open the menu on your venue's row and choose View Bookings to see every reservation for that venue.",
      },
    ],
  },
];
