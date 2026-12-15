import {
  combineReducers,
  configureStore,
  isAction,
  type Middleware,
} from '@reduxjs/toolkit';
import { logger } from '@hooks/logger/logger';
import { setStateSnapshot } from '@/lib/sentry';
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

const rootReducer = combineReducers({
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
});

type StoreState = ReturnType<typeof rootReducer>;

const stateForErrorReports = ({ auth, users, ...rest }: StoreState) => ({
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
});

const errorReportBreadcrumbs: Middleware = () => next => action => {
  if (isAction(action)) logger.addBreadcrumb(action.type, 'redux.action');
  return next(action);
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(notificationsMiddleware.middleware)
      .concat(errorReportBreadcrumbs),
});

setStateSnapshot(() => stateForErrorReports(store.getState()));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
