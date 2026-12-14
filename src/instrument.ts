import * as Sentry from '@sentry/react';

const dsn = import.meta.env.VITE_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: import.meta.env.MODE,
  release: `venue-booking-frontend@${__APP_VERSION__}`,
  tracesSampleRate: 0.1,
  ignoreErrors: ['ResizeObserver loop limit exceeded'],
});
