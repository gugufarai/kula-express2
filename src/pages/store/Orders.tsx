import React, { useState } from 'react';
import StoreLayout from '@/components/layout/StoreLayout';
import OrderStatus from '@/components/orders/OrderStatus';
import { useStoreOrders, useUpdateOrderStatus } from '@/hooks/useOrders';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Phone, MapPin, ChevronDown, ChevronUp, Radio } from 'lucide-react';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type OrderStatusType = Database['public']['Enums']['order_status'];

const statusFlow: Record<string, OrderStatusType> = {
  pending: 'accepted',
  accepted: 'preparing',
  preparing: 'ready',
};

const StoreOrders = () => {
  const { data: orders, isLoading } = useStoreOrders();
  const updateStatus = useUpdateOrderStatus();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  
  // Enable real-time sync across all panels
  useRealtimeOrders();

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

  const handleStatusUpdate = async (orderId: string, currentStatus: string) => {
    const nextStatus = statusFlow[currentStatus];
    if (!nextStatus) return;

    try {
      await updateStatus.mutateAsync({ id: orderId, status: nextStatus });
      toast.success('Status atualizado!');
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const pendingOrders = orders?.filter((o) => ['pending', 'accepted', 'preparing'].includes(o.status)) || [];
  const readyOrders = orders?.filter((o) => o.status === 'ready') || [];
  const completedOrders = orders?.filter((o) => ['delivering', 'delivered', 'cancelled'].includes(o.status)) || [];

  const OrderItem = ({ order }: { order: typeof orders extends (infer U)[] | undefined ? U : never }) => {
    const isExpanded = expandedOrder === order.id;

    return (
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-semibold">#{order.id.slice(0, 8)}</p>
              <p className="text-sm text-muted-foreground">{format(new Date(order.created_at), "dd/MM HH:mm", { locale: ptBR })}</p>
            </div>
            <OrderStatus status={order.status} />
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-medium">{order.profiles?.full_name || 'Cliente'}</span>
            {order.profiles?.phone && (
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                <a href={`tel:${order.profiles.phone}`}><Phone className="h-4 w-4" /></a>
              </Button>
            )}
          </div>

          <Button variant="ghost" size="sm" className="w-full mb-2" onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
            {order.order_items.length} itens • {formatCurrency(order.total)}
            {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
          </Button>

          {isExpanded && (
            <div className="space-y-2 py-3 border-t">
              {order.order_items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.product_name}</span>
                  <span>{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
              {order.notes && <p className="text-sm text-muted-foreground mt-2">📝 {order.notes}</p>}
              <div className="flex items-start gap-2 text-sm text-muted-foreground mt-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{order.delivery_address}</span>
              </div>
            </div>
          )}

          {statusFlow[order.status] && (
            <Button className="w-full mt-2" onClick={() => handleStatusUpdate(order.id, order.status)} disabled={updateStatus.isPending}>
              {order.status === 'pending' && 'Aceitar Pedido'}
              {order.status === 'accepted' && 'Iniciar Preparo'}
              {order.status === 'preparing' && 'Marcar como Pronto'}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <StoreLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Gerenciar Pedidos</h1>
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
            <Radio className="w-3 h-3 mr-1 animate-pulse" />
            Tempo real
          </Badge>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
        ) : (
          <Tabs defaultValue="pending">
            <TabsList className="w-full mb-6">
              <TabsTrigger value="pending" className="flex-1">Ativos ({pendingOrders.length})</TabsTrigger>
              <TabsTrigger value="ready" className="flex-1">Prontos ({readyOrders.length})</TabsTrigger>
              <TabsTrigger value="completed" className="flex-1">Histórico</TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4">
              {pendingOrders.length > 0 ? pendingOrders.map((order) => <OrderItem key={order.id} order={order} />) : <p className="text-center text-muted-foreground py-8">Nenhum pedido ativo</p>}
            </TabsContent>

            <TabsContent value="ready" className="space-y-4">
              {readyOrders.length > 0 ? readyOrders.map((order) => <OrderItem key={order.id} order={order} />) : <p className="text-center text-muted-foreground py-8">Nenhum pedido pronto</p>}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              {completedOrders.length > 0 ? completedOrders.slice(0, 20).map((order) => <OrderItem key={order.id} order={order} />) : <p className="text-center text-muted-foreground py-8">Nenhum pedido no histórico</p>}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </StoreLayout>
  );
};

export default StoreOrders;
