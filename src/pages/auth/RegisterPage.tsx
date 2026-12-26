import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FormProvider } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { ACCOUNT_EXISTS_MESSAGE, register } from '@api/auth/auth.actions';
import { getErrorMessage } from '@api/getErrorMessage';
import { Button } from '@components/ui/button';
import AuthLayout from '@components/auth/AuthLayout';
import FormAlert from '@components/auth/FormAlert';
import PasswordChecklist from '@components/auth/PasswordChecklist';
import ControlledField from '@components/common/forms/ControlledField';
import {
  PASSWORD_RULES,
  PASSWORD_RULES_ATTRIBUTE,
} from '@/schemas/fields.schema';
import { useRegisterForm, type RegisterFormData } from '@hooks/useRegisterForm';
import { getReturnPath } from '@hooks/useSignInRedirect';

const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const checklistId = useId();
  const { loading } = useAppSelector(state => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const form = useRegisterForm();
  const {
    handleSubmit,
    setError,
    clearErrors,
    watch,
    trigger,
    getValues,
    formState: { errors },
  } = form;
  const password = watch('password');
  const rulesUnmet = PASSWORD_RULES.some(rule => !rule.test(password));

  useEffect(() => {
    const subscription = watch(() => clearErrors('root.server'));
    return () => subscription.unsubscribe();
  }, [watch, clearErrors]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await dispatch(
        register({
          name: data.username,
          phoneNumber: data.phone,
          email: data.email,
          password: data.password,
        })
      ).unwrap();
      navigate(getReturnPath(location.state), { replace: true });
    } catch (error) {
      setError('root.server', {
        message: getErrorMessage(error, 'Could not create the account.'),
      });
    }
  };

  const visibilityToggle = (visible: boolean, toggle: () => void) =>
    ({
      type: visible ? 'text' : 'password',
      rightIcon: visible ? <EyeOff /> : <Eye />,
      rightIconLabel: visible ? 'Hide password' : 'Show password',
      onRightIconClick: toggle,
    }) as const;

  const serverError = errors.root?.server?.message;

  return (
    <AuthLayout
      title="Create account"
      intro="Save favorite venues and book a table in a few taps."
      switchText="Already have an account?"
      switchLink={{ to: '/login', label: 'Sign in' }}
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          aria-busy={loading}
          className="grid gap-5"
        >
          <ControlledField<RegisterFormData>
            name="username"
            label="Name"
            autoComplete="name"
            autoCapitalize="words"
            required
          />
          <ControlledField<RegisterFormData>
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
          />
          <ControlledField<RegisterFormData>
            name="phone"
            label="Phone"
            type="tel"
            autoComplete="tel"
            placeholder="+1 202 555 0143"
            description="Include your country code. Venues use it to reach you about a booking."
            required
          />
          <div className="grid gap-3">
            <ControlledField<RegisterFormData>
              name="password"
              label="Password"
              autoComplete="new-password"
              passwordRules={PASSWORD_RULES_ATTRIBUTE}
              required
              warnCapsLock
              describedBy={checklistId}
              hideErrorText={Boolean(password) && rulesUnmet}
              {...visibilityToggle(showPassword, () =>
                setShowPassword(prev => !prev)
              )}
              onValueChange={() => {
                if (getValues('confirmPassword'))
                  void trigger('confirmPassword');
              }}
            />
            <PasswordChecklist
              id={checklistId}
              password={password}
              showUnmet={Boolean(errors.password)}
            />
          </div>
          <ControlledField<RegisterFormData>
            name="confirmPassword"
            label="Repeat password"
            autoComplete="new-password"
            passwordRules={PASSWORD_RULES_ATTRIBUTE}
            required
            warnCapsLock
            {...visibilityToggle(showConfirm, () =>
              setShowConfirm(prev => !prev)
            )}
          />
          <FormAlert
            message={serverError}
            action={
              serverError === ACCOUNT_EXISTS_MESSAGE && (
                <Link
                  to="/login"
                  state={location.state}
                  className="font-semibold underline underline-offset-4 hover:text-primary"
                >
                  Sign in instead
                </Link>
              )
            }
          />
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      </FormProvider>
    </AuthLayout>
  );
};

export default RegisterPage;
