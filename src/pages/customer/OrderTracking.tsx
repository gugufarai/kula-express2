import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import OrderTimeline from '@/components/orders/OrderTimeline';
import DeliveryMap from '@/components/maps/DeliveryMap';
import DeliveryRatingDialog from '@/components/orders/DeliveryRatingDialog';
import { useOrder } from '@/hooks/useOrders';
import { useDriverTracking } from '@/hooks/useDriverTracking';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Phone, Store, Truck } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

const OrderTrackingPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useOrder(id!);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [hasRated, setHasRated] = useState(false);
  
  // Enable real-time sync across all panels
  useRealtimeOrders();
  
  // Real-time driver tracking
  const { driverLocation, isTracking } = useDriverTracking(order?.driver_id);

  // Show rating dialog when order is delivered
  useEffect(() => {
    if (order?.status === 'delivered' && !hasRated) {
      // Small delay to let user see the delivered status first
      const timer = setTimeout(() => {
        setShowRatingDialog(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [order?.status, hasRated]);

  const handleRatingSubmit = (rating: number, comment: string) => {
    // TODO: Save rating to database
    console.log('Rating submitted:', { rating, comment, orderId: order?.id });
    setHasRated(true);
    setShowRatingDialog(false);
    toast.success('Obrigado pela sua avaliação!');
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Pedido não encontrado</h1>
          <Button asChild><Link to="/orders"><ArrowLeft className="mr-2 h-4 w-4" />Ver pedidos</Link></Button>
        </div>
      </div>
    );
  }

  const storeLocation = order.stores?.latitude && order.stores?.longitude ? { lat: order.stores.latitude, lng: order.stores.longitude } : undefined;
  const customerLocation = order.delivery_latitude && order.delivery_longitude ? { lat: order.delivery_latitude, lng: order.delivery_longitude } : undefined;
  
  // Use real-time driver location if available, otherwise null
  const currentDriverLocation = driverLocation || null;

  // Map order status to delivery status for conditional routing
  const getDeliveryStatus = (): 'assigned' | 'picked_up' | 'delivering' | 'delivered' => {
    if (order.status === 'delivered') return 'delivered';
    if (order.status === 'delivering') return 'picked_up'; // Driver picked up, going to customer
    return 'assigned'; // Driver going to store
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" asChild><Link to="/orders"><ArrowLeft className="h-5 w-5" /></Link></Button>
          <div>
            <h1 className="text-2xl font-bold">Pedido #{order.id.slice(0, 8)}</h1>
            <p className="text-muted-foreground">{format(new Date(order.created_at), "dd 'de' MMMM, HH:mm", { locale: ptBR })}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Status do Pedido</CardTitle></CardHeader>
              <CardContent><OrderTimeline currentStatus={order.status} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Loja</CardTitle></CardHeader>
              <CardContent className="flex items-center gap-4">
                {order.stores?.logo_url ? (
                  <img src={order.stores.logo_url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center"><Store className="h-6 w-6 text-primary" /></div>
                )}
                <div className="flex-1">
                  <p className="font-semibold">{order.stores?.name}</p>
                </div>
                {order.stores?.phone && (
                  <Button variant="outline" size="icon" asChild><a href={`tel:${order.stores.phone}`}><Phone className="h-4 w-4" /></a></Button>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            {/* Real-time tracking indicator */}
            {order.driver_id && (
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  {isTracking ? 'Rastreamento em tempo real ativo' : 'Conectando...'}
                </span>
                {isTracking && (
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse" />
                    Ao vivo
                  </Badge>
                )}
              </div>
            )}
            
            <DeliveryMap 
              storeLocation={storeLocation} 
              customerLocation={customerLocation} 
              driverLocation={currentDriverLocation || undefined}
              storeName={order.stores?.name}
              deliveryStatus={getDeliveryStatus()}
              className="h-64" 
            />
            <Card>
              <CardHeader><CardTitle>Resumo</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {order.order_items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.product_name}</span>
                    <span>{formatCurrency(item.subtotal)}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                  <div className="flex justify-between"><span>Entrega</span><span>{formatCurrency(order.delivery_fee)}</span></div>
                  <div className="flex justify-between font-bold text-lg"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Rating Dialog */}
      <DeliveryRatingDialog
        isOpen={showRatingDialog}
        onClose={() => {
          setShowRatingDialog(false);
          setHasRated(true);
        }}
        onSubmit={handleRatingSubmit}
        storeName={order.stores?.name}
      />
    </div>
  );
};

export default OrderTrackingPage;
