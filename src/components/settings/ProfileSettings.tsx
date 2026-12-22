import { useEffect, useId, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Eye, EyeOff } from 'lucide-react';
import { useAppDispatch } from '@api/hooks';
import { updateCurrentUser } from '@/api/user/user.actions';
import { getErrorMessage } from '@api/getErrorMessage';
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar';
import { Button } from '@components/ui/button';
import FormAlert from '@components/auth/FormAlert';
import PasswordChecklist from '@components/auth/PasswordChecklist';
import ControlledField from '@components/common/forms/ControlledField';
import {
  PASSWORD_RULES,
  PASSWORD_RULES_ATTRIBUTE,
} from '@/schemas/fields.schema';
import {
  PHOTO_MAX_MB,
  PHOTO_TYPES,
  nameFormSchema,
  passwordFormSchema,
  photoError,
  type NameFormData,
  type PasswordFormData,
} from '@/schemas/settings.schema';
import { mediaUrl } from '@/lib/media';
import type { UserType } from '@/types/user';

const SettingRow = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <section className="grid gap-4 py-8 first:pt-0 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
    <div className="flex flex-col gap-1">
      <h2 className="font-semibold">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
    <div className="flex min-w-0 flex-col gap-4">{children}</div>
  </section>
);

const SavedNote = ({ text }: { text: string | null }) => (
  <p role="status" className="flex items-center gap-1.5 text-sm text-success">
    {text && (
      <>
        <Check className="size-4" aria-hidden="true" />
        {text}
      </>
    )}
  </p>
);

const PhotoSetting = ({ user }: { user: UserType }) => {
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const choose = (chosen: File | undefined) => {
    setSaved(null);
    if (!chosen) return;
    const problem = photoError(chosen);
    setError(problem);
    if (problem) return;
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const cancel = () => {
    setFile(null);
    setPreview(null);
    setError(null);
  };

  const save = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setSaving(true);
    try {
      await dispatch(updateCurrentUser(formData)).unwrap();
      cancel();
      setSaved('Photo updated');
    } catch (err) {
      setError(getErrorMessage(err, "The photo couldn't be uploaded."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingRow
      title="Photo"
      description="Shown next to your reviews and in the menu."
    >
      <div className="flex items-center gap-5">
        <Avatar className="size-20">
          <AvatarImage src={preview ?? mediaUrl(user.avatarUrl)} alt="" />
          <AvatarFallback className="text-2xl">
            {user.name?.[0]?.toUpperCase() ?? '?'}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {file ? (
              <>
                <Button size="sm" onClick={save} disabled={saving}>
                  {saving ? 'Saving…' : 'Save photo'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={cancel}
                  disabled={saving}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => inputRef.current?.click()}
              >
                Change photo
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, GIF or WebP, up to {PHOTO_MAX_MB} MB.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_TYPES.join(',')}
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={event => {
            choose(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>
      <FormAlert message={error} />
      <SavedNote text={saved} />
    </SettingRow>
  );
};

const NameSetting = ({ user }: { user: UserType }) => {
  const dispatch = useAppDispatch();
  const [saved, setSaved] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(nameFormSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { name: user.name ?? '' },
  });
  const {
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = form;

  useEffect(() => {
    const subscription = watch(() => setSaved(null));
    return () => subscription.unsubscribe();
  }, [watch]);

  const onSubmit = async ({ name }: NameFormData) => {
    try {
      const updated = await dispatch(updateCurrentUser({ name })).unwrap();
      reset({ name: updated.name });
      setSaved('Name saved');
    } catch (err) {
      setError('root.server', {
        message: getErrorMessage(err, "Your name couldn't be saved."),
      });
    }
  };

  return (
    <SettingRow
      title="Name"
      description="Shown with your reviews and bookings."
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-4"
        >
          <ControlledField<NameFormData>
            name="name"
            label="Name"
            autoComplete="name"
            autoCapitalize="words"
            required
          />
          <FormAlert message={errors.root?.server?.message} />
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="sm" disabled={!isDirty || isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save name'}
            </Button>
            <SavedNote text={saved} />
          </div>
        </form>
      </FormProvider>
    </SettingRow>
  );
};

const ContactSetting = ({ user }: { user: UserType }) => (
  <SettingRow
    title="Contact details"
    description="Venues use these to reach you about a booking."
  >
    <dl className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm sm:grid-cols-[6rem_minmax(0,1fr)]">
      <dt className="text-muted-foreground">Email</dt>
      <dd className="break-all">{user.email}</dd>
      <dt className="text-muted-foreground">Phone</dt>
      <dd>{user.phoneNumber || 'Not added'}</dd>
    </dl>
    <p className="text-xs text-muted-foreground">
      Email and phone can't be changed here yet.
    </p>
  </SettingRow>
);

const PasswordSetting = ({ user }: { user: UserType }) => {
  const dispatch = useAppDispatch();
  const checklistId = useId();
  const [saved, setSaved] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const form = useForm({
    resolver: zodResolver(passwordFormSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { password: '', confirmPassword: '' },
  });
  const {
    handleSubmit,
    reset,
    setError,
    clearErrors,
    watch,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = form;
  const password = watch('password');
  const rulesUnmet = PASSWORD_RULES.some(rule => !rule.test(password));

  useEffect(() => {
    const subscription = watch(() => {
      setSaved(null);
      clearErrors('root.server');
    });
    return () => subscription.unsubscribe();
  }, [watch, clearErrors]);

  const onSubmit = async (data: PasswordFormData) => {
    try {
      await dispatch(updateCurrentUser({ password: data.password })).unwrap();
      reset();
      setShowPassword(false);
      setShowConfirm(false);
      setSaved('Password changed');
    } catch (err) {
      setError('root.server', {
        message: getErrorMessage(err, "Your password couldn't be changed."),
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

  return (
    <SettingRow
      title="Password"
      description="You'll use it the next time you sign in."
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-5"
        >
          <input
            type="email"
            autoComplete="username"
            value={user.email}
            readOnly
            hidden
          />
          <div className="grid gap-3">
            <ControlledField<PasswordFormData>
              name="password"
              label="New password"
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
          <ControlledField<PasswordFormData>
            name="confirmPassword"
            label="Repeat new password"
            autoComplete="new-password"
            passwordRules={PASSWORD_RULES_ATTRIBUTE}
            required
            warnCapsLock
            {...visibilityToggle(showConfirm, () =>
              setShowConfirm(prev => !prev)
            )}
          />
          <FormAlert message={errors.root?.server?.message} />
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Changing…' : 'Change password'}
            </Button>
            <SavedNote text={saved} />
          </div>
        </form>
      </FormProvider>
    </SettingRow>
  );
};

const ProfileSettings = ({ user }: { user: UserType }) => (
  <div className="flex flex-col divide-y">
    <PhotoSetting user={user} />
    <NameSetting key={user.id} user={user} />
    <ContactSetting user={user} />
    <PasswordSetting user={user} />
  </div>
);

export default ProfileSettings;
