import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAppSelector } from '@api/hooks';
import { establishmentService } from '@/api/establishment/establishment.service';
import { scheduleService } from '@/api/schedule/schedule.service';
import { getEstablishmentStatus } from '@hooks/useSchedule';
import { useSignInRedirect } from '@hooks/useSignInRedirect';
import VenueCard from '@components/venues/VenueCard';
import { SectionHeader } from '@components/common/SectionHeader';
import { Skeleton } from '@components/ui/skeleton';
import type { EstablishmentType } from '@/types/establishment';
import type { ScheduleType } from '@/types/schedule';

const TOP_COUNT = 4;

type TopVenue = { venue: EstablishmentType; hours: ScheduleType[] };

const TopVenues = () => {
  const { user } = useAppSelector(state => state.users);
  const { accessToken } = useAppSelector(state => state.auth);
  const role = accessToken ? user?.role || 'USER' : 'GUEST';
  const redirectToSignIn = useSignInRedirect();
  const [venues, setVenues] = useState<TopVenue[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    establishmentService
      .getAllEstablishments({ take: TOP_COUNT, sortBy: 'avgRating' })
      .then(async ({ data }) => {
        const list: EstablishmentType[] = data.data;
        const hours = await Promise.all(
          list.map(venue =>
            scheduleService
              .getSchedulesByEstablishment(venue.id)
              .then(res => res.data)
              .catch(() => [])
          )
        );
        if (active)
          setVenues(list.map((venue, i) => ({ venue, hours: hours[i] })));
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed || venues?.length === 0) return null;

  return (
    <section className="flex flex-col gap-block">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader title="Top rated venues" />
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          See all venues
          <ArrowRight className="size-4" />
        </Link>
      </div>
      <ul className="grid gap-stack sm:grid-cols-2 lg:grid-cols-4">
        {venues === null
          ? Array.from({ length: TOP_COUNT }, (_, i) => (
              <li key={i} aria-hidden="true" className="flex flex-col gap-3">
                <Skeleton className="aspect-[3/2] w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </li>
            ))
          : venues.map(({ venue, hours }) => (
              <li key={venue.id}>
                <VenueCard
                  venue={venue}
                  role={role}
                  isOpen={
                    hours.length
                      ? getEstablishmentStatus(hours).open
                      : undefined
                  }
                  onRequireSignIn={() => redirectToSignIn()}
                />
              </li>
            ))}
      </ul>
    </section>
  );
};

export default TopVenues;
