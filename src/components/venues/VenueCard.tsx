import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { EstablishmentType } from '@/types/establishment';
import type { Role } from '@/types/common';
import FavoriteButton from '@components/common/FavoriteButton';
import { Skeleton } from '@components/ui/skeleton';
import { cn } from '@/lib/utils';
import { getVenueRating } from '@/lib/venue';
import { mediaUrl } from '@/lib/media';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

type VenueCardProps = {
  venue: EstablishmentType;
  role: Role;
  isOpen?: boolean;
  highlighted?: boolean;
  onHighlight?: (id: number | null) => void;
  onRequireSignIn: () => void;
};

const VenueRating = ({
  rating,
  reviews,
}: {
  rating: number;
  reviews?: number;
}) => {
  if (reviews === 0) return <span>No reviews yet</span>;
  if (!rating) return null;

  const reviewText =
    reviews === undefined
      ? ''
      : `, ${reviews} ${reviews === 1 ? 'review' : 'reviews'}`;

  return (
    <span className="flex items-center gap-1">
      <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
      <span aria-hidden="true">
        <span className="font-semibold text-foreground">
          {rating.toFixed(1)}
        </span>
        {reviews !== undefined && ` (${reviews})`}
      </span>
      <span className="sr-only">
        Rated {rating.toFixed(1)} out of 5{reviewText}
      </span>
    </span>
  );
};

const VenueCard = ({
  venue,
  role,
  isOpen,
  highlighted,
  onHighlight,
  onRequireSignIn,
}: VenueCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const rating = getVenueRating(venue);
  const reviews =
    venue.commentsCount == null ? undefined : Number(venue.commentsCount);

  return (
    <article
      className={cn(
        'group relative flex flex-col bg-card text-card-foreground outline-2 outline-offset-2 outline-transparent transition-colors has-[a:focus-visible]:outline-ring',
        highlighted && 'bg-accent'
      )}
      onMouseEnter={() => onHighlight?.(venue.id)}
      onMouseLeave={() => onHighlight?.(null)}
      onFocus={() => onHighlight?.(venue.id)}
      onBlur={() => onHighlight?.(null)}
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-muted">
        {!imageLoaded && <Skeleton className="absolute inset-0" />}
        <img
          src={mediaUrl(venue.coverPhoto) ?? venuePlaceholder}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          onLoad={() => setImageLoaded(true)}
          onError={event => {
            event.currentTarget.src = venuePlaceholder;
          }}
        />
        <FavoriteButton
          role={role}
          establishmentId={venue.id}
          isFavorite={venue.isFavorite || false}
          onRequireSignIn={onRequireSignIn}
          className="absolute top-2 right-2 z-10 flex size-10 items-center justify-center rounded-full bg-background/80 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-base font-semibold leading-snug">
          <Link
            to={`/establishment/${venue.id}`}
            className="line-clamp-1 outline-none after:absolute after:inset-0"
          >
            {venue.name}
          </Link>
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <VenueRating rating={rating} reviews={reviews} />
          {venue.type?.name && <span>{venue.type.name}</span>}
          {isOpen !== undefined && (
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  'size-2 rounded-full',
                  isOpen ? 'bg-success' : 'bg-muted-foreground/60'
                )}
              />
              {isOpen ? 'Open now' : 'Closed'}
            </span>
          )}
        </div>

        <p className="line-clamp-1 text-sm text-muted-foreground">
          {venue.address}
        </p>
      </div>
    </article>
  );
};

export const VenueCardSkeleton = () => (
  <div aria-hidden="true" className="flex flex-col bg-card">
    <Skeleton className="aspect-[3/2]" />
    <div className="flex flex-col gap-2 p-4">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  </div>
);

export default VenueCard;
