import { createContext, useContext } from 'react';
import type { EstablishmentType } from '@/types/establishment';

type MapContextType = {
  establishments: EstablishmentType[];
  setEstablishments: (e: EstablishmentType[]) => void;
  selectedId: number | null;
  setSelectedId: (id: number | null) => void;
  hoveredId: number | null;
  setHoveredId: (id: number | null) => void;
};

export const MapContext = createContext<MapContextType | null>(null);

export const useMapContext = () => {
  const ctx = useContext(MapContext);
  if (!ctx) {
    throw new Error('useMapContext must be used within MapProvider');
  }
  return ctx;
};
