import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { CircleAlert, GripVertical, Map as MapIcon, X } from 'lucide-react';
import { useDefaultLayout } from 'react-resizable-panels';
import LayoutPage from '@/layoutPage';
import MapComponent from '@components/common/map/Map';
import MapProvider from '@components/common/map/MapProvider';
import { useMapContext } from '@components/common/map/mapContext';
import PaginationComponent from '@components/common/PaginationComponent';
import PageTitle from '@components/common/PageTitle';
import VenueCard, { VenueCardSkeleton } from '@components/venues/VenueCard';
import VenueFilters from '@components/venues/VenueFilters';
import { Button } from '@components/ui/button';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@components/ui/resizable';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@components/ui/drawer';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import {
  getAllEstablishments,
  getNearbyEstablishments,
} from '@/api/establishment/establishment.actions';
import { getAllFavorites } from '@/api/favorites/favorites.actions';
import { getSchedulesByEstablishment } from '@/api/schedule/schedule.actions';
import { getEstablishmentStatus } from '@hooks/useSchedule';
import { useMediaQuery } from '@hooks/useMediaQuery';
import { useSignInRedirect } from '@hooks/useSignInRedirect';
import { useUserLocation } from '@hooks/useUserLocation';
import {
  toApiParams,
  useVenueSearch,
  type VenueSearch,
  type VenueView,
} from '@hooks/useVenueSearch';
import type { EstablishmentType } from '@/types/establishment';
import { cn } from '@/lib/utils';
import { getVenueRating } from '@/lib/venue';

const PAGE_SIZE = 12;
const NEARBY_RADIUS_KM = 5;
const FAVORITES_PATH = '/explore?favorites=1';
const STICKY_PANEL =
  'sticky top-[calc(4rem+var(--space-stack))] h-[calc(100svh-4rem-var(--space-stack)*2)]';

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;

const filterSaved = (venues: EstablishmentType[], search: VenueSearch) => {
  const query = search.query.toLowerCase();
  return venues
    .filter(
      venue =>
        (!query ||
          venue.name.toLowerCase().includes(query) ||
          venue.address?.toLowerCase().includes(query)) &&
        (!search.typeId || venue.type?.id === search.typeId) &&
        (!search.minRating || getVenueRating(venue) >= search.minRating)
    )
    .sort((a, b) =>
      search.sort === 'reviews'
        ? Number(b.commentsCount) - Number(a.commentsCount)
        : getVenueRating(b) - getVenueRating(a)
    );
};

type MessageProps = {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  tone?: 'default' | 'error';
};

const ResultsMessage = ({
  title,
  children,
  action,
  tone = 'default',
}: MessageProps) => (
  <div
    role={tone === 'error' ? 'alert' : undefined}
    className="flex flex-col items-start gap-3 border border-dashed px-6 py-10"
  >
    <p className="flex items-center gap-2 font-semibold">
      {tone === 'error' && (
        <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
      )}
      {title}
    </p>
    {children && (
      <p className="max-w-prose text-sm text-muted-foreground">{children}</p>
    )}
    {action}
  </div>
);

const VenuesMapContent = () => {
  const dispatch = useAppDispatch();
  const redirectToSignIn = useSignInRedirect();
  const { search, update, setPage, pageHref, clearFilters, hasFilters } =
    useVenueSearch();
  const { view } = search;
  const nearby = view === 'nearby';
  const showingSaved = view === 'favorites';

  const { accessToken } = useAppSelector(state => state.auth);
  const { user } = useAppSelector(state => state.users);
  const role = accessToken ? user?.role || 'USER' : 'GUEST';
  const { establishments, loading, error, meta } = useAppSelector(
    state => state.establishment
  );
  const { favorites } = useAppSelector(state => state.favorites);
  const { schedule } = useAppSelector(state => state.schedule);
  const location = useUserLocation(nearby);
  const { setEstablishments, hoveredId, setHoveredId } = useMapContext();

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const savedLayout = useDefaultLayout({
    id: 'explore-layout',
    storage: localStorage,
    onlySaveAfterUserInteractions: true,
  });
  const [showMap, setShowMap] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [savedStatus, setSavedStatus] = useState<
    'idle' | 'loading' | 'ready' | 'error'
  >('idle');
  const resultsRef = useRef<HTMLElement>(null);
  const requestedSchedules = useRef(new Set<number>());

  useEffect(() => {
    if (showingSaved) return;
    if (nearby) {
      if (!location.coords) return;
      const request = dispatch(
        getNearbyEstablishments({
          ...location.coords,
          radius: NEARBY_RADIUS_KM,
          order: 'ASC',
          search: search.query,
        })
      );
      return () => request.abort();
    }
    const request = dispatch(
      getAllEstablishments({ ...toApiParams(search), take: PAGE_SIZE })
    );
    return () => request.abort();
  }, [dispatch, search, showingSaved, nearby, location.coords, retryCount]);

  useEffect(() => {
    if (!showingSaved || !accessToken) return;
    let cancelled = false;
    setSavedStatus('loading');
    dispatch(getAllFavorites())
      .unwrap()
      .then(() => !cancelled && setSavedStatus('ready'))
      .catch(() => !cancelled && setSavedStatus('error'));
    return () => {
      cancelled = true;
    };
  }, [showingSaved, accessToken, dispatch, retryCount]);

  const venues = useMemo(
    () => (showingSaved ? filterSaved(favorites, search) : establishments),
    [showingSaved, favorites, search, establishments]
  );

  useEffect(() => {
    setEstablishments(venues);
  }, [venues, setEstablishments]);

  useEffect(() => {
    venues.forEach(venue => {
      if (requestedSchedules.current.has(venue.id)) return;
      requestedSchedules.current.add(venue.id);
      dispatch(getSchedulesByEstablishment(venue.id));
    });
  }, [venues, dispatch]);

  const pageCount = meta?.pageCount ?? 0;
  const pastLastPage =
    view === 'all' &&
    !loading &&
    !error &&
    search.page > 1 &&
    meta?.page === search.page &&
    establishments.length === 0;
  useEffect(() => {
    if (pastLastPage) setPage(1, { replace: true });
  }, [pastLastPage, setPage]);

  const changeView = (next: VenueView) => {
    if (next === 'favorites' && !accessToken) {
      redirectToSignIn(FAVORITES_PATH);
      return;
    }
    update({ view: next });
  };

  const changePage = (page: number) => {
    setPage(page);
    resultsRef.current?.scrollIntoView({ block: 'start' });
  };

  const isLoading = showingSaved
    ? savedStatus === 'loading' || savedStatus === 'idle'
    : nearby
      ? location.status === 'locating' || (location.coords !== null && loading)
      : loading || (!meta && !error);

  const statusText = (() => {
    if (isLoading) return 'Loading venues…';
    if (showingSaved) return plural(venues.length, 'saved venue');
    if (nearby)
      return `${plural(venues.length, 'venue')} within ${NEARBY_RADIUS_KM} km`;
    return plural(meta?.itemCount ?? venues.length, 'venue');
  })();

  const clearButton = (
    <Button variant="outline" onClick={clearFilters}>
      Clear filters
    </Button>
  );
  const showAllButton = (
    <Button variant="outline" onClick={() => update({ view: 'all' })}>
      Show all venues
    </Button>
  );

  const renderResults = () => {
    if (showingSaved && !accessToken)
      return (
        <ResultsMessage
          title="Sign in to see your saved venues"
          action={
            <Button onClick={() => redirectToSignIn(FAVORITES_PATH)}>
              Sign in
            </Button>
          }
        >
          Tap the heart on any venue to save it for later.
        </ResultsMessage>
      );

    if (nearby && location.status === 'denied')
      return (
        <ResultsMessage title="Location access is off" action={showAllButton}>
          Allow location for this site in your browser settings to see venues
          near you.
        </ResultsMessage>
      );

    if (nearby && location.status === 'unavailable')
      return (
        <ResultsMessage
          title="We couldn't find your location"
          action={showAllButton}
          tone="error"
        >
          Check that location services are on, then turn on Near me again.
        </ResultsMessage>
      );

    const failed = showingSaved ? savedStatus === 'error' : Boolean(error);
    if (failed && !isLoading)
      return (
        <ResultsMessage
          title="Venues didn't load"
          tone="error"
          action={
            <Button
              variant="outline"
              onClick={() => setRetryCount(count => count + 1)}
            >
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </ResultsMessage>
      );

    if (isLoading)
      return (
        <ul className="grid gap-stack @lg:grid-cols-2" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index}>
              <VenueCardSkeleton />
            </li>
          ))}
        </ul>
      );

    if (venues.length === 0) {
      if (hasFilters)
        return (
          <ResultsMessage
            title="No venues match your search"
            action={clearButton}
          >
            Try a different name or address, or remove a filter.
          </ResultsMessage>
        );
      if (showingSaved)
        return (
          <ResultsMessage
            title="You haven't saved any venues yet"
            action={showAllButton}
          >
            Tap the heart on a venue to keep it here.
          </ResultsMessage>
        );
      if (nearby)
        return (
          <ResultsMessage
            title={`No venues within ${NEARBY_RADIUS_KM} km`}
            action={showAllButton}
          />
        );
      return <ResultsMessage title="No venues yet" />;
    }

    return (
      <ul className="grid gap-stack @lg:grid-cols-2">
        {venues.map(venue => {
          const hours = schedule[venue.id];
          return (
            <li key={venue.id}>
              <VenueCard
                venue={venue}
                role={role}
                isOpen={
                  hours?.length ? getEstablishmentStatus(hours).open : undefined
                }
                highlighted={hoveredId === venue.id}
                onHighlight={setHoveredId}
                onRequireSignIn={() => redirectToSignIn()}
              />
            </li>
          );
        })}
      </ul>
    );
  };

  const results = (
    <section
      ref={resultsRef}
      aria-labelledby="venue-results"
      className="@container flex scroll-mt-20 flex-col gap-stack"
    >
      <div className="flex min-h-9 items-center justify-between gap-4">
        <h2 id="venue-results" className="sr-only">
          Results
        </h2>
        <p role="status" className="text-sm font-medium">
          {statusText}
        </p>
        {hasFilters && venues.length > 0 && (
          <Button variant="link" className="px-0" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {renderResults()}

      {view === 'all' && pageCount > 1 && (
        <PaginationComponent
          page={meta?.page ?? search.page}
          pageCount={pageCount}
          hasPreviousPage={meta?.hasPreviousPage ?? false}
          hasNextPage={meta?.hasNextPage ?? false}
          handlePageChange={changePage}
          getPageHref={pageHref}
        />
      )}
    </section>
  );

  const map = <MapComponent userLocation={nearby ? location.coords : null} />;

  return (
    <>
      <VenueFilters
        search={search}
        onChange={update}
        onViewChange={changeView}
        showResultsLabel={isLoading ? 'Show results' : `Show ${statusText}`}
      />

      {isDesktop ? (
        <ResizablePanelGroup
          id="explore-layout"
          defaultLayout={savedLayout.defaultLayout}
          onLayoutChanged={savedLayout.onLayoutChanged}
          className="mt-block h-auto!"
          style={{ overflow: 'visible' }}
        >
          <ResizablePanel
            id="results"
            minSize="40"
            style={{ overflow: 'visible' }}
          >
            {results}
          </ResizablePanel>
          <ResizableHandle
            aria-label="Resize map"
            className="mx-3 items-start bg-transparent after:w-6 data-[separator=active]:bg-primary data-[separator=focus]:bg-ring data-[separator=hover]:bg-border"
          >
            <div className={cn(STICKY_PANEL, 'flex items-center')}>
              <div className="flex h-10 w-3 items-center justify-center border bg-muted">
                <GripVertical className="size-3" aria-hidden="true" />
              </div>
            </div>
          </ResizableHandle>
          <ResizablePanel
            id="map"
            defaultSize="40"
            minSize="25"
            maxSize="60"
            style={{ overflow: 'visible' }}
          >
            <div className={STICKY_PANEL}>{map}</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <>
          <div className="mt-block">{results}</div>
          <Drawer open={showMap} onOpenChange={setShowMap}>
            <DrawerTrigger asChild>
              <Button className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 shadow-lg">
                <MapIcon aria-hidden="true" /> Show map
              </Button>
            </DrawerTrigger>
            <DrawerContent className="h-[85svh] data-[vaul-drawer-direction=bottom]:max-h-[85svh]">
              <DrawerHeader className="flex-row items-center justify-between py-2 text-left!">
                <DrawerTitle>Map</DrawerTitle>
                <DrawerClose asChild>
                  <Button variant="ghost" size="icon" aria-label="Close map">
                    <X />
                  </Button>
                </DrawerClose>
              </DrawerHeader>
              <DrawerDescription className="sr-only">
                The venues from your current results.
              </DrawerDescription>
              <div data-vaul-no-drag className="min-h-0 flex-1">
                {showMap && map}
              </div>
            </DrawerContent>
          </Drawer>
        </>
      )}
    </>
  );
};

const VenuesMapPage = () => (
  <LayoutPage>
    <PageTitle title="Find a venue" />
    <MapProvider>
      <h1 className="mb-stack text-3xl font-extrabold">Find a venue</h1>
      <VenuesMapContent />
    </MapProvider>
  </LayoutPage>
);

export default VenuesMapPage;
