import { describe, expect, it } from 'vitest';
import { convertError } from '@hooks/logger/errorConverter';

describe('convertError', () => {
  it('builds an error toast from a rejected thunk string', () => {
    expect(convertError('Invalid credentials', 'Login failed')).toEqual({
      title: 'Login failed',
      message: 'Invalid credentials',
      type: 'error',
    });
  });

  it('defaults the title and message', () => {
    expect(convertError(undefined)).toEqual({
      title: 'Error',
      message: 'An unexpected error occurred',
      type: 'error',
    });
  });
});
