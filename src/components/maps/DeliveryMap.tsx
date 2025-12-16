import React, { useEffect, useState } from 'react';
import MapView from './MapView';
import { getRoute } from '@/lib/mapbox';

interface DeliveryMapProps {
  storeLocation?: { lat: number; lng: number };
  customerLocation?: { lat: number; lng: number };
  driverLocation?: { lat: number; lng: number };
  storeName?: string;
  className?: string;
}

const DeliveryMap: React.FC<DeliveryMapProps> = ({
  storeLocation,
  customerLocation,
  driverLocation,
  storeName,
  className,
}) => {
  const [route, setRoute] = useState<GeoJSON.LineString | undefined>();

  useEffect(() => {
    const fetchRoute = async () => {
      if (driverLocation && customerLocation) {
        const routeData = await getRoute(driverLocation, customerLocation);
        if (routeData) {
          setRoute(routeData.route);
        }
      } else if (storeLocation && customerLocation) {
        const routeData = await getRoute(storeLocation, customerLocation);
        if (routeData) {
          setRoute(routeData.route);
        }
      }
    };

    fetchRoute();
  }, [storeLocation, customerLocation, driverLocation]);

  const markers = [];

  if (storeLocation) {
    markers.push({
      id: 'store',
      lat: storeLocation.lat,
      lng: storeLocation.lng,
      color: '#FF6B35',
      popup: `<strong>${storeName || 'Loja'}</strong>`,
    });
  }

  if (customerLocation) {
    markers.push({
      id: 'customer',
      lat: customerLocation.lat,
      lng: customerLocation.lng,
      color: '#10B981',
      popup: '<strong>Destino</strong>',
    });
  }

  if (driverLocation) {
    markers.push({
      id: 'driver',
      lat: driverLocation.lat,
      lng: driverLocation.lng,
      color: '#3B82F6',
      popup: '<strong>Entregador</strong>',
    });
  }

  // Calculate center based on available locations
  const center: [number, number] | undefined = driverLocation
    ? [driverLocation.lng, driverLocation.lat]
    : storeLocation
    ? [storeLocation.lng, storeLocation.lat]
    : customerLocation
    ? [customerLocation.lng, customerLocation.lat]
    : undefined;

  return (
    <MapView
      center={center}
      zoom={14}
      markers={markers}
      route={route}
      className={className}
      interactive={true}
    />
  );
};

export default DeliveryMap;
