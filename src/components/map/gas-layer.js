'use client';

import { GeoJSON } from 'react-leaflet';
import { useEffect, useState } from 'react';
import L from 'leaflet';

export default function GasLayer({ visible = true }) {
  const [gasPipelines, setGasPipelines] = useState(null);

  useEffect(() => {
    if (!visible) {
      setGasPipelines(null);
      return;
    }

    const fetchGasPipelines = async () => {
      try {
        const response = await fetch(
          'https://services2.arcgis.com/FiaPA4ga0iQKduv3/ArcGIS/rest/services/Natural_Gas_Interstate_and_Intrastate_Pipelines_1/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson'
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setGasPipelines(data);
      } catch (error) {
        console.error('Error fetching gas pipelines:', error);
      }
    };

    fetchGasPipelines();
  }, [visible]);

  // Style for gas pipelines - blue color to distinguish from electricity lines
  const gasPipelineStyle = {
    color: '#0000ff',
    weight: 2,
    opacity: 0.7
  };

  if (!visible || !gasPipelines) {
    return null;
  }

  return (
    <GeoJSON
      data={gasPipelines}
      style={gasPipelineStyle}
      pointToLayer={(feature, latlng) => {
        return L.circleMarker(latlng, {
          radius: 4,
          fillColor: '#0000ff',
          color: '#0000ff',
          weight: 1,
          opacity: 0.7,
          fillOpacity: 0.5
        });
      }}
    />
  );
}