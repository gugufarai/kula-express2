import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DriverLayout from '@/components/layout/DriverLayout';
import DeliveryMap from '@/components/maps/DeliveryMap';
import { useActiveDelivery, useUpdateDeliveryStatus, useUpdateDriverLocation } from '@/hooks/useDeliveries';
import { useUpdateOrderStatus } from '@/hooks/useOrders';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { useGeolocation } from '@/hooks/useGeolocation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Phone, MapPin, Navigation, Package, CheckCircle, Radio, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const LOCATION_UPDATE_INTERVAL = 5000; // Update every 5 seconds

const ActiveDelivery = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: delivery, isLoading } = useActiveDelivery();
  const updateDeliveryStatus = useUpdateDeliveryStatus();
  const updateOrderStatus = useUpdateOrderStatus();
  const updateDriverLocation = useUpdateDriverLocation();
  const { latitude, longitude, error: geoError } = useGeolocation(true);
  
  // Enable real-time sync across all panels
  useRealtimeOrders();

  // Send location immediately on mount
  useEffect(() => {
    if (latitude && longitude && delivery) {
      console.log('📍 Initial location send:', { lat: latitude, lng: longitude });
      updateDriverLocation.mutate({ 
        lat: latitude, 
        lng: longitude, 
        deliveryId: delivery.id 
      });
    }
  }, [delivery?.id]); // Only on delivery change

  // Continuous location update with interval
  useEffect(() => {
    if (!delivery) return;
    
    const interval = setInterval(() => {
      if (latitude && longitude) {
        console.log('📍 Interval update:', { lat: latitude, lng: longitude });
        updateDriverLocation.mutate({ 
          lat: latitude, 
          lng: longitude, 
          deliveryId: delivery.id 
        });
      }
    }, LOCATION_UPDATE_INTERVAL);

    return () => clearInterval(interval);
  }, [latitude, longitude, delivery?.id]);

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!delivery) return;

    try {
      await updateDeliveryStatus.mutateAsync({ id: delivery.id, status: newStatus });

      if (newStatus === 'picked_up') {
        await updateOrderStatus.mutateAsync({ id: (delivery as any).orders.id, status: 'delivering' });
        toast.success('Pedido retirado!');
      } else if (newStatus === 'delivered') {
        await updateOrderStatus.mutateAsync({ id: (delivery as any).orders.id, status: 'delivered' });
        toast.success('Entrega concluída!');
        navigate('/driver/dashboard');
      }
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  if (isLoading) {
    return (
      <DriverLayout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <Skeleton className="h-64 mb-4" />
          <Skeleton className="h-48" />
        </div>
      </DriverLayout>
    );
  }

  if (!delivery) {
    return (
      <DriverLayout>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-xl font-bold mb-2">Nenhuma entrega ativa</h1>
          <Button onClick={() => navigate('/driver/dashboard')}>Voltar ao Dashboard</Button>
        </div>
      </DriverLayout>
    );
  }

  const order = (delivery as any).orders;
  const store = order?.stores;
  const customer = order?.profiles;

  const storeLocation = store?.latitude && store?.longitude ? { lat: store.latitude, lng: store.longitude } : undefined;
  const customerLocation = order?.delivery_latitude && order?.delivery_longitude ? { lat: order.delivery_latitude, lng: order.delivery_longitude } : undefined;
  const driverLocation = latitude && longitude ? { lat: latitude, lng: longitude } : undefined;

  const openNavigation = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  return (
    <DriverLayout>
      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Real-time status indicator */}
        <div className="flex items-center justify-end mb-2">
          {geoError ? (
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
              <AlertTriangle className="w-3 h-3 mr-1" />
              GPS indisponível
            </Badge>
          ) : latitude && longitude ? (
            <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
              <Radio className="w-3 h-3 mr-1 animate-pulse" />
              Localização ao vivo
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-muted text-muted-foreground">
              Obtendo localização...
            </Badge>
          )}
        </div>
        
        {/* Map with conditional routes */}
        <DeliveryMap 
          storeLocation={storeLocation} 
          customerLocation={customerLocation} 
          driverLocation={driverLocation} 
          storeName={store?.name} 
          deliveryStatus={delivery.status as 'assigned' | 'picked_up' | 'delivering' | 'delivered'}
          className="h-72 mb-4" 
        />

        {/* Status */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Badge variant={delivery.status === 'assigned' ? 'default' : 'outline'}>A caminho da loja</Badge>
          <span>→</span>
          <Badge variant={delivery.status === 'picked_up' ? 'default' : 'outline'}>Retirado</Badge>
          <span>→</span>
          <Badge variant={delivery.status === 'delivered' ? 'default' : 'outline'}>Entregue</Badge>
        </div>

        {/* Store Info */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">📍 Retirar em</h3>
              {storeLocation && (
                <Button variant="outline" size="sm" onClick={() => openNavigation(storeLocation.lat, storeLocation.lng)}>
                  <Navigation className="h-4 w-4 mr-1" />Navegar
                </Button>
              )}
            </div>
            <p className="font-medium">{store?.name}</p>
            <p className="text-sm text-muted-foreground">{store?.address}</p>
            {store?.phone && (
              <Button variant="ghost" size="sm" className="mt-2" asChild>
                <a href={`tel:${store.phone}`}><Phone className="h-4 w-4 mr-2" />Ligar para loja</a>
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Customer Info */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">🏠 Entregar em</h3>
              {customerLocation && (
                <Button variant="outline" size="sm" onClick={() => openNavigation(customerLocation.lat, customerLocation.lng)}>
                  <Navigation className="h-4 w-4 mr-1" />Navegar
                </Button>
              )}
            </div>
            <p className="font-medium">{customer?.full_name || 'Cliente'}</p>
            <p className="text-sm text-muted-foreground">{order?.delivery_address}</p>
            {customer?.phone && (
              <Button variant="ghost" size="sm" className="mt-2" asChild>
                <a href={`tel:${customer.phone}`}><Phone className="h-4 w-4 mr-2" />Ligar para cliente</a>
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Order Info */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total do Pedido</span>
              <span className="font-bold text-lg">{formatCurrency(order?.total || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Taxa de Entrega</span>
              <span className="font-semibold text-primary">{formatCurrency(order?.delivery_fee || 0)}</span>
            </div>
            {order?.notes && (
              <p className="text-sm text-muted-foreground mt-2 p-2 bg-muted rounded">📝 {order.notes}</p>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        {delivery.status === 'assigned' && (
          <Button className="w-full h-14 text-lg" onClick={() => handleStatusUpdate('picked_up')} disabled={updateDeliveryStatus.isPending}>
            <Package className="h-5 w-5 mr-2" />Confirmar Retirada
          </Button>
        )}

        {delivery.status === 'picked_up' && (
          <Button className="w-full h-14 text-lg" onClick={() => handleStatusUpdate('delivered')} disabled={updateDeliveryStatus.isPending}>
            <CheckCircle className="h-5 w-5 mr-2" />Confirmar Entrega
          </Button>
        )}
      </div>
    </DriverLayout>
  );
};

export default ActiveDelivery;
