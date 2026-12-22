import { describe, expect, it } from 'vitest';
// The real store, so the middleware is wired the way the app uses it.
import { store } from '@api/store';
import { getAllBookings } from '@/api/booking/booking.actions';
import { updateCurrentUser } from '@/api/user/user.actions';
import { addEstablishmentModerator } from '@/api/moderator/moderator.actions';
import type { UserType } from '@/types/user';
import { createEstablishment } from '@/api/establishment/establishment.actions';
import type { EstablishmentType } from '@/types/establishment';
import type { CreateEstablishmentPayload } from '@/api/establishment/establishment.type';

const lastToast = () => store.getState().errors.list.at(-1);

describe('notifications middleware', () => {
  it('shows a success toast when a mutation succeeds', () => {
    store.dispatch(
      createEstablishment.fulfilled(
        {} as EstablishmentType,
        'req-1',
        {} as CreateEstablishmentPayload
      )
    );
    expect(lastToast()).toMatchObject({
      title: 'Venue created',
      type: 'success',
    });
  });

  it.each([
    [new FormData(), 'Avatar updated'],
    [{ password: 'secret' }, 'Password changed'],
    [{ name: 'Nik' }, 'Profile updated'],
  ])('titles profile updates by what changed (%#)', (arg, title) => {
    store.dispatch(
      updateCurrentUser.fulfilled(
        {} as UserType,
        'req-2',
        arg as Partial<UserType>
      )
    );
    expect(lastToast()?.title).toBe(title);
  });

  it('stays quiet for reads', () => {
    const before = store.getState().errors.list.length;
    store.dispatch(getAllBookings.fulfilled([], 'req-3'));
    expect(store.getState().errors.list).toHaveLength(before);
  });

  it('reports moderator failures, which no page shows', () => {
    store.dispatch(
      addEstablishmentModerator.rejected(
        null,
        'req-4',
        {} as never,
        'User not found'
      )
    );
    expect(lastToast()).toMatchObject({
      title: 'Could not add moderator',
      message: 'User not found',
      type: 'error',
    });
  });
});
