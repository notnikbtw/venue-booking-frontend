import {
  Map,
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import React, { useEffect, useState } from 'react';
import { useMapContext } from '@components/common/map/MapProvider';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { hasMapsKey, useMapsAuthFailed } from '@components/common/map/mapsAuth';
import { MapPin } from 'lucide-react';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

type MapProps = {
  center?: { lat: number; lng: number };
  zoom?: number;
};

const MapUnavailable = () => (
  <div className="flex h-full w-full items-center justify-center border px-4 text-center text-sm text-muted-foreground">
    The map isn't available right now. You can still browse and book venues
    below.
  </div>
);

const VenuesMap: React.FC<MapProps> = ({
  center = { lat: 40.7128, lng: -74.006 },
  zoom = 12,
}) => {
  const [userCenter, setUserCenter] = useState(center);
  const { establishments, selectedId, setSelectedId } = useMapContext();
  const status = useApiLoadingStatus();
  const authFailed = useMapsAuthFailed();

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setUserCenter({ lat: coords.latitude, lng: coords.longitude }),
      () => setUserCenter(center)
    );
  }, [center]);

  const mapped = establishments.filter(est => {
    if (est.lat == null || est.lng == null) return false;
    return Number.isFinite(Number(est.lat)) && Number.isFinite(Number(est.lng));
  });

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
      defaultCenter={userCenter}
      defaultZoom={zoom}
      gestureHandling="greedy"
      mapId="venues-map"
    >
      {mapped.map(est => {
        const lat = Number(est.lat);
        const lng = Number(est.lng);

        return (
          <AdvancedMarker
            key={est.id}
            position={{
              lat,
              lng,
            }}
            onClick={() => setSelectedId(est.id === selectedId ? null : est.id)}
          >
            <div className="bg-background border-2 border-rp-love rounded-full p-1 shadow-md cursor-pointer hover:scale-110 transition-transform">
              <MapPin className="w-4 h-4 text-rp-love" />
            </div>
          </AdvancedMarker>
        );
      })}

      {selected && selected.lat != null && selected.lng != null && (
        <InfoWindow
          position={{
            lat: Number(selected.lat),
            lng: Number(selected.lng),
          }}
          onCloseClick={() => setSelectedId(null)}
        >
          <div className="p-1 max-w-50">
            <img
              src={selected.coverPhoto || venuePlaceholder}
              alt={selected.name}
              className="w-full h-20 object-cover rounded-sm mb-2"
            />
            <p className="font-semibold text-sm">{selected.name}</p>
            <p className="text-xs text-gray-500">{selected.address}</p>
            <p className="text-xs text-yellow-500 mt-1">{selected.rating}</p>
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
