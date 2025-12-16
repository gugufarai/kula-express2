import React, { useEffect, useState } from 'react';
import MapView from './MapView';
import { getRoute, initializeMapbox } from '@/lib/mapbox';

interface DeliveryMapProps {
  storeLocation?: { lat: number; lng: number };
  customerLocation?: { lat: number; lng: number };
  driverLocation?: { lat: number; lng: number };
  storeName?: string;
  className?: string;
  /** 'assigned' = show driver→store, 'picked_up'/'delivering' = show driver→customer */
  deliveryStatus?: 'assigned' | 'picked_up' | 'delivering' | 'delivered';
}

const DeliveryMap: React.FC<DeliveryMapProps> = ({
  storeLocation,
  customerLocation,
  driverLocation,
  storeName,
  className,
  deliveryStatus = 'assigned',
}) => {
  const [routes, setRoutes] = useState<GeoJSON.LineString[]>([]);

  useEffect(() => {
    initializeMapbox();
    
    const fetchRoutes = async () => {
      const newRoutes: GeoJSON.LineString[] = [];

      // Validate driver location
      if (!driverLocation?.lat || !driverLocation?.lng) {
        console.log('No driver location available for routes');
        setRoutes([]);
        return;
      }

      // CONDITIONAL ROUTING based on delivery status
      if (deliveryStatus === 'assigned') {
        // Driver is going to STORE to pick up
        if (storeLocation?.lat && storeLocation?.lng) {
          console.log('Fetching route: Driver → Store', { from: driverLocation, to: storeLocation });
          const route = await getRoute(driverLocation, storeLocation);
          if (route) newRoutes.push(route.route);
        }
      } else if (deliveryStatus === 'picked_up' || deliveryStatus === 'delivering') {
        // Driver has picked up, going to CUSTOMER
        if (customerLocation?.lat && customerLocation?.lng) {
          console.log('Fetching route: Driver → Customer', { from: driverLocation, to: customerLocation });
          const route = await getRoute(driverLocation, customerLocation);
          if (route) newRoutes.push(route.route);
        }
      }

      console.log('Routes calculated:', newRoutes.length);
      setRoutes(newRoutes);
    };

    fetchRoutes();
  }, [
    driverLocation?.lat, 
    driverLocation?.lng, 
    storeLocation?.lat, 
    storeLocation?.lng, 
    customerLocation?.lat, 
    customerLocation?.lng,
    deliveryStatus
  ]);

  const markers = [];

  // Always show store marker
  if (storeLocation?.lat && storeLocation?.lng) {
    markers.push({
      id: 'store',
      lat: storeLocation.lat,
      lng: storeLocation.lng,
      color: '#FF6B35',
      popup: `<strong>${storeName || 'Loja'}</strong>`,
    });
  }

  // Show customer marker only when relevant (picked_up or delivering)
  if (customerLocation?.lat && customerLocation?.lng && 
      (deliveryStatus === 'picked_up' || deliveryStatus === 'delivering' || deliveryStatus === 'delivered')) {
    markers.push({
      id: 'customer',
      lat: customerLocation.lat,
      lng: customerLocation.lng,
      color: '#10B981',
      popup: '<strong>Destino</strong>',
    });
  }

  // Always show driver marker
  if (driverLocation?.lat && driverLocation?.lng) {
    markers.push({
      id: 'driver',
      lat: driverLocation.lat,
      lng: driverLocation.lng,
      color: '#3B82F6',
      popup: '<strong>Entregador</strong>',
    });
  }

  // Calculate center based on delivery status
  let center: [number, number] | undefined;
  if (driverLocation?.lat && driverLocation?.lng) {
    center = [driverLocation.lng, driverLocation.lat];
  } else if (deliveryStatus === 'assigned' && storeLocation?.lat && storeLocation?.lng) {
    center = [storeLocation.lng, storeLocation.lat];
  } else if (customerLocation?.lat && customerLocation?.lng) {
    center = [customerLocation.lng, customerLocation.lat];
  }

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
