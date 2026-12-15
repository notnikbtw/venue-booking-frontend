import {
  addBreadcrumb,
  captureException,
  captureMessage,
  getGlobalScope,
  init,
  logger,
  setContext,
  setUser,
} from '@sentry/react';

export const initSentry = (
  dsn: string,
  getState: () => Record<string, unknown> | undefined
) => {
  init({
    dsn,
    environment: import.meta.env.MODE,
    release: `venue-booking-frontend@${__APP_VERSION__}`,
    tracesSampleRate: 0.1,
    normalizeDepth: 10,
    ignoreErrors: ['ResizeObserver loop limit exceeded'],
  });

  getGlobalScope().addEventProcessor(event => {
    const value = getState();
    if (value !== undefined) {
      event.contexts = {
        ...event.contexts,
        state: { state: { type: 'redux', value } },
      };
    }
    return event;
  });

  return {
    addBreadcrumb,
    captureException,
    captureMessage,
    logger,
    setContext,
    setUser,
  };
};
