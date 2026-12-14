const repositoryUrl = 'https://github.com/notnikbtw/venue-booking-frontend';

/** Site-wide details shown to users. Change them here, not in components. */
export const SITE = {
  name: 'Reservio',
  // TODO: replace with the project's real support address before the demo.
  supportEmail: 'support@reservio.example',
  supportResponseTime: '1–2 business days',
  repositoryUrl,
  issuesUrl: `${repositoryUrl}/issues`,
} as const;

/** A mailto: link to support, optionally with the subject filled in. */
export const supportMailto = (subject?: string) =>
  `mailto:${SITE.supportEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
