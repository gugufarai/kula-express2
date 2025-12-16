import React, { useMemo } from 'react';
import MapView from './MapView';
import { Store } from 'lucide-react';

interface StoreLocation {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  is_open: boolean;
  category?: { name: string; icon: string } | null;
}

interface StoresMapProps {
  stores: StoreLocation[];
  userLocation?: { lat: number; lng: number } | null;
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [13.2343, -8.8383]; // Luanda

const StoresMap: React.FC<StoresMapProps> = ({ stores, userLocation, className }) => {
  const markers = useMemo(() => {
    const storeMarkers = stores
      .filter((store) => store.latitude && store.longitude)
      .map((store) => ({
        id: store.id,
        lat: store.latitude!,
        lng: store.longitude!,
        color: store.is_open ? '#FF6B00' : '#9CA3AF',
        popup: `
          <div class="p-2">
            <strong class="text-sm">${store.category?.icon || '🏪'} ${store.name}</strong>
            <p class="text-xs mt-1 ${store.is_open ? 'text-green-600' : 'text-gray-500'}">
              ${store.is_open ? '🟢 Aberta' : '🔴 Fechada'}
            </p>
            <a href="/store/${store.id}" class="text-xs text-orange-500 hover:underline mt-2 block">
              Ver loja →
            </a>
          </div>
        `,
      }));

    if (userLocation) {
      storeMarkers.unshift({
        id: 'user-location',
        lat: userLocation.lat,
        lng: userLocation.lng,
        color: '#3B82F6',
        popup: '<div class="p-2"><strong class="text-sm">📍 Sua localização</strong></div>',
      });
    }

    return storeMarkers;
  }, [stores, userLocation]);

  const center = useMemo((): [number, number] => {
    if (userLocation) {
      return [userLocation.lng, userLocation.lat];
    }
    
    const storesWithLocation = stores.filter((s) => s.latitude && s.longitude);
    if (storesWithLocation.length > 0) {
      const avgLng = storesWithLocation.reduce((sum, s) => sum + s.longitude!, 0) / storesWithLocation.length;
      const avgLat = storesWithLocation.reduce((sum, s) => sum + s.latitude!, 0) / storesWithLocation.length;
      return [avgLng, avgLat];
    }
    
    return DEFAULT_CENTER;
  }, [stores, userLocation]);

  if (stores.length === 0 && !userLocation) {
    return (
      <div className={`w-full h-64 rounded-xl bg-muted flex flex-col items-center justify-center gap-2 ${className}`}>
        <Store className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Nenhuma loja para mostrar no mapa</p>
      </div>
    );
  }

  return (
    <MapView
      center={center}
      zoom={userLocation ? 14 : 12}
      markers={markers}
      className={className}
      interactive={true}
    />
  );
};

export default StoresMap;
