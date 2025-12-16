import React, { useState, useEffect } from 'react';
import MapView from './MapView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, Crosshair } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { reverseGeocode } from '@/lib/mapbox';

interface LocationPickerProps {
  value?: { lat: number; lng: number; address: string };
  onChange: (location: { lat: number; lng: number; address: string }) => void;
}

const LocationPicker: React.FC<LocationPickerProps> = ({ value, onChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(value);
  const { latitude, longitude, loading: geoLoading, refresh } = useGeolocation();

  const handleMapClick = async (lat: number, lng: number) => {
    const address = await reverseGeocode(lat, lng);
    const location = { lat, lng, address: address || 'Localização selecionada' };
    setSelectedLocation(location);
    onChange(location);
  };

  const handleUseCurrentLocation = async () => {
    refresh();
    if (latitude && longitude) {
      const address = await reverseGeocode(latitude, longitude);
      const location = { lat: latitude, lng: longitude, address: address || 'Minha localização' };
      setSelectedLocation(location);
      onChange(location);
    }
  };

  useEffect(() => {
    if (latitude && longitude && !selectedLocation) {
      handleUseCurrentLocation();
    }
  }, [latitude, longitude]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar endereço..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleUseCurrentLocation}
          disabled={geoLoading}
        >
          <Crosshair className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative">
        <MapView
          center={
            selectedLocation
              ? [selectedLocation.lng, selectedLocation.lat]
              : latitude && longitude
              ? [longitude, latitude]
              : undefined
          }
          zoom={15}
          markers={
            selectedLocation
              ? [
                  {
                    id: 'selected',
                    lat: selectedLocation.lat,
                    lng: selectedLocation.lng,
                    color: '#FF6B35',
                  },
                ]
              : []
          }
          onMapClick={handleMapClick}
          className="h-64"
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <MapPin className="h-8 w-8 text-primary animate-bounce" />
        </div>
      </div>

      {selectedLocation && (
        <div className="flex items-start gap-2 p-3 bg-muted rounded-lg">
          <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <p className="text-sm">{selectedLocation.address}</p>
        </div>
      )}
    </div>
  );
};

export default LocationPicker;
