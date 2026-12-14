import { configureStore } from '@reduxjs/toolkit';
import * as Sentry from '@sentry/react';
import authSlice from '@api/auth/auth.slice';
import establishmentSlice from '@/api/establishment/establishment.slice';
import commentSlice from '@/api/comment/comment.slice';
import errorsSlice from '@/api/error/error.slice';
import bookingSlice from '@/api/booking/booking.slice';
import userSlice from '@/api/user/user.slice';
import scheduleSlice from '@/api/schedule/schedule.slice';
import establishmentTypeSlice from '@/api/establishmentType/establishmentType.slice';
import moderatorsSlice from '@/api/moderator/moderator.slice';
import favoritesSlice from '@/api/favorites/favorites.slice';
import { notificationsMiddleware } from '@/api/notifications';

const sentryReduxEnhancer = Sentry.createReduxEnhancer({
  // Thunk arguments (meta.arg) and responses (payload) carry passwords, tokens
  // and phone numbers, so breadcrumbs keep only the action type.
  actionTransformer: action => ({ type: action.type }),
  stateTransformer: state => {
    const { auth, users, ...rest } = state;

    return {
      ...rest,
      auth: {
        isAuthenticated: Boolean(auth?.user),
        user: auth.user ? { id: auth.user.id, email: auth.user.email } : null,
      },
      users: {
        usersCount: users?.selectedUser
          ? Object.keys(users.selectedUser).length
          : 0,
      },
    };
  },
  attachReduxState: true,
});

export const store = configureStore({
  reducer: {
    auth: authSlice,
    users: userSlice,
    establishment: establishmentSlice,
    comment: commentSlice,
    errors: errorsSlice,
    booking: bookingSlice,
    schedule: scheduleSlice,
    establishmentType: establishmentTypeSlice,
    moderotors: moderatorsSlice,
    favorites: favoritesSlice,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().prepend(notificationsMiddleware.middleware),
  enhancers: getDefaultEnhancers =>
    getDefaultEnhancers().concat(sentryReduxEnhancer),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
