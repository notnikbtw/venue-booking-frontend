import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { EllipsisVertical, Star } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import {
  deleteComment,
  getCommentsByEstablishment,
} from '@/api/comment/comment.actions';
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar';
import { Button } from '@components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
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
import ReviewForm from '@components/venue/ReviewForm';
import { useSignInRedirect } from '@hooks/useSignInRedirect';
import type { EstablishmentType } from '@/types/establishment';
import type { UserType } from '@/types/user';
import { mediaUrl } from '@/lib/media';
import { summarizeReviews } from '@/lib/venue';

const PAGE_SIZE = 5;

const Stars = ({ value, className }: { value: number; className?: string }) => (
  <span className={className} aria-hidden="true">
    {[1, 2, 3, 4, 5].map(star => (
      <Star
        key={star}
        className={
          star <= Math.round(value)
            ? 'inline size-4 fill-primary text-primary'
            : 'inline size-4 text-muted-foreground/50'
        }
      />
    ))}
  </span>
);

type VenueReviewsProps = {
  venue: EstablishmentType;
  user: UserType | null;
  signedIn: boolean;
};

const VenueReviews = ({ venue, user, signedIn }: VenueReviewsProps) => {
  const dispatch = useAppDispatch();
  const redirectToSignIn = useSignInRedirect();
  const {
    comment: comments,
    loading,
    meta,
  } = useAppSelector(state => state.comment);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const { total, average, counts } = summarizeReviews(venue.comments);
  const hasReviewed = Boolean(
    user && venue.comments?.some(comment => comment.user?.id === user.id)
  );

  useEffect(() => {
    dispatch(
      getCommentsByEstablishment({
        establishmentId: venue.id,
        page: 1,
        take: PAGE_SIZE,
      })
    );
  }, [venue.id, dispatch]);

  const canDelete = Boolean(
    user &&
    (user.role === 'SUPER_ADMIN' ||
      venue.ownerId === user.id ||
      venue.moderators?.includes(user.id))
  );

  const showMore = () =>
    dispatch(
      getCommentsByEstablishment({
        establishmentId: venue.id,
        page: (meta?.page ?? 1) + 1,
        take: PAGE_SIZE,
      })
    );

  return (
    <div className="flex flex-col gap-block">
      {total > 0 ? (
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
          <div>
            <p className="text-5xl font-extrabold tabular-nums">
              {average.toFixed(1)}
            </p>
            <Stars value={average} className="mt-1 flex" />
            <p className="mt-1 text-sm text-muted-foreground">
              {total} {total === 1 ? 'review' : 'reviews'}
            </p>
          </div>
          <ul className="flex max-w-xs flex-1 flex-col gap-1.5 text-sm">
            {[5, 4, 3, 2, 1].map(stars => {
              const count = counts[stars - 1];
              return (
                <li key={stars} className="flex items-center gap-3">
                  <span className="w-3 tabular-nums" aria-hidden="true">
                    {stars}
                  </span>
                  <span className="h-2 flex-1 bg-muted" aria-hidden="true">
                    <span
                      className="block h-full bg-primary"
                      style={{ width: `${(count / total) * 100}%` }}
                    />
                  </span>
                  <span className="w-6 text-right text-muted-foreground tabular-nums">
                    <span aria-hidden="true">{count}</span>
                    <span className="sr-only">
                      {stars} {stars === 1 ? 'star' : 'stars'}: {count}{' '}
                      {count === 1 ? 'review' : 'reviews'}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="text-muted-foreground">
          No reviews yet. Be the first to share your visit.
        </p>
      )}

      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold">Write a review</h3>
        {!signedIn ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">
              Sign in to share your visit.
            </p>
            <Button variant="outline" onClick={() => redirectToSignIn()}>
              Sign in to review
            </Button>
          </div>
        ) : hasReviewed ? (
          <p className="text-sm text-muted-foreground">
            Thanks, you've already reviewed this venue.
          </p>
        ) : (
          <ReviewForm venueId={venue.id} />
        )}
      </div>

      {comments.length > 0 && (
        <ul className="flex flex-col divide-y">
          {comments.map(comment => {
            const author = comment.user;
            return (
              <li key={comment.id} className="flex gap-4 py-5 first:pt-0">
                <Avatar className="size-10">
                  {author?.avatarUrl && (
                    <AvatarImage src={mediaUrl(author.avatarUrl)} alt="" />
                  )}
                  <AvatarFallback>{author?.name?.[0] ?? '?'}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {author?.name ?? 'Former guest'}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                        <Stars value={Number(comment.rating)} />
                        <span className="sr-only">
                          Rated {comment.rating} out of 5,
                        </span>
                        {comment.createdAt && (
                          <time dateTime={comment.createdAt}>
                            {format(new Date(comment.createdAt), 'd MMM yyyy')}
                          </time>
                        )}
                      </p>
                    </div>
                    {canDelete && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Options for ${author?.name ?? 'this'} review`}
                          >
                            <EllipsisVertical />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => setPendingDelete(comment.id)}
                          >
                            Delete review
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed break-words whitespace-pre-line">
                    {comment.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {meta?.hasNextPage && (
        <Button
          variant="outline"
          className="self-start"
          onClick={showMore}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Show more reviews'}
        </Button>
      )}

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={open => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              The review and its rating will be removed. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                pendingDelete !== null &&
                dispatch(deleteComment(pendingDelete))
                  .unwrap()
                  .catch(() => toast.error("The review couldn't be deleted."))
              }
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default VenueReviews;
