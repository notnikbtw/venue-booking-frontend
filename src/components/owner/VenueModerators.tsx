import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch } from '@api/hooks';
import {
  getEstablishmentModerators,
  removeEstablishmentModerator,
} from '@/api/moderator/moderator.actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import FormAlert from '@components/auth/FormAlert';
import { mediaUrl } from '@/lib/media';
import type { UserType } from '@/types/user';

const VenueModerators = ({
  venueId,
  admin = false,
}: {
  venueId: number;
  admin?: boolean;
}) => {
  const dispatch = useAppDispatch();
  const [moderators, setModerators] = useState<UserType[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState<UserType | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    dispatch(getEstablishmentModerators(venueId))
      .unwrap()
      .then(setModerators)
      .catch(() => setFailed(true));
  }, [dispatch, venueId]);

  useEffect(load, [load]);

  const remove = async (user: UserType) => {
    try {
      await dispatch(
        removeEstablishmentModerator({
          establishmentId: venueId,
          userId: user.id,
        })
      ).unwrap();
      setModerators(list => list?.filter(item => item.id !== user.id) ?? null);
    } catch {
      load();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-prose text-sm text-muted-foreground">
        Moderators can delete reviews of this venue.{' '}
        {!admin && "To add one, ask an admin with the person's account email."}
      </p>

      {failed && !moderators ? (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Moderators didn't load. Check your connection and try again." />
          <Button variant="outline" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      ) : !moderators ? (
        <div
          role="status"
          aria-label="Loading moderators"
          className="flex flex-col gap-3"
        >
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : moderators.length === 0 ? (
        <p className="border border-dashed p-6 text-sm text-muted-foreground">
          No moderators yet. You can delete reviews yourself.
        </p>
      ) : (
        <ul className="flex flex-col divide-y">
          {moderators.map(moderator => (
            <li key={moderator.id} className="flex items-center gap-4 py-3">
              <Avatar className="size-10">
                {moderator.avatarUrl && (
                  <AvatarImage src={mediaUrl(moderator.avatarUrl)} alt="" />
                )}
                <AvatarFallback>{moderator.name?.[0] ?? '?'}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{moderator.name}</span>
                <span className="truncate text-sm text-muted-foreground">
                  {moderator.email}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPending(moderator)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog
        open={pending !== null}
        onOpenChange={open => !open && setPending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {pending?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They won't be able to delete reviews of this venue anymore.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending && void remove(pending)}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default VenueModerators;
