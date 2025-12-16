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
  const [routes, setRoutes] = useState<GeoJSON.LineString[]>([]);

  useEffect(() => {
    const fetchRoutes = async () => {
      const newRoutes: GeoJSON.LineString[] = [];

      // If driver exists, calculate route from driver
      if (driverLocation) {
        // Route 1: Driver → Store (if not yet picked up)
        if (storeLocation) {
          const driverToStore = await getRoute(driverLocation, storeLocation);
          if (driverToStore) {
            newRoutes.push(driverToStore.route);
          }
        }
        // Route 2: Store → Customer (or Driver → Customer if picked up)
        if (customerLocation && storeLocation) {
          const storeToCustomer = await getRoute(storeLocation, customerLocation);
          if (storeToCustomer) {
            newRoutes.push(storeToCustomer.route);
          }
        } else if (customerLocation && !storeLocation) {
          // Direct driver to customer (already picked up)
          const driverToCustomer = await getRoute(driverLocation, customerLocation);
          if (driverToCustomer) {
            newRoutes.push(driverToCustomer.route);
          }
        }
      } else if (storeLocation && customerLocation) {
        // No driver yet, just show store to customer route
        const storeToCustomer = await getRoute(storeLocation, customerLocation);
        if (storeToCustomer) {
          newRoutes.push(storeToCustomer.route);
        }
      }

      setRoutes(newRoutes);
    };

    fetchRoutes();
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

  // Calculate center based on available locations (prioritize driver)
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
      routes={routes}
      className={className}
      interactive={true}
    />
  );
};

export default DeliveryMap;
