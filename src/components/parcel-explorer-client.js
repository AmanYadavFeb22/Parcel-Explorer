'use client';

import { Card, CardContent } from '@/components/ui/card';
import MapClientWrapper from '@/components/map/client/map-client-wrapper';
import ParcelSidebar from '@/components/parcel-sidebar';
import { useState, useRef, useEffect } from 'react';

export default function ParcelExplorerClient({ parcels }) {
  const [highlightedParcel, setHighlightedParcel] = useState(null);
  const mapInstanceRef = useRef(null);
  const sidebarUpdateRef = useRef(null);
  const cleanupRef = useRef(null);

  const handleParcelClick = (parcel) => {
    setHighlightedParcel(parcel.id);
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
          {/* Sidebar - Parcel List */}
          <div className="lg:col-span-1 space-y-4">
            <ParcelSidebar 
              parcels={parcels} 
              registerUpdateFunction={registerSidebarUpdateFunction}
              onParcelClick={handleParcelClick}
            />
          </div>
          
          {/* Map Section */}
          <div className="lg:col-span-4 h-[calc(100vh-120px)]">
            <MapClientWrapper 
              parcels={parcels}
              onMapCreated={handleMapCreated}
              highlightedParcel={highlightedParcel}
              onParcelClick={handleParcelClick}
            />
          </div>
        </div>
      </main>
    </div>
  );
}