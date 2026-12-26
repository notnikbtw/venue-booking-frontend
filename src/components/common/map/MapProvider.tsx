import { APIProvider } from '@vis.gl/react-google-maps';
import React, { useState } from 'react';
import type { EstablishmentType } from '@/types/establishment';
import { hasMapsKey } from '@components/common/map/mapsAuth';
import { MapContext } from '@components/common/map/mapContext';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API;

const MapProvider = ({ children }: { children: React.ReactNode }) => {
  const [establishments, setEstablishments] = useState<EstablishmentType[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  return (
    <MapContext.Provider
      value={{
        establishments,
        setEstablishments,
        selectedId,
        setSelectedId,
        hoveredId,
        setHoveredId,
      }}
    >
      {hasMapsKey ? (
        <APIProvider apiKey={API_KEY}>{children}</APIProvider>
      ) : (
        children
      )}
    </MapContext.Provider>
  );
};

export default MapProvider;
