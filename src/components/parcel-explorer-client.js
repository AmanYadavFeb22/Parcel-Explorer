'use client';

import { Card, CardContent } from '@/components/ui/card';
import MapClientWrapper from '@/components/map/client/map-client-wrapper';
import ParcelSidebar from '@/components/parcel-sidebar';
import ParcelDetailsSidebar from '@/components/parcel-details-sidebar';
import { useState, useRef, useEffect } from 'react';

export default function ParcelExplorerClient({ parcels }) {
  const [highlightedParcel, setHighlightedParcel] = useState(null);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [showDetailsSidebar, setShowDetailsSidebar] = useState(false);
  const [electricityVisible, setElectricityVisible] = useState(false);
  const [gasVisible, setGasVisible] = useState(false);
  const [wetlandsVisible, setWetlandsVisible] = useState(false);
  const mapInstanceRef = useRef(null);
  const sidebarUpdateRef = useRef(null);
  const cleanupRef = useRef(null);

  const handleParcelClick = (parcel) => {
    setHighlightedParcel(parcel.id);
    setSelectedParcel(parcel);
    setShowDetailsSidebar(true);
  };

  const handleCloseDetails = () => {
    setShowDetailsSidebar(false);
    setSelectedParcel(null);
    setHighlightedParcel(null);
  };

  const handleElectricityToggle = (visible) => {
    setElectricityVisible(visible);
  };

  const handleGasToggle = (visible) => {
    setGasVisible(visible);
  };

  const handleWetlandsToggle = (visible) => {
    setWetlandsVisible(visible);
  };

  const handleMapCreated = (map) => {
    mapInstanceRef.current = map;
    
    // If the sidebar has registered its update function, call it now
    if (sidebarUpdateRef.current) {
      cleanupRef.current = sidebarUpdateRef.current(map);
    }
  };

  const registerSidebarUpdateFunction = (updateFn) => {
    sidebarUpdateRef.current = updateFn;
    
    // If map is already available, call the update function immediately
    if (mapInstanceRef.current) {
      cleanupRef.current = updateFn(mapInstanceRef.current);
    }
    
    // Return the cleanup function
    return cleanupRef.current;
  };

  // Check if the map is available after a delay
  useEffect(() => {
    const checkMapAvailability = () => {
      setTimeout(() => {
        if (mapInstanceRef.current && sidebarUpdateRef.current) {
          cleanupRef.current = sidebarUpdateRef.current(mapInstanceRef.current);
        }
      }, 1000); // Wait 1 second to see if map becomes available
    };

    checkMapAvailability();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Parcel Explorer</h1>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="container py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Left Sidebar - Parcel List (hidden when details sidebar is shown) */}
          {!showDetailsSidebar && (
            <div className="lg:col-span-1 space-y-4">
              <ParcelSidebar 
                parcels={parcels} 
                registerUpdateFunction={registerSidebarUpdateFunction}
                onParcelClick={handleParcelClick}
                highlightedParcel={highlightedParcel}
              />
            </div>
          )}
          
          {/* Map Section */}
          <div className={`h-[calc(100vh-120px)] ${showDetailsSidebar ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
            <MapClientWrapper 
              parcels={parcels}
              onMapCreated={handleMapCreated}
              highlightedParcel={highlightedParcel}
              onParcelClick={handleParcelClick}
              electricityVisible={electricityVisible}
              onElectricityToggle={handleElectricityToggle}
              gasVisible={gasVisible}
              onGasToggle={handleGasToggle}
              wetlandsVisible={wetlandsVisible}
              onWetlandsToggle={handleWetlandsToggle}
            />
          </div>
          
          {/* Right Sidebar - Parcel Details (shown when a parcel is selected) */}
          {showDetailsSidebar && selectedParcel && (
            <div className="lg:col-span-2 space-y-4">
              <ParcelDetailsSidebar 
                parcel={selectedParcel}
                onClose={handleCloseDetails}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}