import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FormProvider } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { login } from '@api/auth/auth.actions';
import { getErrorMessage } from '@api/getErrorMessage';
import { Button } from '@components/ui/button';
import AuthLayout from '@components/auth/AuthLayout';
import FormAlert from '@components/auth/FormAlert';
import ControlledField from '@components/common/forms/ControlledField';
import { useLoginForm, type LoginFormData } from '@hooks/useLoginForm';
import { getReturnPath } from '@hooks/useSignInRedirect';

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useAppSelector(state => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const form = useLoginForm();
  const { handleSubmit, setError, clearErrors, watch, formState } = form;

  useEffect(() => {
    const subscription = watch(() => clearErrors('root.server'));
    return () => subscription.unsubscribe();
  }, [watch, clearErrors]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      await dispatch(login(data)).unwrap();
      navigate(getReturnPath(location.state), { replace: true });
    } catch (error) {
      setError('root.server', {
        message: getErrorMessage(error, 'Could not sign in.'),
      });
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      intro="Book tables and keep track of your reservations."
      switchText="New here?"
      switchLink={{ to: '/register', label: 'Create account' }}
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          aria-busy={loading}
          className="grid gap-5"
        >
          <ControlledField<LoginFormData>
            name="email"
            label="Email"
            type="email"
            autoComplete="username"
            placeholder="name@example.com"
            required
          />
          <ControlledField<LoginFormData>
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            warnCapsLock
            rightIcon={showPassword ? <EyeOff /> : <Eye />}
            rightIconLabel={showPassword ? 'Hide password' : 'Show password'}
            onRightIconClick={() => setShowPassword(prev => !prev)}
          />
          <FormAlert message={formState.errors.root?.server?.message} />
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </FormProvider>
    </AuthLayout>
  );
};

export default LoginPage;
