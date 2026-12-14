type SentryModule = ReturnType<
  typeof import('./sentry.client').initSentry
>;
type SentryTask = (sentry: SentryModule) => void;

const dsn = import.meta.env.VITE_SENTRY_DSN;

/** Whether errors are sent to Sentry in this build. */
export const isErrorReportingEnabled = Boolean(dsn);
const MAX_QUEUED = 100;

let sentry: SentryModule | null = null;
let queue: SentryTask[] = [];
type StateSnapshot = Record<string, unknown> | undefined;

let getStateSnapshot: () => StateSnapshot = () => undefined;

export const withSentry = (task: SentryTask): void => {
  if (!dsn) return;
  if (sentry) {
    task(sentry);
    return;
  }
  queue.push(task);
  if (queue.length > MAX_QUEUED) queue.shift();
};

export const setStateSnapshot = (getter: () => StateSnapshot): void => {
  getStateSnapshot = getter;
};

export const initErrorReporting = (): void => {
  if (!dsn) return;
  import('./sentry.client')
    .then(({ initSentry }) => {
      sentry = initSentry(dsn, () => getStateSnapshot());
      queue.forEach(task => task(sentry!));
    })
    .catch(error => console.error('Failed to load error reporting', error))
    .finally(() => {
      queue = [];
    });
};
