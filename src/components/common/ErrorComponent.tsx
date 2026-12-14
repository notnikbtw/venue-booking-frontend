import { useAppDispatch, useAppSelector } from '@api/hooks';
import { clearError } from '@/api/error/error.slice';
import { useEffect } from 'react';
import { toast } from 'sonner';

const ErrorComponent = () => {
  const dispatch = useAppDispatch();
  const errors = useAppSelector(state => state.errors.list);

  useEffect(() => {
    errors.forEach(({ id, type, title, message }) => {
      toast[type](title, { description: message });
      dispatch(clearError(id));
    });
  }, [errors, dispatch]);

  return null;
};

export default ErrorComponent;
