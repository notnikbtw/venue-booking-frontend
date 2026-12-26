import { useState } from 'react';
import { useAppDispatch } from '@api/hooks';
import { getErrorMessage } from '@api/getErrorMessage';
import { deleteEstablishment } from '@/api/establishment/establishment.actions';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@components/ui/alert-dialog';
import { Button } from '@components/ui/button';
import FormAlert from '@components/auth/FormAlert';
import type { EstablishmentType } from '@/types/establishment';

type DeleteVenueDialogProps = {
  venue: EstablishmentType | null;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
};

const DeleteVenueDialog = ({
  venue,
  onOpenChange,
  onDeleted,
}: DeleteVenueDialogProps) => {
  const dispatch = useAppDispatch();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(venue);
  if (venue && venue !== shown) setShown(venue);

  const remove = async () => {
    if (!venue) return;
    setDeleting(true);
    setError(null);
    try {
      await dispatch(deleteEstablishment(venue.id)).unwrap();
      onDeleted();
    } catch (err) {
      const message = getErrorMessage(err, '');
      setError(
        !message || /internal server error|something went wrong/i.test(message)
          ? "The venue couldn't be deleted. Venues with bookings can't be deleted yet."
          : message
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog
      open={venue !== null}
      onOpenChange={open => {
        if (!open) setError(null);
        onOpenChange(open);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {shown?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            The venue, its opening hours, photos and reviews will be removed and
            guests won't find it anymore. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormAlert message={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={remove} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete venue'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteVenueDialog;
