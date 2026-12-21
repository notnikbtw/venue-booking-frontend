import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export type ReturnState = { from?: string };

const AUTH_PAGES = ['/login', '/register'];

export const getReturnPath = (state: unknown, fallback = '/explore') => {
  const from = (state as ReturnState | null)?.from;
  const isInternal =
    typeof from === 'string' && from.startsWith('/') && !from.startsWith('//');
  if (!isInternal || AUTH_PAGES.includes(from.split('?')[0])) return fallback;
  return from;
};

export const useReturnState = (): ReturnState => {
  const { pathname, search, state } = useLocation();
  if (AUTH_PAGES.includes(pathname))
    return { from: getReturnPath(state, '') || undefined };
  return { from: `${pathname}${search}` };
};

export const useSignInRedirect = () => {
  const navigate = useNavigate();
  const returnState = useReturnState();

  return useCallback(
    (from?: string) =>
      navigate('/login', { state: from ? { from } : returnState }),
    [navigate, returnState]
  );
};
