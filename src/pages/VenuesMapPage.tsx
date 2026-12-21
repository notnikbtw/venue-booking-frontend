import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import LayoutPage from '@/layoutPage';
import MapComponent from '@components/common/map/Map';
import MapProvider from '@components/common/map/MapProvider';
import EstablishmentCard from '@components/common/cards/EstablishmentCard';
import { Button } from '@components/ui/button';
import { Heart, Search } from 'lucide-react';
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from '@components/ui/input-group';
import { Spinner } from '@components/ui/spinner';
import { useAppSelector, useAppDispatch } from '@api/hooks';
import PaginationComponent from '@components/common/PaginationComponent';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';
import { useBookingFormSubmit } from '@hooks/useBookingForm';
import { useEstablishments } from '@hooks/useEstablishments';
import { getAllFavorites } from '@/api/favorites/favorites.actions';
import FiltrationComponent from '@components/common/FiltrationComponent';
import { getSchedulesByEstablishment } from '@/api/schedule/schedule.actions';
import { useMapContext } from '@components/common/map/MapProvider';
import { useUserLocation } from '@hooks/useUserLocation';
import { Switch } from '@components/ui/switch';
import PageTitle from '@components/common/PageTitle';
import { useSignInRedirect } from '@hooks/useSignInRedirect';

const VenuesMapContent = () => {
  const dispatch = useAppDispatch();
  const redirectToSignIn = useSignInRedirect();
  const location = useUserLocation();
  const { bookingFormRef, submitBookingForm } = useBookingFormSubmit();
  const [nearby, setNearby] = useState(false);

  const {
    establishments,
    loading,
    error,
    meta,
    search,
    handlePageChange,
    handleSearchChange,
    handleFilter,
  } = useEstablishments({
    mode: nearby ? 'nearby' : 'all',
    radius: 5,
    lat: location?.lat,
    lng: location?.lng,
  });
  const { favorites, loading: favoritesLoading } = useAppSelector(
    state => state.favorites
  );
  const { user } = useAppSelector(state => state.users);
  const { accessToken } = useAppSelector(state => state.auth);
  const { schedule } = useAppSelector(state => state.schedule);
  // ?favorites=1 shows saved venues, so the sidebar can link straight to them.
  const [searchParams, setSearchParams] = useSearchParams();
  const showingFavorites = searchParams.get('favorites') === '1';
  const favoritesRequested = useRef(false);
  const listLoading = showingFavorites ? favoritesLoading : loading;
  const { setEstablishments } = useMapContext();
  const displayedEstablishments = showingFavorites ? favorites : establishments;
  const resultCount = showingFavorites
    ? favorites.length
    : (meta?.itemCount ?? establishments.length);

  useEffect(() => {
    setEstablishments(displayedEstablishments);
  }, [displayedEstablishments]);

  useEffect(() => {
    if (error) {
      dispatch(addError(convertError(error)));
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (!showingFavorites) return;
    if (!accessToken) {
      redirectToSignIn();
      return;
    }
    if (!favoritesRequested.current) {
      favoritesRequested.current = true;
      dispatch(getAllFavorites());
    }
  }, [showingFavorites, accessToken, redirectToSignIn, dispatch]);

  const toggleFavorites = () => {
    if (!user || user.role === 'GUEST') {
      redirectToSignIn('/explore?favorites=1');
      return;
    }

    setSearchParams(
      params => {
        if (showingFavorites) params.delete('favorites');
        else params.set('favorites', '1');
        return params;
      },
      { replace: true }
    );
  };

  const handleLogin = () => redirectToSignIn();

  useEffect(() => {
    establishments.forEach(est => {
      if (!schedule[est.id]) {
        dispatch(getSchedulesByEstablishment(est.id));
      }
    });
  }, [establishments, schedule, dispatch]);

  return (
    <div className="flex flex-col h-full lg:flex-row gap-stack w-full">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-stack">
          <InputGroup className="flex-1">
            <InputGroupInput
              placeholder="Search venues..."
              value={search}
              onChange={handleSearchChange}
              disabled={showingFavorites}
            />
            <InputGroupAddon>
              <Search className="w-4 h-4" />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              {resultCount} {resultCount === 1 ? 'result' : 'results'}
            </InputGroupAddon>
          </InputGroup>
          <Button
            variant={showingFavorites ? 'default' : 'secondary'}
            size="icon"
            onClick={toggleFavorites}
            title={showingFavorites ? 'Show all venues' : 'Show favorites'}
          >
            <Heart
              className={
                showingFavorites ? 'size-5 fill-current' : 'size-5 text-rp-love'
              }
            />
          </Button>
          <label className="flex items-center gap-2 text-sm whitespace-nowrap">
            <Switch checked={nearby} onCheckedChange={setNearby} />
            Near me
          </label>
        </div>
        {showingFavorites && (
          <p className="text-sm text-muted-foreground mb-3">
            Showing your saved favorites
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-stack w-full">
          {listLoading ? (
            <div className="col-span-full flex justify-center items-center py-12">
              <Spinner />
            </div>
          ) : displayedEstablishments.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">
                {showingFavorites
                  ? 'You have no favorite venues yet. Tap the heart on a venue to save it.'
                  : search
                    ? 'No venues match your search.'
                    : 'No venues found.'}
              </p>
            </div>
          ) : (
            displayedEstablishments.map(
              est =>
                est && (
                  <EstablishmentCard
                    key={est.id}
                    establishment={est}
                    role={user?.role || 'GUEST'}
                    onLogin={handleLogin}
                    bookingFormRef={bookingFormRef}
                    handleAction={submitBookingForm}
                    schedules={schedule[est.id] || []}
                  />
                )
            )
          )}
        </div>
        {!loading && !showingFavorites && establishments.length > 0 && (
          <PaginationComponent
            page={meta?.page ?? 1}
            handlePageChange={handlePageChange}
            hasNextPage={meta?.hasNextPage ?? false}
            hasPreviousPage={meta?.hasPreviousPage ?? false}
            pageCount={meta?.pageCount ?? 0}
          />
        )}
      </div>
      <div className="lg:w-65 xl:w-70">
        <div className="lg:sticky lg:top-20">
          <FiltrationComponent onFilter={handleFilter} />
        </div>
      </div>
    </div>
  );
};

const VenuesMapPage = () => (
  <LayoutPage>
    <PageTitle title="Find a venue" />
    <MapProvider>
      <div className="flex flex-col h-full gap-block">
        <div className="w-full h-64 md:h-80 lg:h-96">
          <MapComponent />
        </div>

        <div className="flex items-center justify-center">
          <VenuesMapContent />
        </div>
      </div>
    </MapProvider>
  </LayoutPage>
);

export default VenuesMapPage;
