import { useId } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { Star } from 'lucide-react';
import { Button } from '@components/ui/button';
import { Textarea } from '@components/ui/textarea';
import FormAlert from '@components/auth/FormAlert';
import { useAppDispatch } from '@api/hooks';
import { createComment } from '@/api/comment/comment.actions';
import {
  REVIEW_MAX_LENGTH,
  reviewSchema,
  type ReviewFormData,
} from '@/schemas/review.schema';
import { cn } from '@/lib/utils';

const reviewErrorMessage = (error: unknown) =>
  typeof error === 'string' && /already commented/i.test(error)
    ? "You've already reviewed this venue."
    : "We couldn't post your review. Check your connection and try again.";

const ReviewForm = ({ venueId }: { venueId: number }) => {
  const dispatch = useAppDispatch();
  const ids = { rating: useId(), text: useId() };
  const {
    control,
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { rating: 0, text: '' },
  });
  const length = watch('text').length;

  const onSubmit = async (data: ReviewFormData) => {
    try {
      await dispatch(
        createComment({ ...data, establishmentId: venueId })
      ).unwrap();
      reset();
    } catch (rejection) {
      setError('root.server', { message: reviewErrorMessage(rejection) });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => clearErrors('root.server')}
      noValidate
      aria-busy={isSubmitting}
      className="flex max-w-xl flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <p id={ids.rating} className="text-sm font-medium">
          Your rating
        </p>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <RadioGroupPrimitive.Root
              ref={field.ref}
              aria-labelledby={ids.rating}
              aria-describedby={
                errors.rating ? `${ids.rating}-error` : undefined
              }
              aria-invalid={Boolean(errors.rating) || undefined}
              value={field.value ? String(field.value) : ''}
              onValueChange={value => field.onChange(Number(value))}
              orientation="horizontal"
              className="flex"
            >
              {[1, 2, 3, 4, 5].map(value => (
                <RadioGroupPrimitive.Item
                  key={value}
                  value={String(value)}
                  aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                  className="flex size-10 items-center justify-center outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      'size-6 transition-colors',
                      value <= field.value
                        ? 'fill-primary text-primary'
                        : 'text-muted-foreground'
                    )}
                  />
                </RadioGroupPrimitive.Item>
              ))}
            </RadioGroupPrimitive.Root>
          )}
        />
        {errors.rating && (
          <p
            id={`${ids.rating}-error`}
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.rating.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={ids.text} className="text-sm font-medium">
          Your review
        </label>
        <Textarea
          id={ids.text}
          rows={4}
          maxLength={REVIEW_MAX_LENGTH}
          placeholder="What was the food, service and atmosphere like?"
          aria-invalid={Boolean(errors.text) || undefined}
          aria-describedby={`${ids.text}-count${errors.text ? ` ${ids.text}-error` : ''}`}
          className="min-h-28"
          {...register('text')}
        />
        <div className="flex justify-between gap-4 text-sm">
          <p id={`${ids.text}-error`} role="alert" className="text-destructive">
            {errors.text?.message}
          </p>
          <p
            id={`${ids.text}-count`}
            className="shrink-0 text-muted-foreground tabular-nums"
          >
            {length}/{REVIEW_MAX_LENGTH}
          </p>
        </div>
      </div>

      <FormAlert message={errors.root?.server?.message} />

      <Button type="submit" className="h-11 self-start" disabled={isSubmitting}>
        {isSubmitting ? 'Posting…' : 'Post review'}
      </Button>
    </form>
  );
};

export default ReviewForm;
