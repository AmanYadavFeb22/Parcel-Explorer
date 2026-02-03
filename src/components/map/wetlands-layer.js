'use client';

import { GeoJSON } from 'react-leaflet';
import { useEffect, useState } from 'react';
import L from 'leaflet';

export default function WetlandsLayer({ visible = true }) {
  const [wetlandsData, setWetlandsData] = useState(null);

  useEffect(() => {
    if (!visible) {
      setWetlandsData(null);
      return;
    }

    const fetchWetlandsData = async () => {
      try {
        const response = await fetch(
          'https://services.arcgis.com/P3ePLMYs2RVChkJx/ArcGIS/rest/services/USA_Wetlands/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson'
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setWetlandsData(data);
      } catch (error) {
        console.error('Error fetching wetlands data:', error);
      }
    };

    fetchWetlandsData();
  }, [visible]);

  // Style for wetlands - green color with transparency to allow underlying features to show
  const wetlandsStyle = {
    color: '#2E8B57', // Sea Green
    weight: 1,
    opacity: 0.6,
    fillColor: '#2E8B57',
    fillOpacity: 0.4
  };

  if (!visible || !wetlandsData) {
    return null;
  }

  return (
    <GeoJSON
      data={wetlandsData}
      style={wetlandsStyle}
      pointToLayer={(feature, latlng) => {
        return L.circleMarker(latlng, {
          radius: 4,
          fillColor: '#2E8B57',
          color: '#2E8B57',
          weight: 1,
          opacity: 0.6,
          fillOpacity: 0.4
        });
      }}
    />
  );
}