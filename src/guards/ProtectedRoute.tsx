import React, { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@api/hooks';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getCurrentUser } from '@/api/user/user.actions';
import PageLoading from '@components/common/PageLoading';
import type { Role } from '@/types/common';

type ProtectedRouteProps = {
  allowedRoles?: Role[];
  redirectTo?: string;
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  redirectTo = '/',
  allowedRoles = [],
}) => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { user, loading, currentUserFailed } = useAppSelector(
    state => state.users
  );
  const { accessToken } = useAppSelector(state => state.auth);

  const isCheckingUser = Boolean(accessToken) && !user && !currentUserFailed;

  useEffect(() => {
    if (isCheckingUser && !loading) {
      dispatch(getCurrentUser());
    }
  }, [isCheckingUser, loading, dispatch]);

  if (isCheckingUser) {
    return <PageLoading />;
  }

  if (!user || !accessToken) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
