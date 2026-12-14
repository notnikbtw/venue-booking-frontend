import { isAxiosError } from 'axios';

export const NETWORK_ERROR_MESSAGE =
  'Unable to reach the server. Check your connection and try again.';

const DEFAULT_MESSAGE = 'Something went wrong';

/**
 * Turns anything a request can throw into a message that is safe to show the user.
 * Thunks reject with this string, so slices and toasts always get plain text.
 */
export const getErrorMessage = (
  error: unknown,
  fallback: string = DEFAULT_MESSAGE
): string => {
  if (isAxiosError(error)) {
    if (!error.response) return NETWORK_ERROR_MESSAGE;

    // NestJS sends `message` as a string, or as string[] for validation errors.
    const message: unknown = error.response.data?.message;
    if (Array.isArray(message) && message.length) return message.join('. ');
    if (typeof message === 'string' && message.trim()) return message;

    return fallback;
  }

  if (typeof error === 'string' && error.trim()) return error;
  if (error instanceof Error && error.message) return error.message;

  return fallback;
};
