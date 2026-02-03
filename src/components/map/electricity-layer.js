'use client';

import { GeoJSON } from 'react-leaflet';
import { useEffect, useState } from 'react';
import L from 'leaflet';

export default function ElectricityLayer({ visible = true }) {
  const [transmissionLines, setTransmissionLines] = useState(null);

  useEffect(() => {
    if (!visible) {
      setTransmissionLines(null);
      return;
    }

    const fetchTransmissionLines = async () => {
      try {
        const response = await fetch(
          'https://services2.arcgis.com/FiaPA4ga0iQKduv3/ArcGIS/rest/services/US_Electric_Power_Transmission_Lines/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson'
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setTransmissionLines(data);
      } catch (error) {
        console.error('Error fetching transmission lines:', error);
      }
    };

    fetchTransmissionLines();
  }, [visible]);

  // Function to determine style based on voltage
  const getVoltageStyle = (feature) => {
    const voltage = feature.properties?.VOLTAGE;
    
    // If no voltage info, use default styling
    if (!voltage) {
      return {
        color: '#808080', // Gray for unknown voltage
        weight: 1,
        opacity: 0.5
      };
    }

    // Convert voltage string to number for comparison
    const voltageValue = parseFloat(voltage.toString().replace(/[^\d.-]/g, ''));

    if (voltageValue >= 500) {
      // ≥ 500 kV → very dark red color and thicker line
      return {
        color: '#8B0000', // Dark Red
        weight: 4,
        opacity: 0.8
      };
    } else if (voltageValue >= 230) {
      // 230–499 kV → medium dark red color and medium thickness
      return {
        color: '#DC143C', // Crimson red
        weight: 2,
        opacity: 0.7
      };
    } else {
      // < 230 kV → orange lighter color and thinner line
      return {
        color: '#FFA500', // Orange
        weight: 1,
        opacity: 0.6
      };
    }
  };

  if (!visible || !transmissionLines) {
    return null;
  }

  return (
    <GeoJSON
      data={transmissionLines}
      style={getVoltageStyle}
      pointToLayer={(feature, latlng) => {
        return L.circleMarker(latlng, {
          radius: 4,
          fillColor: getVoltageStyle(feature).color,
          color: getVoltageStyle(feature).color,
          weight: 1,
          opacity: 0.7,
          fillOpacity: 0.5
        });
      }}
    />
  );
}