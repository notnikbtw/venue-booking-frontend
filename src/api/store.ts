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

const sentryReduxEnhancer = Sentry.createReduxEnhancer({
  actionTransformer: action => {
    const filtered = { ...action };

    if (action.type === 'register' || action.type === 'login') {
      return {
        ...action,
        payload: {
          ...action.payload,
          password: null,
          confirmPassword: null,
        },
      };
    }
    if ('password' in filtered) filtered.password = null;
    if ('accessToken' in filtered) filtered.accessToken = null;
    if ('refreshToken' in filtered) filtered.refreshToken = null;
    if ('phoneNumber' in filtered) filtered.phoneNumber = null;
    return filtered;
  },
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
  enhancers: getDefaultEnhancers =>
    getDefaultEnhancers().concat(sentryReduxEnhancer),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
