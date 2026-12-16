import { useSyncExternalStore } from 'react';

let authFailed = false;
const listeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  const w = window as Window & { gm_authFailure?: () => void };
  const previous = w.gm_authFailure;
  w.gm_authFailure = () => {
    previous?.();
    authFailed = true;
    listeners.forEach(listener => listener());
  };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useMapsAuthFailed = () =>
  useSyncExternalStore(subscribe, () => authFailed);

export const hasMapsKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API);
