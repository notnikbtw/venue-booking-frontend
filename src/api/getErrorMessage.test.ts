import { describe, expect, it } from 'vitest';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { getErrorMessage, NETWORK_ERROR_MESSAGE } from '@api/getErrorMessage';

const axiosErrorWith = (status: number, data: unknown) =>
  new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, {
    status,
    data,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  } as AxiosResponse);

describe('getErrorMessage', () => {
  it('uses the backend message from an Axios response', () => {
    const error = axiosErrorWith(409, { message: 'Venue is already booked' });
    expect(getErrorMessage(error)).toBe('Venue is already booked');
  });

  it('joins NestJS validation messages sent as an array', () => {
    const error = axiosErrorWith(400, {
      message: ['email must be an email', 'password is too short'],
    });
    expect(getErrorMessage(error)).toBe(
      'email must be an email. password is too short'
    );
  });

  it('falls back when the response has no usable message', () => {
    expect(getErrorMessage(axiosErrorWith(500, undefined), 'Failed')).toBe(
      'Failed'
    );
    expect(getErrorMessage(axiosErrorWith(500, { message: '  ' }), 'X')).toBe(
      'X'
    );
  });

  it('reports a network error when there is no response', () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK');
    expect(getErrorMessage(error, 'Failed')).toBe(NETWORK_ERROR_MESSAGE);
  });

  it('passes strings through, as rejected thunks give them', () => {
    expect(getErrorMessage('Failed to create booking')).toBe(
      'Failed to create booking'
    );
  });

  it('reads Error.message', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('boom');
  });

  it('falls back for empty or unknown values', () => {
    expect(getErrorMessage('', 'Fallback')).toBe('Fallback');
    expect(getErrorMessage(null, 'Fallback')).toBe('Fallback');
    expect(getErrorMessage({ statusCode: 500 }, 'Fallback')).toBe('Fallback');
  });
});
