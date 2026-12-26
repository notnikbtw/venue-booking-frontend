import { useId, useState } from 'react';
import type React from 'react';
import type { InputType } from '@/types/common';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@components/ui/input-group';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@components/ui/field';

export type FormFieldGroupProps = {
  type?: InputType | 'tel';
  label?: string;
  name?: string;
  autoComplete?: string;
  autoCapitalize?: string;
  required?: boolean;
  passwordRules?: string;
  warnCapsLock?: boolean;
  description?: string;
  placeholder?: string;
  value: string;
  error?: string;
  hideErrorText?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  ref?: React.Ref<HTMLInputElement>;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconClick?: () => void;
  rightIconLabel?: string;
  labelAside?: React.ReactNode;
};

const FormFieldGroup = (data: FormFieldGroupProps) => {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const capsLockId = `${id}-caps-lock`;
  const [capsLock, setCapsLock] = useState(false);
  const showError = Boolean(data.error) && !data.hideErrorText;
  // An error already says what to fix, so it replaces the hint
  const showDescription = Boolean(data.description) && !showError;
  const showCapsLock = Boolean(data.warnCapsLock) && capsLock;
  const describedBy =
    [
      showDescription && descriptionId,
      data.describedBy,
      showError && errorId,
      showCapsLock && capsLockId,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  const checkCapsLock = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (data.warnCapsLock) setCapsLock(event.getModifierState('CapsLock'));
  };

  return (
    <Field data-invalid={Boolean(data.error) || undefined}>
      {data.label && (
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor={id}>{data.label}</FieldLabel>
          {data.labelAside}
        </div>
      )}

      <InputGroup className="h-11">
        <InputGroupInput
          id={id}
          ref={data.ref}
          name={data.name}
          type={data.type}
          autoComplete={data.autoComplete}
          autoCapitalize={data.autoCapitalize}
          required={data.required}
          {...(data.passwordRules && { passwordrules: data.passwordRules })}
          placeholder={data.placeholder}
          value={data.value}
          aria-invalid={Boolean(data.error) || undefined}
          aria-describedby={describedBy}
          onChange={e => data.onChange(e.target.value)}
          onKeyDown={checkCapsLock}
          onKeyUp={checkCapsLock}
          onBlur={() => {
            setCapsLock(false);
            data.onBlur?.();
          }}
        />
        {data.leftIcon && <InputGroupAddon>{data.leftIcon}</InputGroupAddon>}
        {data.rightIcon && (
          <InputGroupAddon align="inline-end">
            {data.onRightIconClick ? (
              <InputGroupButton
                size="icon-sm"
                aria-label={data.rightIconLabel}
                onClick={data.onRightIconClick}
              >
                {data.rightIcon}
              </InputGroupButton>
            ) : (
              data.rightIcon
            )}
          </InputGroupAddon>
        )}
      </InputGroup>
      {showDescription && (
        <FieldDescription id={descriptionId}>
          {data.description}
        </FieldDescription>
      )}
      {showError && <FieldError id={errorId}>{data.error}</FieldError>}
      {showCapsLock && (
        <FieldDescription id={capsLockId} aria-live="polite">
          Caps Lock is on.
        </FieldDescription>
      )}
    </Field>
  );
};

export default FormFieldGroup;
