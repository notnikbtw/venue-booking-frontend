import { createListenerMiddleware } from '@reduxjs/toolkit';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';
import { login, logout, register } from '@api/auth/auth.actions';
import { deleteComment, updateComment } from '@/api/comment/comment.actions';
import {
  createEstablishment,
  deleteEstablishment,
  updateEstablishment,
} from '@/api/establishment/establishment.actions';
import {
  addEstablishmentModerator,
  removeEstablishmentModerator,
} from '@/api/moderator/moderator.actions';
import { addFavorite, removeFavorite } from '@/api/favorites/favorites.actions';
import { deleteUser, updateUserById } from '@/api/user/user.actions';

/** The listener only needs the action types an async thunk dispatches. */
type AnyThunk = { fulfilled: { type: string }; rejected: { type: string } };

const SUCCESS_TOASTS: [AnyThunk, string][] = [
  [register, 'Account created'],
  [login, 'Welcome back'],
  [logout, 'Signed out'],
  [updateComment, 'Review updated'],
  [deleteComment, 'Review deleted'],
  [createEstablishment, 'Venue created'],
  [updateEstablishment, 'Venue updated'],
  [deleteEstablishment, 'Venue deleted'],
  [addEstablishmentModerator, 'Moderator added'],
  [removeEstablishmentModerator, 'Moderator removed'],
  [addFavorite, 'Venue saved'],
  [removeFavorite, 'Removed from saved'],
  [updateUserById, 'User updated'],
  [deleteUser, 'User deleted'],
];

const ERROR_TOASTS: [AnyThunk, string][] = [
  [addEstablishmentModerator, 'Could not add moderator'],
  [removeEstablishmentModerator, 'Could not remove moderator'],
];

export const notificationsMiddleware = createListenerMiddleware();

for (const [thunk, toast] of SUCCESS_TOASTS) {
  notificationsMiddleware.startListening({
    type: thunk.fulfilled.type,
    effect: (_action, api) => {
      api.dispatch(addError({ title: toast, message: '', type: 'success' }));
    },
  });
}

for (const [thunk, title] of ERROR_TOASTS) {
  notificationsMiddleware.startListening({
    type: thunk.rejected.type,
    effect: (action, api) => {
      const { payload, error } = action as {
        payload?: unknown;
        error?: unknown;
      };
      api.dispatch(addError(convertError(payload ?? error, title)));
    },
  });
}
