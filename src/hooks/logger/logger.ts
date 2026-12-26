import { withSentry } from '@/lib/sentry';

type LoggerUser = {
  id: string;
  email?: string;
  username?: string;
};

type LogContext = Record<string, unknown>;

export const logError = (
  message: string,
  error?: unknown,
  context?: LogContext
): void => {
  console.error(message, error);

  withSentry(Sentry => {
    if (error instanceof Error) {
      Sentry.captureException(error, {
        extra: {
          message,
          ...context,
        },
        level: 'error',
      });
    } else {
      Sentry.captureException(new Error(message), {
        extra: {
          originalError: error,
          ...context,
        },
        level: 'error',
      });
    }
  });
};

export const logWarning = (message: string, context?: LogContext): void => {
  console.warn(message, context);

  withSentry(Sentry =>
    Sentry.captureMessage(message, {
      level: 'warning',
      extra: context,
    })
  );
};

export const logInfo = (message: string, context?: LogContext): void => {
  console.info(message, context);

  withSentry(Sentry => Sentry.logger.info(message, context));
};

export const setUser = (user: LoggerUser | null): void => {
  withSentry(Sentry => Sentry.setUser(user));
};

export const setContext = (name: string, context: LogContext): void => {
  withSentry(Sentry => Sentry.setContext(name, context));
};

export const addBreadcrumb = (
  message: string,
  category: string = 'user-action',
  data?: LogContext
): void => {
  withSentry(Sentry =>
    Sentry.addBreadcrumb({
      message,
      category,
      level: 'info',
      data,
    })
  );
};

export const logger = {
  error: logError,
  warn: logWarning,
  warning: logWarning,
  info: logInfo,
  setUser,
  setContext,
  addBreadcrumb,
} as const;
