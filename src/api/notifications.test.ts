import { describe, expect, it } from 'vitest';
// The real store, so the middleware is wired the way the app uses it.
import { store } from '@api/store';
import { getAllBookings } from '@/api/booking/booking.actions';
import { addEstablishmentModerator } from '@/api/moderator/moderator.actions';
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
