'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

// Dynamically import the map component with ssr disabled
const MapComponent = dynamic(() => import('@/components/map/map-component'), {
  ssr: false,
  loading: () => <div className="h-full w-full flex items-center justify-center bg-gray-100">Loading map...</div>
});

export default function MapClientWrapper({ parcels, onMapCreated, highlightedParcel, onParcelClick, electricityVisible, onElectricityToggle, gasVisible, onGasToggle, wetlandsVisible, onWetlandsToggle }) {
  const [mapInstance, setMapInstance] = useState(null);

  const handleMapCreated = (map) => {
    setMapInstance(map);
    if (onMapCreated) {
      onMapCreated(map);
    }
  };

  return (
    <MapComponent 
      parcels={parcels}
      onMapCreated={handleMapCreated}
      highlightedParcel={highlightedParcel}
      onParcelClick={onParcelClick}
      electricityVisible={electricityVisible}
      onElectricityToggle={onElectricityToggle}
      gasVisible={gasVisible}
      onGasToggle={onGasToggle}
      wetlandsVisible={wetlandsVisible}
      onWetlandsToggle={onWetlandsToggle}
    />
  );
}