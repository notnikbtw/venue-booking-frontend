import {
  Map,
  AdvancedMarker,
  APILoadingStatus,
  ColorScheme,
  InfoWindow,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useMapContext } from '@components/common/map/MapProvider';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { hasMapsKey, useMapsAuthFailed } from '@components/common/map/mapsAuth';
import { MapPin, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getVenueRating } from '@/lib/venue';
import { mediaUrl } from '@/lib/media';
import { useTheme } from 'next-themes';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

type Coordinates = { lat: number; lng: number };

type MapProps = {
  center?: Coordinates;
  zoom?: number;
  userLocation?: Coordinates | null;
};

const DEFAULT_CENTER: Coordinates = { lat: 40.7128, lng: -74.006 };

const MapUnavailable = () => (
  <div className="flex h-full w-full items-center justify-center border px-4 text-center text-sm text-muted-foreground">
    The map isn't available right now. You can still browse and book venues from
    the list.
  </div>
);

const FitToVenues = ({ points }: { points: Coordinates[] }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || points.length === 0) return;
    if (points.length === 1) {
      map.setCenter(points[0]);
      map.setZoom(14);
      return;
    }
    const lats = points.map(point => point.lat);
    const lngs = points.map(point => point.lng);
    map.fitBounds(
      {
        north: Math.max(...lats),
        south: Math.min(...lats),
        east: Math.max(...lngs),
        west: Math.min(...lngs),
      },
      48
    );
  }, [map, points]);

  return null;
};

const VenuesMap: React.FC<MapProps> = ({
  center = DEFAULT_CENTER,
  zoom = 12,
  userLocation,
}) => {
  const { establishments, selectedId, setSelectedId, hoveredId, setHoveredId } =
    useMapContext();
  const status = useApiLoadingStatus();
  const { resolvedTheme: theme } = useTheme();
  const authFailed = useMapsAuthFailed();

  const mapped = useMemo(
    () =>
      establishments.filter(
        est =>
          est.lat != null &&
          est.lng != null &&
          Number.isFinite(Number(est.lat)) &&
          Number.isFinite(Number(est.lng))
      ),
    [establishments]
  );

  const points = useMemo(
    () => [
      ...mapped.map(est => ({ lat: Number(est.lat), lng: Number(est.lng) })),
      ...(userLocation ? [userLocation] : []),
    ],
    [mapped, userLocation]
  );

  const selected = mapped.find(e => e.id === selectedId);

  if (
    authFailed ||
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return <MapUnavailable />;
  }

  return (
    <Map
      style={{ width: '100%', height: '100%' }}
      defaultCenter={userLocation ?? center}
      defaultZoom={zoom}
      gestureHandling="greedy"
      mapId="venues-map"
      key={theme}
      colorScheme={theme === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT}
      onClick={() => setSelectedId(null)}
    >
      <FitToVenues points={points} />

      {userLocation && (
        <AdvancedMarker position={userLocation} title="You are here">
          <span className="block size-4 rounded-full border-2 border-white bg-rp-foam shadow-md" />
        </AdvancedMarker>
      )}

      {mapped.map(est => {
        const active = est.id === hoveredId || est.id === selectedId;

        return (
          <AdvancedMarker
            key={est.id}
            position={{ lat: Number(est.lat), lng: Number(est.lng) }}
            title={est.name}
            zIndex={active ? 2 : 1}
            onClick={() => setSelectedId(est.id === selectedId ? null : est.id)}
          >
            <div
              onMouseEnter={() => setHoveredId(est.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'cursor-pointer rounded-full border-2 border-rp-love p-1 shadow-md transition-transform',
                active
                  ? 'scale-125 bg-rp-love text-background'
                  : 'bg-background text-rp-love'
              )}
            >
              <MapPin className="size-4" />
            </div>
          </AdvancedMarker>
        );
      })}

      {selected && (
        <InfoWindow
          position={{ lat: Number(selected.lat), lng: Number(selected.lng) }}
          onCloseClick={() => setSelectedId(null)}
          headerContent={
            <p className="font-semibold text-sm text-neutral-900">
              {selected.name}
            </p>
          }
        >
          <div className="w-48 text-neutral-700">
            <img
              src={mediaUrl(selected.coverPhoto) ?? venuePlaceholder}
              alt=""
              className="mb-2 h-24 w-full object-cover"
            />
            <p className="text-xs">{selected.address}</p>
            {getVenueRating(selected) > 0 && (
              <p className="mt-1 flex items-center gap-1 text-xs">
                <Star className="size-3 fill-current" aria-hidden="true" />
                {getVenueRating(selected).toFixed(1)}
              </p>
            )}
            <Link
              to={`/establishment/${selected.id}`}
              className="mt-2 inline-block text-xs font-semibold text-neutral-900 underline"
            >
              View venue
            </Link>
          </div>
        </InfoWindow>
      )}
    </Map>
  );
};

// A broken or missing API key makes Google Maps throw inside the markers.
// Contain that here so the rest of the page keeps working
const MapComponent: React.FC<MapProps> = props =>
  hasMapsKey ? (
    <ErrorBoundary fallback={<MapUnavailable />}>
      <VenuesMap {...props} />
    </ErrorBoundary>
  ) : (
    <MapUnavailable />
  );

export default MapComponent;
