'use client';

import { MapContainer, TileLayer, Popup, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef, useState, useCallback } from 'react';

export default function MapComponent({ parcels = [], onMapCreated, onParcelClick, highlightedParcel }) {
  const mapRef = useRef(null);
  const polygonRefs = useRef(new Map());
  const [mapInstance, setMapInstance] = useState(null);
  const onMapCreatedRef = useRef(onMapCreated);

  // Keep the onMapCreated callback reference updated
  useEffect(() => {
    onMapCreatedRef.current = onMapCreated;
  }, [onMapCreated]);

  // Filter parcels that have valid geometry data
  const parcelsWithGeometry = parcels.filter(parcel => 
    parcel.geometry && 
    parcel.geometry.type === 'Polygon' &&
    parcel.geometry.coordinates &&
    Array.isArray(parcel.geometry.coordinates[0]) &&
    parcel.geometry.coordinates[0].length > 0
  );

  useEffect(() => {
    if (mapRef.current && parcelsWithGeometry.length > 0) {
      // Create bounds to fit all parcels
      const bounds = L.latLngBounds();
      
      parcelsWithGeometry.forEach(parcel => {
        const coords = parcel.geometry.coordinates[0];
        coords.forEach(coord => {
          // coord is [longitude, latitude], Leaflet expects [latitude, longitude]
          bounds.extend([coord[1], coord[0]]);
        });
      });
      
      // Fit the map to the bounds with maximum padding to zoom out significantly
      mapRef.current.fitBounds(bounds, { 
        padding: [200, 200], // Significantly increased padding to zoom out more
        maxZoom: 12, // Further reduced max zoom to prevent excessive zooming
        animate: true
      });
    }
  }, [parcelsWithGeometry]);

  // Handle parcel highlighting
  useEffect(() => {
    if (highlightedParcel && mapInstance) {
      const parcel = parcelsWithGeometry.find(p => p.id === highlightedParcel);
      if (parcel && polygonRefs.current.has(parcel.id)) {
        const polygon = polygonRefs.current.get(parcel.id);
        // Flash the polygon
        polygon.setStyle({
          color: '#ff0000',
          weight: 4,
          fillColor: '#ff0000',
          fillOpacity: 0.4
        });
        
        // Pan to the parcel
        const bounds = L.latLngBounds();
        parcel.geometry.coordinates[0].forEach(coord => {
          bounds.extend([coord[1], coord[0]]);
        });
        mapInstance.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        
        // Reset style after animation
        setTimeout(() => {
          if (polygonRefs.current.has(parcel.id)) {
            polygonRefs.current.get(parcel.id).setStyle({
              color: '#3b82f6',
              weight: 2,
              fillColor: '#3b82f6',
              fillOpacity: 0.2
            });
          }
        }, 2000);
      }
    }
  }, [highlightedParcel, mapInstance, parcelsWithGeometry]);

  // Effect to handle map creation when the map container is ready
  useEffect(() => {
    const checkMapReady = () => {
      if (mapRef.current && !mapInstance) {
        setMapInstance(mapRef.current);
        if (onMapCreatedRef.current) {
          onMapCreatedRef.current(mapRef.current);
        }
      }
    };

    // Check immediately
    checkMapReady();

    // Also check periodically for a short period
    const intervalId = setInterval(checkMapReady, 100);
    
    // Stop checking after 2 seconds
    const timeoutId = setTimeout(() => {
      clearInterval(intervalId);
    }, 2000);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [mapInstance]);

  const handlePolygonClick = (parcel) => {
    if (onParcelClick) {
      onParcelClick(parcel);
    }
  };

  return (
    <MapContainer 
      center={[41.499374, -86.241773]} 
      zoom={13} 
      style={{ height: '100%', width: '100%' }}
      className="z-0"
      ref={mapRef}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* Display polygon boundaries */}
      {parcelsWithGeometry.map((parcel, index) => (
        <Polygon
          key={`polygon-${index}`}
          positions={parcel.geometry.coordinates[0].map(coord => [coord[1], coord[0]])}
          color="#3b82f6"
          weight={2}
          opacity={0.7}
          fillColor="#3b82f6"
          fillOpacity={0.2}
          eventHandlers={{
            click: () => handlePolygonClick(parcel),
            add: (e) => {
              polygonRefs.current.set(parcel.id, e.target);
            }
          }}
        >
          <Popup>
            <div>
              <h3 className="font-semibold">{parcel.owner || 'Unknown Owner'}</h3>
              <p>ID: {parcel.parcelnumb}</p>
              <p>Address: {parcel.address}</p>
              <p>City: {parcel.city}</p>
              <p>County: {parcel.county}</p>
              <p>Year Built: {parcel.yearbuilt}</p>
              <p>Land Value: ${parcel.landval?.toLocaleString()}</p>
              <p>Area: {parcel.gisacre?.toFixed(2)} acres</p>
            </div>
          </Popup>
        </Polygon>
      ))}
    </MapContainer>
  );
}