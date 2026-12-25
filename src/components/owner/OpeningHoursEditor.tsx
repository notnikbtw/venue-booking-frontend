import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Switch } from '@components/ui/switch';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import { cn } from '@/lib/utils';
import type { VenueFormInput } from '@/schemas/venue.schema';

const dayName = (day: string) => day.charAt(0) + day.slice(1).toLowerCase();

const OpeningHoursEditor = () => {
  const {
    control,
    getValues,
    setValue,
    formState: { errors, isSubmitted },
    trigger,
  } = useFormContext<VenueFormInput>();
  const hours = useWatch({ control, name: 'hours' });
  const listError = errors.hours?.root?.message ?? errors.hours?.message;

  const copyFirstDay = () => {
    const [first] = getValues('hours');
    getValues('hours').forEach((_, index) => {
      if (index === 0) return;
      setValue(
        `hours.${index}`,
        { ...first, day: getValues(`hours.${index}.day`) },
        {
          shouldDirty: true,
        }
      );
    });
    if (isSubmitted) void trigger('hours');
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y border-y">
        {hours.map((day, index) => {
          const rowErrors = errors.hours?.[index];
          const message = rowErrors?.from?.message ?? rowErrors?.to?.message;
          const name = dayName(day.day);
          const errorId = `hours-${day.day}-error`;
          return (
            <li key={day.day} className="flex flex-col gap-1 py-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Controller
                  control={control}
                  name={`hours.${index}.open`}
                  render={({ field }) => (
                    <label className="flex w-36 items-center gap-3 text-sm font-medium">
                      <Switch
                        checked={field.value}
                        onCheckedChange={value => {
                          field.onChange(value);
                          if (isSubmitted) void trigger('hours');
                        }}
                        aria-label={`Open on ${name}`}
                      />
                      {name}
                    </label>
                  )}
                />
                {day.open ? (
                  <div className="flex items-center gap-2 text-sm">
                    {(['from', 'to'] as const).map((key, i) => (
                      <Controller
                        key={key}
                        control={control}
                        name={`hours.${index}.${key}`}
                        render={({ field }) => (
                          <>
                            {i === 1 && (
                              <span className="text-muted-foreground">to</span>
                            )}
                            <Input
                              type="time"
                              step={1800}
                              value={field.value}
                              onChange={event => {
                                field.onChange(event.target.value);
                                if (isSubmitted) void trigger(`hours.${index}`);
                              }}
                              onBlur={field.onBlur}
                              aria-label={`${name} ${key === 'from' ? 'opens' : 'closes'}`}
                              aria-invalid={Boolean(rowErrors?.[key])}
                              aria-describedby={message ? errorId : undefined}
                              className={cn(
                                'w-36 [color-scheme:dark]',
                                rowErrors?.[key] && 'border-destructive'
                              )}
                            />
                          </>
                        )}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
              </div>
              {message && (
                <p
                  id={errorId}
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {message}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {listError && (
        <p role="alert" className="text-sm text-destructive">
          {listError}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={copyFirstDay}
      >
        Use Monday's hours every day
      </Button>
    </div>
  );
};

export default OpeningHoursEditor;
