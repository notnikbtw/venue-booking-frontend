import type { CreateUserError } from '@/types/error';
import { getErrorMessage } from '@api/getErrorMessage';

export const convertError = (
  error: unknown,
  title: string = 'Error'
): CreateUserError => ({
  title,
  message: getErrorMessage(error, 'An unexpected error occurred'),
  type: 'error',
});
