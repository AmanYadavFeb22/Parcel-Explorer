'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

export default function ParcelDetailsSidebar({ parcel, onClose }) {
  if (!parcel) return null;

  return (
    <div className="h-full flex flex-col">
      <Card className="flex-1 flex flex-col">
        <CardContent className="p-6 flex-1">
          {/* Header with close button */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium">Parcel Details</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-1 h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Parcel Information */}
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900">Owner Information</h4>
              <p className="text-sm text-gray-600 mt-1">{parcel.owner || 'Unknown Owner'}</p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900">Parcel ID</h4>
              <p className="text-sm text-gray-600 mt-1">{parcel.parcelnumb}</p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900">Address</h4>
              <p className="text-sm text-gray-600 mt-1">{parcel.address || 'No address available'}</p>
              <p className="text-sm text-gray-600">
                {parcel.city && `${parcel.city}, `}
                {parcel.county && `${parcel.county}`}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900">Property Details</h4>
              <div className="text-sm text-gray-600 mt-1 space-y-1">
                {parcel.gisacre && (
                  <p>Area: {parcel.gisacre.toFixed(2)} acres</p>
                )}
                {parcel.landval && (
                  <p>Land Value: ${parcel.landval.toLocaleString()}</p>
                )}
                {parcel.yearbuilt && (
                  <p>Year Built: {parcel.yearbuilt}</p>
                )}
              </div>
            </div>

            {parcel.geometry && (
              <div>
                <h4 className="font-semibold text-gray-900">Location</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Latitude: {parcel.lat?.toFixed(6)}
                </p>
                <p className="text-sm text-gray-600">
                  Longitude: {parcel.lon?.toFixed(6)}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}