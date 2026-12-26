import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EllipsisVertical, Plus, TriangleAlert } from 'lucide-react';
import LayoutPage from '@/layoutPage';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { getEstablishmentByOwner } from '@/api/establishment/establishment.actions';
import { getSchedulesByEstablishment } from '@/api/schedule/schedule.actions';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
import FormAlert from '@components/auth/FormAlert';
import PageTitle from '@components/common/PageTitle';
import DeleteVenueDialog from '@components/owner/DeleteVenueDialog';
import { getOpeningStatus, openingStatusText } from '@hooks/useSchedule';
import { mediaUrl } from '@/lib/media';
import type { EstablishmentType } from '@/types/establishment';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

const VenueRow = ({
  venue,
  onDelete,
}: {
  venue: EstablishmentType;
  onDelete: () => void;
}) => {
  const schedules = useAppSelector(state => state.schedule.schedule[venue.id]);
  const manage = `/owner/venues/${venue.id}`;
  const noHours = schedules !== undefined && schedules.length === 0;
  const status = schedules?.length
    ? openingStatusText(getOpeningStatus(schedules))
    : null;

  return (
    <li className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <img
          src={mediaUrl(venue.coverPhoto) ?? venuePlaceholder}
          alt=""
          className="size-20 shrink-0 object-cover sm:size-24"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <Link
            to={manage}
            className="truncate text-lg font-semibold underline-offset-4 hover:underline"
          >
            {venue.name}
          </Link>
          <p className="truncate text-sm text-muted-foreground">
            {[venue.type?.name, venue.address].filter(Boolean).join(', ')}
          </p>
          {noHours ? (
            <p className="flex items-center gap-1.5 text-sm text-primary">
              <TriangleAlert className="size-4" aria-hidden="true" />
              No opening hours, so guests can't book
            </p>
          ) : (
            status && <p className="text-sm">{status}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 sm:shrink-0">
        <Button asChild variant="outline" size="sm">
          <Link to={`${manage}?tab=bookings`}>Bookings</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to={`${manage}?tab=details`}>Edit</Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`More for ${venue.name}`}
            >
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/establishment/${venue.id}`}>View public page</Link>
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              Delete venue
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
};

const OwnerDashboard = () => {
  const dispatch = useAppDispatch();
  const [venues, setVenues] = useState<EstablishmentType[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [deleting, setDeleting] = useState<EstablishmentType | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    dispatch(getEstablishmentByOwner())
      .unwrap()
      .then(list => {
        setVenues([...list].sort((a, b) => a.name.localeCompare(b.name)));
        list.forEach(
          venue => void dispatch(getSchedulesByEstablishment(venue.id))
        );
      })
      .catch(() => setFailed(true));
  }, [dispatch]);

  useEffect(load, [load]);

  return (
    <LayoutPage>
      <PageTitle title="My venues" />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-block">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">My venues</h1>
          {venues && venues.length > 0 && (
            <Button asChild>
              <Link to="/owner/venues/new">
                <Plus />
                Add a venue
              </Link>
            </Button>
          )}
        </div>

        {failed && !venues ? (
          <div className="flex flex-col items-start gap-3">
            <FormAlert message="Your venues didn't load. Check your connection and try again." />
            <Button variant="outline" size="sm" onClick={load}>
              Try again
            </Button>
          </div>
        ) : !venues ? (
          <div
            role="status"
            aria-label="Loading your venues"
            className="flex flex-col gap-5"
          >
            {[0, 1].map(i => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="size-24" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : venues.length === 0 ? (
          <div className="flex flex-col items-start gap-3 border border-dashed p-8">
            <p className="text-lg font-semibold">Add your first venue</p>
            <p className="max-w-prose text-sm text-muted-foreground">
              Add its address, opening hours and photos. Guests can find it and
              book a table as soon as it's saved.
            </p>
            <Button asChild>
              <Link to="/owner/venues/new">
                <Plus />
                Add a venue
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col divide-y border-y">
            {venues.map(venue => (
              <VenueRow
                key={venue.id}
                venue={venue}
                onDelete={() => setDeleting(venue)}
              />
            ))}
          </ul>
        )}
      </div>

      <DeleteVenueDialog
        venue={deleting}
        onOpenChange={open => !open && setDeleting(null)}
        onDeleted={() => {
          setVenues(list => list?.filter(v => v.id !== deleting?.id) ?? null);
          setDeleting(null);
        }}
      />
    </LayoutPage>
  );
};

export default OwnerDashboard;
