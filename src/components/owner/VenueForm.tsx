import { useEffect, useId, useRef, useState } from 'react';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@components/ui/button';
import { Textarea } from '@components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@components/ui/field';
import FormAlert from '@components/auth/FormAlert';
import ControlledField from '@components/common/forms/ControlledField';
import FormSection from '@components/common/forms/FormSection';
import SavedNote from '@components/common/forms/SavedNote';
import OpeningHoursEditor from '@components/owner/OpeningHoursEditor';
import PhotoPicker from '@components/owner/PhotoPicker';
import {
  DESCRIPTION_MAX,
  venueSchema,
  type VenueFormData,
  type VenueFormInput,
} from '@/schemas/venue.schema';
import { mediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';
import type { FeatureType, VenueType } from '@/types/establishment';

export type VenuePhotos = { cover: File | null; photos: File[] };

type VenueFormProps = {
  defaultValues: VenueFormInput;
  types: VenueType[];
  features: FeatureType[];
  currentCover?: string | null;
  currentPhotos?: string[] | null;
  photosLocked?: boolean;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (
    data: VenueFormData,
    photos: VenuePhotos
  ) => Promise<{ error?: string; saved?: string } | void>;
};

const VenueForm = ({
  defaultValues,
  types,
  features,
  currentCover,
  currentPhotos,
  photosLocked,
  submitLabel,
  submittingLabel,
  onSubmit,
}: VenueFormProps) => {
  const ids = { type: useId(), description: useId() };
  const formRef = useRef<HTMLFormElement>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [saved, setSaved] = useState<string | null>(null);
  const form = useForm<VenueFormInput, unknown, VenueFormData>({
    resolver: zodResolver(venueSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: false,
    defaultValues,
  });
  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = form;
  const description = useWatch({ control, name: 'description' });
  const focusError = useRef(false);

  useEffect(() => {
    if (!focusError.current) return;
    focusError.current = false;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
  });

  useEffect(() => {
    const subscription = watch(() => {
      setSaved(null);
      clearErrors('root.server');
    });
    return () => subscription.unsubscribe();
  }, [watch, clearErrors]);

  const submit = async (data: VenueFormData) => {
    const result = await onSubmit(data, { cover, photos });
    if (result?.error) {
      setError('root.server', { message: result.error });
    }
    if (result?.saved) {
      reset(undefined, { keepValues: true });
      setSaved(result.saved);
    }
  };

  const descriptionError = errors.description?.message;
  const typeError = errors.typeId?.message;

  return (
    <FormProvider {...form}>
      <form
        ref={formRef}
        onSubmit={handleSubmit(submit, () => {
          focusError.current = true;
        })}
        noValidate
        className="flex flex-col divide-y"
      >
        <FormSection
          title="Basics"
          description="What guests see first on cards and the venue page."
        >
          <ControlledField<VenueFormInput>
            name="name"
            label="Name"
            autoComplete="organization"
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(typeError) || undefined}>
              <FieldLabel htmlFor={ids.type}>Type</FieldLabel>
              <Controller
                control={control}
                name="typeId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id={ids.type}
                      ref={field.ref}
                      className="h-11 w-full"
                      aria-invalid={Boolean(typeError) || undefined}
                      aria-describedby={
                        typeError ? `${ids.type}-error` : undefined
                      }
                    >
                      <SelectValue placeholder="Choose a type" />
                    </SelectTrigger>
                    <SelectContent>
                      {types.map(type => (
                        <SelectItem key={type.id} value={String(type.id)}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {typeError && (
                <FieldError id={`${ids.type}-error`}>{typeError}</FieldError>
              )}
            </Field>
            <ControlledField<VenueFormInput>
              name="totalSeats"
              label="Seats"
              type="number"
              description="Guests can book up to this many seats at once."
              required
            />
          </div>
          <Field data-invalid={Boolean(descriptionError) || undefined}>
            <FieldLabel htmlFor={ids.description}>Description</FieldLabel>
            <Textarea
              id={ids.description}
              rows={5}
              maxLength={DESCRIPTION_MAX}
              aria-invalid={Boolean(descriptionError) || undefined}
              aria-describedby={`${ids.description}-count${descriptionError ? ` ${ids.description}-error` : ''}`}
              className="min-h-32"
              {...register('description')}
            />
            <div className="flex justify-between gap-4 text-sm">
              {descriptionError ? (
                <FieldError id={`${ids.description}-error`}>
                  {descriptionError}
                </FieldError>
              ) : (
                <FieldDescription>
                  The food, the atmosphere, what makes it worth a visit.
                </FieldDescription>
              )}
              <span
                id={`${ids.description}-count`}
                className="shrink-0 text-muted-foreground"
              >
                {description.length} / {DESCRIPTION_MAX}
              </span>
            </div>
          </Field>
        </FormSection>

        <FormSection
          title="Address"
          description="The map pin is placed from the address."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <ControlledField<VenueFormInput>
              name="street"
              label="Street"
              autoComplete="address-line1"
              required
            />
            <ControlledField<VenueFormInput>
              name="building"
              label="Building"
              required
            />
            <ControlledField<VenueFormInput>
              name="city"
              label="City"
              autoComplete="address-level2"
              required
            />
            <ControlledField<VenueFormInput>
              name="zipCode"
              label="Postcode (optional)"
              autoComplete="postal-code"
            />
          </div>
        </FormSection>

        {features.length > 0 && (
          <FormSection
            title="Features"
            description="Shown on the venue page so guests know what to expect."
          >
            <Controller
              control={control}
              name="featureIds"
              render={({ field }) => (
                <fieldset>
                  <legend className="sr-only">Features</legend>
                  <ul className="flex flex-wrap gap-2">
                    {features.map(feature => {
                      const checked = field.value.includes(feature.id);
                      return (
                        <li key={feature.id}>
                          <label
                            className={cn(
                              'flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                              checked
                                ? 'border-primary bg-primary/10 text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                            )}
                          >
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={checked}
                              onChange={() =>
                                field.onChange(
                                  checked
                                    ? field.value.filter(
                                        id => id !== feature.id
                                      )
                                    : [...field.value, feature.id]
                                )
                              }
                            />
                            {feature.image && (
                              <img
                                src={mediaUrl(feature.image)}
                                alt=""
                                className="size-5 object-contain"
                              />
                            )}
                            {feature.name}
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
              )}
            />
          </FormSection>
        )}

        <FormSection
          title="Opening hours"
          description="Guests can book from opening time until an hour before closing."
        >
          <OpeningHoursEditor />
        </FormSection>

        <FormSection title="Photos">
          <PhotoPicker
            cover={cover}
            photos={photos}
            onCoverChange={setCover}
            onPhotosChange={setPhotos}
            currentCover={currentCover}
            currentPhotos={currentPhotos}
            locked={photosLocked}
          />
        </FormSection>

        <div className="flex flex-col gap-4 py-8 md:pl-[calc(14rem+2rem)]">
          <FormAlert message={errors.root?.server?.message} />
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? submittingLabel : submitLabel}
            </Button>
            <SavedNote text={saved} />
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default VenueForm;
