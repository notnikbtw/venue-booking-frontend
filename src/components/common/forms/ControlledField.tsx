import { useController, useFormContext } from 'react-hook-form';
import type { FieldValues, Path } from 'react-hook-form';
import FormFieldGroup from '@components/common/forms/FormFieldGroup';
import type { FormFieldGroupProps } from '@components/common/forms/FormFieldGroup';

type ControlledFieldProps<T extends FieldValues> = Omit<
  FormFieldGroupProps,
  'name' | 'value' | 'onChange' | 'onBlur' | 'ref' | 'error'
> & {
  name: Path<T>;
  onValueChange?: (value: string) => void;
};

const ControlledField = <T extends FieldValues>({
  name,
  onValueChange,
  ...props
}: ControlledFieldProps<T>) => {
  const { control, trigger } = useFormContext<T>();
  const { field, fieldState } = useController({ control, name });
  const value: string = field.value ?? '';

  return (
    <FormFieldGroup
      {...props}
      ref={field.ref}
      name={field.name}
      value={value}
      error={fieldState.error?.message}
      onBlur={() => {
        field.onBlur();
        if (value.trim()) void trigger(name);
      }}
      onChange={next => {
        field.onChange(next);
        if (fieldState.error) void trigger(name);
        onValueChange?.(next);
      }}
    />
  );
};

export default ControlledField;
