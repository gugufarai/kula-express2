import React from 'react';
import DriverLayout from '@/components/layout/DriverLayout';
import MapView from '@/components/maps/MapView';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useMyDriver, useAvailableDeliveries } from '@/hooks/useDeliveries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Navigation, Package, MapPin, RefreshCw } from 'lucide-react';
import LocationPermissionBanner from '@/components/maps/LocationPermissionBanner';

const DriverMap: React.FC = () => {
  const { latitude, longitude, loading: locationLoading, permissionStatus, requestPermission, refresh } = useGeolocation(true);
  const { data: driver } = useMyDriver();
  const { data: availableOrders } = useAvailableDeliveries();

  const markers = React.useMemo(() => {
    const markersList: Array<{
      id: string;
      lat: number;
      lng: number;
      color: string;
      popup: string;
    }> = [];

    // Driver location
    if (latitude && longitude) {
      markersList.push({
        id: 'driver-location',
        lat: latitude,
        lng: longitude,
        color: '#3B82F6',
        popup: `
          <div class="p-2">
            <strong class="text-sm">📍 Sua localização</strong>
            <p class="text-xs mt-1 text-gray-600">Posição atual</p>
          </div>
        `,
      });
    }

    // Available deliveries
    availableOrders?.forEach((order, index) => {
      if (order.stores?.latitude && order.stores?.longitude) {
        markersList.push({
          id: `store-${order.id}`,
          lat: order.stores.latitude,
          lng: order.stores.longitude,
          color: '#FF6B00',
          popup: `
            <div class="p-2">
              <strong class="text-sm">🏪 ${order.stores.name}</strong>
              <p class="text-xs mt-1">Pedido #${order.id.slice(0, 8)}</p>
              <p class="text-xs text-green-600 font-medium">Kz ${order.total.toLocaleString()}</p>
            </div>
          `,
        });
      }

      if (order.delivery_latitude && order.delivery_longitude) {
        markersList.push({
          id: `delivery-${order.id}`,
          lat: order.delivery_latitude,
          lng: order.delivery_longitude,
          color: '#10B981',
          popup: `
            <div class="p-2">
              <strong class="text-sm">🏠 Entrega</strong>
              <p class="text-xs mt-1">${order.delivery_address}</p>
            </div>
          `,
        });
      }
    });

    return markersList;
  }, [latitude, longitude, availableOrders]);

  const center: [number, number] = latitude && longitude 
    ? [longitude, latitude] 
    : [13.2343, -8.8383]; // Luanda default

  return (
    <DriverLayout>
      <div className="p-4 max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Navigation className="h-6 w-6 text-primary" />
            Mapa de Entregas
          </h1>
          <Button variant="outline" size="sm" onClick={refresh} disabled={locationLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${locationLoading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>

        {permissionStatus !== 'granted' && (
          <LocationPermissionBanner onRequestPermission={requestPermission} />
        )}

        {/* Status Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <Badge variant={driver?.is_available ? 'default' : 'secondary'}>
                  {driver?.is_available ? 'Online' : 'Offline'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Disponíveis</p>
                <p className="font-bold">{availableOrders?.length || 0} pedidos</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Navigation className="h-4 w-4" />
              Mapa em tempo real
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <MapView
              center={center}
              zoom={14}
              markers={markers}
              className="h-[400px] md:h-[500px]"
              interactive={true}
            />
          </CardContent>
        </Card>

        {/* Legend */}
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-3">Legenda</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-500" />
                <span className="text-muted-foreground">Sua localização</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-orange-500" />
                <span className="text-muted-foreground">Loja (retirada)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-green-500" />
                <span className="text-muted-foreground">Entrega</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DriverLayout>
  );
};

export default DriverMap;
