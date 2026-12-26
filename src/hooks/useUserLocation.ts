import { useEffect, useState } from 'react';

type Coordinates = { lat: number; lng: number };

export type LocationStatus =
  'idle' | 'locating' | 'ready' | 'denied' | 'unavailable';

export const useUserLocation = (enabled: boolean) => {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');

  useEffect(() => {
    if (!enabled || coords) return;
    if (!navigator.geolocation) {
      setStatus('unavailable');
      return;
    }

    let cancelled = false;
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      position => {
        if (cancelled) return;
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setStatus('ready');
      },
      error => {
        if (cancelled) return;
        setStatus(
          error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'
        );
      },
      { maximumAge: 5 * 60 * 1000, timeout: 10_000 }
    );

    return () => {
      cancelled = true;
    };
  }, [enabled, coords]);

  return { coords, status: coords ? 'ready' : enabled ? status : 'idle' };
};
