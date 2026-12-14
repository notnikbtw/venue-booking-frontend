import { describe, expect, it } from 'vitest';
import reducer, { addError, clearError } from '@/api/error/error.slice';

const toast = {
  title: 'Saved',
  message: 'Profile updated',
  type: 'success',
} as const;

describe('error slice', () => {
  it('gives each notification a unique id', () => {
    let state = reducer(undefined, addError(toast));
    state = reducer(state, addError(toast));

    expect(state.list.map(item => item.id)).toEqual([0, 1]);
    expect(state.list[0]).toMatchObject(toast);
  });

  it('removes only the cleared notification', () => {
    let state = reducer(undefined, addError(toast));
    state = reducer(state, addError({ ...toast, title: 'Second' }));
    state = reducer(state, clearError(0));

    expect(state.list).toHaveLength(1);
    expect(state.list[0].title).toBe('Second');
  });
});
