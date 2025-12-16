import React, { useEffect, useState } from 'react';
import MapView from './MapView';
import { getRoute, initializeMapbox } from '@/lib/mapbox';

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
    // Initialize Mapbox token before fetching routes
    initializeMapbox();
    
    const fetchRoutes = async () => {
      // Validate we have at least some coordinates
      if (!storeLocation && !customerLocation && !driverLocation) {
        console.log('No locations available for route calculation');
        return;
      }

      const newRoutes: GeoJSON.LineString[] = [];

      // If driver exists, calculate route from driver
      if (driverLocation && driverLocation.lat && driverLocation.lng) {
        // Route 1: Driver → Store (if not yet picked up)
        if (storeLocation && storeLocation.lat && storeLocation.lng) {
          console.log('Fetching route: Driver → Store', { from: driverLocation, to: storeLocation });
          const driverToStore = await getRoute(driverLocation, storeLocation);
          if (driverToStore) {
            newRoutes.push(driverToStore.route);
          }
        }
        // Route 2: Store → Customer (or Driver → Customer if picked up)
        if (customerLocation && customerLocation.lat && customerLocation.lng) {
          if (storeLocation && storeLocation.lat && storeLocation.lng) {
            console.log('Fetching route: Store → Customer', { from: storeLocation, to: customerLocation });
            const storeToCustomer = await getRoute(storeLocation, customerLocation);
            if (storeToCustomer) {
              newRoutes.push(storeToCustomer.route);
            }
          } else {
            // Direct driver to customer (already picked up)
            console.log('Fetching route: Driver → Customer (direct)', { from: driverLocation, to: customerLocation });
            const driverToCustomer = await getRoute(driverLocation, customerLocation);
            if (driverToCustomer) {
              newRoutes.push(driverToCustomer.route);
            }
          }
        }
      } else if (storeLocation && storeLocation.lat && storeLocation.lng && 
                 customerLocation && customerLocation.lat && customerLocation.lng) {
        // No driver yet, just show store to customer route
        console.log('Fetching route: Store → Customer (no driver)', { from: storeLocation, to: customerLocation });
        const storeToCustomer = await getRoute(storeLocation, customerLocation);
        if (storeToCustomer) {
          newRoutes.push(storeToCustomer.route);
        }
      }

      console.log('Routes calculated:', newRoutes.length);
      setRoutes(newRoutes);
    };

    fetchRoutes();
  }, [storeLocation?.lat, storeLocation?.lng, customerLocation?.lat, customerLocation?.lng, driverLocation?.lat, driverLocation?.lng]);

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
