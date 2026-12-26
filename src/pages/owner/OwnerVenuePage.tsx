import { useCallback, useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import LayoutPage from '@/layoutPage';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { getEstablishmentById } from '@/api/establishment/establishment.actions';
import { getSchedulesByEstablishment } from '@/api/schedule/schedule.actions';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@components/ui/tabs';
import FormAlert from '@components/auth/FormAlert';
import PageTitle from '@components/common/PageTitle';
import OwnerBackLink from '@components/owner/OwnerBackLink';
import DeleteVenueDialog from '@components/owner/DeleteVenueDialog';
import VenueBookings from '@components/owner/VenueBookings';
import VenueForm from '@components/owner/VenueForm';
import VenueModerators from '@components/owner/VenueModerators';
import { venueToForm } from '@/schemas/venue.schema';
import { useVenueEditor, useVenueFormOptions } from '@hooks/useVenueEditor';
import type { EstablishmentType } from '@/types/establishment';

const TABS = ['bookings', 'details', 'moderators'] as const;
type Tab = (typeof TABS)[number];

type CreatedState = { created?: boolean; notice?: string | null } | null;

const DetailsTab = ({
  venue,
  onSaved,
}: {
  venue: EstablishmentType;
  onSaved: () => Promise<void>;
}) => {
  const schedules = useAppSelector(state => state.schedule.schedule[venue.id]);
  const { types, features } = useVenueFormOptions();
  const { updateVenue } = useVenueEditor();

  if (!schedules)
    return (
      <div
        role="status"
        aria-label="Loading details"
        className="flex flex-col gap-4"
      >
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );

  return (
    <VenueForm
      key={venue.id}
      defaultValues={venueToForm(venue, schedules)}
      types={types}
      features={features}
      currentCover={venue.coverPhoto}
      currentPhotos={venue.photos}
      photosLocked
      submitLabel="Save changes"
      submittingLabel="Saving…"
      onSubmit={async data => {
        const result = await updateVenue(venue, schedules, data);
        await onSaved();
        return result;
      }}
    />
  );
};

const OwnerVenuePage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const venueId = Number(id);
  const user = useAppSelector(state => state.users.user);
  const [venue, setVenue] = useState<EstablishmentType | null>(null);
  const [state, setState] = useState<
    'loading' | 'ready' | 'missing' | 'failed'
  >('loading');
  const [deleting, setDeleting] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tab: Tab = TABS.includes(tabParam as Tab)
    ? (tabParam as Tab)
    : 'bookings';
  const created = location.state as CreatedState;

  const load = useCallback(async () => {
    if (!Number.isInteger(venueId)) {
      setState('missing');
      return;
    }
    try {
      const data: EstablishmentType = await dispatch(
        getEstablishmentById(venueId)
      ).unwrap();
      setVenue(data);
      setState('ready');
    } catch (error) {
      setState(/not found/i.test(String(error)) ? 'missing' : 'failed');
    }
  }, [dispatch, venueId]);

  useEffect(() => {
    void load();
    if (Number.isInteger(venueId))
      void dispatch(getSchedulesByEstablishment(venueId));
  }, [load, dispatch, venueId]);

  const notOwner = venue && user && venue.ownerId !== user.id;

  if (state === 'missing' || notOwner) {
    return (
      <LayoutPage>
        <PageTitle title="Venue not found" />
        <div className="mx-auto flex w-full max-w-4xl flex-col items-start gap-4">
          <OwnerBackLink />
          <h1 className="text-2xl font-bold">We couldn't find this venue</h1>
          <p className="text-muted-foreground">
            It may have been deleted, or it belongs to another account.
          </p>
          <Button asChild variant="outline">
            <Link to="/owner">Back to my venues</Link>
          </Button>
        </div>
      </LayoutPage>
    );
  }

  if (state === 'failed') {
    return (
      <LayoutPage>
        <PageTitle title="My venues" />
        <div className="mx-auto flex w-full max-w-4xl flex-col items-start gap-4">
          <OwnerBackLink />
          <FormAlert message="This venue didn't load. Check your connection and try again." />
          <Button variant="outline" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      </LayoutPage>
    );
  }

  return (
    <LayoutPage>
      <PageTitle title={venue?.name ?? 'My venues'} />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-block">
        <OwnerBackLink />

        {!venue ? (
          <div
            role="status"
            aria-label="Loading venue"
            className="flex flex-col gap-3"
          >
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ) : (
          <>
            {created?.created && (
              <div
                role="status"
                className="flex flex-col gap-2 border border-success/50 bg-success/10 p-4 text-sm"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <CircleCheck
                    className="size-4 text-success"
                    aria-hidden="true"
                  />
                  {venue.name} is live
                </p>
                <p className="text-muted-foreground">
                  Guests can find it and book a table.{' '}
                  <Link
                    to={`/establishment/${venue.id}`}
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    See it as guests do
                  </Link>
                </p>
              </div>
            )}
            <FormAlert message={created?.notice} />

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight">
                  {venue.name}
                </h1>
                <p className="text-muted-foreground">
                  {[venue.type?.name, venue.address].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to={`/establishment/${venue.id}`}>
                    View public page
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleting(true)}
                >
                  Delete
                </Button>
              </div>
            </div>

            <Tabs
              value={tab}
              onValueChange={value =>
                setSearchParams({ tab: value }, { replace: true, state: null })
              }
              className="gap-8"
            >
              <TabsList
                variant="line"
                className="w-full justify-start border-b"
              >
                <TabsTrigger value="bookings" className="flex-none px-4">
                  Bookings
                </TabsTrigger>
                <TabsTrigger value="details" className="flex-none px-4">
                  Details
                </TabsTrigger>
                <TabsTrigger value="moderators" className="flex-none px-4">
                  Moderators
                </TabsTrigger>
              </TabsList>
              <TabsContent value="bookings">
                <VenueBookings venueId={venue.id} />
              </TabsContent>
              <TabsContent value="details">
                <DetailsTab venue={venue} onSaved={load} />
              </TabsContent>
              <TabsContent value="moderators">
                <VenueModerators venueId={venue.id} />
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>

      <DeleteVenueDialog
        venue={deleting ? venue : null}
        onOpenChange={setDeleting}
        onDeleted={() => navigate('/owner', { replace: true })}
      />
    </LayoutPage>
  );
};

export default OwnerVenuePage;
