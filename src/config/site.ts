const repositoryUrl = 'https://github.com/notnikbtw/venue-booking-frontend';

export const SITE = {
  name: 'Reservio',
  supportEmail: 'support@reservio.example',
  supportResponseTime: '1–2 business days',
  repositoryUrl,
  issuesUrl: `${repositoryUrl}/issues`,
};

export const supportMailto = (subject?: string) =>
  `mailto:${SITE.supportEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
