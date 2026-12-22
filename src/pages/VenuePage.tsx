import { useEffect, useState } from 'react';
import type React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ExternalLink, Share2, Star } from 'lucide-react';
import LayoutPage from '@/layoutPage';
import PageTitle from '@components/common/PageTitle';
import FavoriteButton from '@components/common/FavoriteButton';
import MapComponent from '@components/common/map/Map';
import MapProvider, { useMapContext } from '@components/common/map/MapProvider';
import VenueGallery from '@components/venue/VenueGallery';
import BookingForm from '@components/venue/BookingForm';
import OpeningHours from '@components/venue/OpeningHours';
import VenueReviews from '@components/venue/VenueReviews';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@components/ui/drawer';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { getEstablishmentById } from '@/api/establishment/establishment.actions';
import { getSchedulesByEstablishment } from '@/api/schedule/schedule.actions';
import { getOpeningStatus, type OpeningStatus } from '@hooks/useSchedule';
import { useSignInRedirect } from '@hooks/useSignInRedirect';
import { mediaUrl } from '@/lib/media';
import { summarizeReviews } from '@/lib/venue';
import { cn } from '@/lib/utils';
import type { EstablishmentType } from '@/types/establishment';

const STICKY_TOP = 'lg:sticky lg:top-[calc(4rem+var(--space-stack))]';

const dayName = (day: string) => day[0] + day.slice(1, 3).toLowerCase();

const openingText = (status: OpeningStatus) => {
  if (status.state === 'open') return `Open until ${status.until}`;
  if (status.state === 'opens')
    return status.today
      ? `Opens at ${status.at}`
      : `Opens ${dayName(status.day)} at ${status.at}`;
  return 'Closed';
};

const directionsUrl = (venue: EstablishmentType) => {
  const destination =
    venue.lat != null && venue.lng != null
      ? `${venue.lat},${venue.lng}`
      : venue.address;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
};

const Section = ({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section aria-labelledby={id} className="flex flex-col gap-stack">
    <h2 id={id} className="text-xl font-bold">
      {title}
    </h2>
    {children}
  </section>
);

const VenueMap = ({ venue }: { venue: EstablishmentType }) => {
  const { setEstablishments } = useMapContext();
  useEffect(() => setEstablishments([venue]), [venue, setEstablishments]);
  return (
    <div className="h-72">
      <MapComponent />
    </div>
  );
};

const About = ({ text }: { text: string }) => {
  const [expanded, setExpanded] = useState(false);
  const long = text.length > 320;
  return (
    <div className="flex flex-col items-start gap-2">
      <p
        className={cn(
          'max-w-prose leading-relaxed whitespace-pre-line',
          long && !expanded && 'line-clamp-4'
        )}
      >
        {text}
      </p>
      {long && (
        <Button
          variant="link"
          className="h-auto px-0"
          aria-expanded={expanded}
          onClick={() => setExpanded(value => !value)}
        >
          {expanded ? 'Show less' : 'Read more'}
        </Button>
      )}
    </div>
  );
};

const BackLink = () => {
  const navigate = useNavigate();
  const canGoBack = (window.history.state?.idx ?? 0) > 0;
  const className =
    'inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground';
  return canGoBack ? (
    <button type="button" onClick={() => navigate(-1)} className={className}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back
    </button>
  ) : (
    <Link to="/explore" className={className}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      All venues
    </Link>
  );
};

const VenueSkeleton = () => (
  <div aria-busy="true" className="flex flex-col gap-block">
    <span className="sr-only" role="status">
      Loading venue…
    </span>
    <Skeleton className="h-5 w-16" />
    <Skeleton className="h-[clamp(18rem,40vw,28rem)] w-full" />
    <Skeleton className="h-9 w-2/3 max-w-md" />
    <Skeleton className="h-5 w-1/2 max-w-sm" />
    <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <Skeleton className="hidden h-80 lg:block" />
    </div>
  </div>
);

const VenuePage = () => {
  const { id } = useParams<{ id: string }>();
  const venueId = Number(id);
  const dispatch = useAppDispatch();
  const redirectToSignIn = useSignInRedirect();
  const [retryCount, setRetryCount] = useState(0);

  const { loading, selectedEstablishment, error } = useAppSelector(
    state => state.establishment
  );
  const { user } = useAppSelector(state => state.users);
  const { accessToken } = useAppSelector(state => state.auth);
  const { schedule } = useAppSelector(state => state.schedule);

  const signedIn = Boolean(accessToken);
  const role = signedIn ? user?.role || 'USER' : 'GUEST';
  const venue =
    selectedEstablishment?.id === venueId ? selectedEstablishment : null;
  const schedules = venue ? schedule[venue.id] : undefined;

  useEffect(() => {
    if (Number.isInteger(venueId) && venueId > 0)
      dispatch(getEstablishmentById(venueId));
  }, [venueId, dispatch, retryCount]);

  useEffect(() => {
    if (venue && !schedule[venue.id])
      dispatch(getSchedulesByEstablishment(venue.id));
  }, [venue, schedule, dispatch]);

  if (!venue && (loading || (!error && venueId > 0)))
    return (
      <LayoutPage>
        <PageTitle title="Loading venue" />
        <VenueSkeleton />
      </LayoutPage>
    );

  if (!venue) {
    const notFound = !venueId || /not found|404/i.test(String(error));
    return (
      <LayoutPage>
        <PageTitle title={notFound ? 'Venue not found' : "Venue didn't load"} />
        <div className="flex max-w-md flex-col items-start gap-4 py-section">
          <h1 className="text-3xl font-extrabold">
            {notFound
              ? "We couldn't find this venue"
              : "This venue didn't load"}
          </h1>
          <p className="text-muted-foreground">
            {notFound
              ? 'It may have been removed, or the link is wrong.'
              : 'Check your connection and try again.'}
          </p>
          <div className="flex gap-2">
            {!notFound && (
              <Button onClick={() => setRetryCount(count => count + 1)}>
                Try again
              </Button>
            )}
            <Button variant={notFound ? 'default' : 'outline'} asChild>
              <Link to="/explore">Find a venue</Link>
            </Button>
          </div>
        </div>
      </LayoutPage>
    );
  }

  const reviews = summarizeReviews(venue.comments);
  const status = schedules?.length ? getOpeningStatus(schedules) : null;
  const isOwner = user?.id === venue.ownerId;
  const isAdmin = user?.role === 'SUPER_ADMIN';
  const isModerator = Boolean(user && venue.moderators?.includes(user.id));
  const hasLocation = venue.lat != null && venue.lng != null;

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: venue.name, url });
      } catch {
        return;
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    toast('Link copied');
  };

  const bookingForm = (
    <BookingForm
      venueId={venue.id}
      totalSeats={venue.totalSeats}
      schedules={schedules}
      signedIn={signedIn}
    />
  );

  return (
    <LayoutPage>
      <PageTitle title={venue.name} />
      <div className="flex flex-col gap-block pb-24 lg:pb-0">
        <BackLink />
        <VenueGallery
          name={venue.name}
          coverPhoto={venue.coverPhoto}
          photos={venue.photos}
        />

        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              {venue.name}
            </h1>
            <div className="flex gap-2">
              <FavoriteButton
                role={role}
                establishmentId={venue.id}
                isFavorite={venue.isFavorite}
                onRequireSignIn={() => redirectToSignIn()}
                showLabel
                className="inline-flex h-10 items-center gap-2 border border-input px-4 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              />
              <Button variant="outline" className="h-10" onClick={share}>
                <Share2 aria-hidden="true" />
                Share
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {reviews.total > 0 ? (
              <a
                href="#reviews"
                className="flex items-center gap-1 hover:underline"
              >
                <Star
                  className="size-4 fill-primary text-primary"
                  aria-hidden="true"
                />
                <span className="font-semibold">
                  {reviews.average.toFixed(1)}
                </span>
                <span className="text-muted-foreground">
                  ({reviews.total} {reviews.total === 1 ? 'review' : 'reviews'})
                </span>
              </a>
            ) : (
              <span className="text-muted-foreground">No reviews yet</span>
            )}
            {venue.type?.name && (
              <span className="text-muted-foreground">{venue.type.name}</span>
            )}
            {status && (
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 rounded-full',
                    status.state === 'open'
                      ? 'bg-success'
                      : 'bg-muted-foreground/60'
                  )}
                />
                {openingText(status)}
              </span>
            )}
          </div>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>{venue.address}</span>
            <a
              href={directionsUrl(venue)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
            >
              Get directions
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>

          {(isOwner || isAdmin || isModerator) && (
            <p className="text-sm text-muted-foreground">
              {isOwner || isAdmin ? (
                <Link
                  to={isOwner ? '/owner' : '/admin/establishments'}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Manage this venue
                </Link>
              ) : (
                'You moderate this venue.'
              )}
            </p>
          )}
        </header>

        <div className="grid items-start gap-section lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-block">
          <div className="flex flex-col gap-section">
            {venue.description && (
              <Section id="about" title="About">
                <About text={venue.description} />
              </Section>
            )}

            {venue.features?.length > 0 && (
              <Section id="features" title="Features">
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {venue.features.map(feature => (
                    <li
                      key={feature.id}
                      className="flex items-center gap-3 text-sm"
                    >
                      {feature.image && (
                        <img
                          src={mediaUrl(feature.image)}
                          alt=""
                          className="size-6 object-contain"
                        />
                      )}
                      {feature.name}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {schedules && schedules.length > 0 && (
              <Section id="hours" title="Opening hours">
                <OpeningHours schedules={schedules} />
              </Section>
            )}

            {hasLocation && (
              <Section id="location" title="Location">
                <MapProvider>
                  <VenueMap venue={venue} />
                </MapProvider>
              </Section>
            )}

            <section
              id="reviews"
              aria-labelledby="reviews-heading"
              className="flex scroll-mt-20 flex-col gap-stack"
            >
              <h2 id="reviews-heading" className="text-xl font-bold">
                Reviews
              </h2>
              <VenueReviews venue={venue} user={user} signedIn={signedIn} />
            </section>
          </div>

          <aside
            aria-labelledby="book-heading"
            className={cn(
              'hidden flex-col gap-5 border bg-card p-6 lg:flex',
              STICKY_TOP
            )}
          >
            <h2 id="book-heading" className="text-xl font-bold">
              Book a table
            </h2>
            {bookingForm}
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t bg-background px-gutter py-3 lg:hidden">
        <div className="min-w-0 text-sm">
          <p className="truncate font-semibold">{venue.name}</p>
          {status && (
            <p className="text-muted-foreground">{openingText(status)}</p>
          )}
        </div>
        <Drawer>
          <DrawerTrigger asChild>
            <Button className="h-11 shrink-0">Book a table</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="text-left!">
              <DrawerTitle>Book a table</DrawerTitle>
              <DrawerDescription>{venue.name}</DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto px-4 pb-6">{bookingForm}</div>
          </DrawerContent>
        </Drawer>
      </div>
    </LayoutPage>
  );
};

export default VenuePage;
