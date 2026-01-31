'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useState, useEffect, useRef } from 'react';

export default function ParcelSidebar({ parcels = [], registerUpdateFunction, onParcelClick }) {
  const [visibleParcels, setVisibleParcels] = useState([]);
  const [highlightedParcel, setHighlightedParcel] = useState(null);
  const [L, setL] = useState(null);
  const [mapSetupComplete, setMapSetupComplete] = useState(false);
  const mapInstanceRef = useRef(null);
  const eventCleanupRef = useRef(null);

  // Dynamically import Leaflet only on client side
  useEffect(() => {
    import('leaflet').then((leaflet) => {
      setL(leaflet.default);
    });
  }, []);

  // Register the update function with the parent component when Leaflet is loaded
  useEffect(() => {
    if (registerUpdateFunction && L) {
      // Define the update function that will be called when map is available
      const updateVisibleParcels = () => {
        if (!mapInstanceRef.current || !L) {
          return;
        }
        
        try {
          const bounds = mapInstanceRef.current.getBounds();
          
          // Filter parcels that have valid geometry data
          const parcelsWithGeometry = parcels.filter(parcel => 
            parcel.geometry && 
            parcel.geometry.type === 'Polygon' &&
            parcel.geometry.coordinates &&
            Array.isArray(parcel.geometry.coordinates[0]) &&
            parcel.geometry.coordinates[0].length > 0
          );
          
          const currentlyVisible = parcelsWithGeometry.filter(parcel => {
            const coords = parcel.geometry.coordinates[0];
            return coords.some(coord => {
              const latLng = L.latLng(coord[1], coord[0]);
              return bounds.contains(latLng);
            });
          });
          
          setVisibleParcels(currentlyVisible);
        } catch (error) {
          console.error('Error updating visible parcels:', error);
        }
      };
      
      // Register the update function with the parent
      const cleanupFn = registerUpdateFunction((map) => {
        mapInstanceRef.current = map;
        
        // Set up event listeners on the map
        const moveEndHandler = () => {
          updateVisibleParcels();
        };
        
        const zoomEndHandler = () => {
          updateVisibleParcels();
        };
        
        map.on('moveend', moveEndHandler);
        map.on('zoomend', zoomEndHandler);
        
        // Store cleanup function
        eventCleanupRef.current = () => {
          map.off('moveend', moveEndHandler);
          map.off('zoomend', zoomEndHandler);
        };
        
        // Perform initial update after a brief delay to ensure map is ready
        setTimeout(() => {
          updateVisibleParcels();
        }, 500);
        
        setMapSetupComplete(true);
        return eventCleanupRef.current;
      });
    }
  }, [registerUpdateFunction, L, parcels]);

  // Clean up when component unmounts
  useEffect(() => {
    return () => {
      if (eventCleanupRef.current) {
        eventCleanupRef.current();
      }
    };
  }, []);

  // Handle parcel click in sidebar
  const handleParcelClick = (parcel) => {
    setHighlightedParcel(parcel.id);
    onParcelClick(parcel);
    
    // Remove highlight after 3 seconds
    setTimeout(() => {
      setHighlightedParcel(null);
    }, 3000);
  };

  // Manual refresh function for debugging
  const handleRefresh = () => {
    // Try to update visible parcels if we have the function
    if (mapInstanceRef.current && L) {
      const bounds = mapInstanceRef.current.getBounds();
      
      const parcelsWithGeometry = parcels.filter(parcel => 
        parcel.geometry && 
        parcel.geometry.type === 'Polygon' &&
        parcel.geometry.coordinates &&
        Array.isArray(parcel.geometry.coordinates[0]) &&
        parcel.geometry.coordinates[0].length > 0
      );
      
      const currentlyVisible = parcelsWithGeometry.filter(parcel => {
        const coords = parcel.geometry.coordinates[0];
        return coords.some(coord => {
          const latLng = L.latLng(coord[1], coord[0]);
          return bounds.contains(latLng);
        });
      });
      
      setVisibleParcels(currentlyVisible);
    }
  };

  // Filter parcels that have valid geometry data for display purposes
  const parcelsWithGeometry = parcels.filter(parcel => 
    parcel.geometry && 
    parcel.geometry.type === 'Polygon' &&
    parcel.geometry.coordinates &&
    Array.isArray(parcel.geometry.coordinates[0]) &&
    parcel.geometry.coordinates[0].length > 0
  );

  // Don't render until Leaflet is loaded
  if (!L) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-medium mb-4">Visible Parcels</h3>
            <div className="text-center py-4 text-gray-500">
              Loading...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Visible Parcels</h3>
            <button 
              onClick={handleRefresh}
              className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
            >
              Refresh
            </button>
          </div>
          <div className="text-sm text-gray-500 mb-3">
            Showing {visibleParcels.length} of {parcelsWithGeometry.length} parcels
            {mapSetupComplete ? ' (Map connected)' : ' (Connecting...)'}</div>
          
          {visibleParcels.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No parcels visible in current view
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {visibleParcels.map((parcel) => (
                <div
                  key={parcel.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    highlightedParcel === parcel.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                  onClick={() => handleParcelClick(parcel)}
                >
                  <div className="font-medium text-sm">
                    {parcel.owner || 'Unknown Owner'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    ID: {parcel.parcelnumb}
                  </div>
                  <div className="text-xs text-gray-500">
                    {parcel.address || 'No address'}
                  </div>
                  {parcel.gisacre && (
                    <div className="text-xs text-gray-500">
                      {parcel.gisacre.toFixed(2)} acres
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}