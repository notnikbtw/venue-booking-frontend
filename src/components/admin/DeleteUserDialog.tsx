import { useState } from 'react';
import { useAppDispatch } from '@api/hooks';
import { getErrorMessage } from '@api/getErrorMessage';
import { deleteUser } from '@/api/user/user.actions';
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
import type { UserType } from '@/types/user';

type DeleteUserDialogProps = {
  user: UserType | null;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
};

const DeleteUserDialog = ({
  user,
  onOpenChange,
  onDeleted,
}: DeleteUserDialogProps) => {
  const dispatch = useAppDispatch();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(user);
  if (user && user !== shown) setShown(user);

  const remove = async () => {
    if (!user) return;
    setDeleting(true);
    setError(null);
    try {
      await dispatch(deleteUser({ id: user.id })).unwrap();
      onDeleted();
    } catch (err) {
      const message = getErrorMessage(err, '');
      setError(
        !message || /internal server error|something went wrong/i.test(message)
          ? "The account couldn't be deleted. Accounts with bookings, reviews or venues can't be deleted yet."
          : message
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog
      open={user !== null}
      onOpenChange={open => {
        if (!open) setError(null);
        onOpenChange(open);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {shown?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {shown?.email} will be signed out and won't be able to sign in
            again. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormAlert message={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={remove} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete account'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteUserDialog;
