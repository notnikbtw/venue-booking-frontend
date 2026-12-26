import { Button } from '@components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@components/ui/dialog';
import { useState, type ReactNode } from 'react';

type Props = {
  triggerText?: string;
  children: ReactNode;
  headerTitle: string;
  headerDescription?: string;
  cancelText: string;
  submitText?: string;
  open?: boolean;
  contentClassName?: string;
  triggerClassName?: string;
  loading?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSubmit?: () => void | boolean | Promise<void | boolean>;
};

export const DialogComponent = ({
  triggerText,
  children,
  headerTitle,
  headerDescription,
  cancelText = 'Cancel',
  submitText,
  open,
  onOpenChange,
  onSubmit,
  contentClassName,
  triggerClassName,
  loading = false,
}: Props) => {
  const [innerOpen, setInnerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isControlled = open !== undefined;

  const setOpen = (next: boolean) => {
    if (!isControlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const result = await onSubmit?.();
      if (result !== false) setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const busy = loading || submitting;

  return (
    <Dialog open={isControlled ? open : innerOpen} onOpenChange={setOpen}>
      {triggerText && (
        <DialogTrigger asChild>
          <Button
            variant="secondary"
            className={triggerClassName ?? 'w-full text-center'}
          >
            {triggerText}
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className={contentClassName ?? 'sm:max-w-sm'}>
        <DialogHeader>
          <DialogTitle>{headerTitle}</DialogTitle>

          {headerDescription && (
            <DialogDescription>{headerDescription}</DialogDescription>
          )}
        </DialogHeader>

        {children}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{cancelText}</Button>
          </DialogClose>

          {submitText && (
            <Button onClick={handleSubmit} type="button" disabled={busy}>
              {busy ? 'Saving…' : submitText}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DialogComponent;
