import React from 'react';
import Header from '@/components/layout/Header';
import OrderCard from '@/components/orders/OrderCard';
import { useCustomerOrders } from '@/hooks/useOrders';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { Skeleton } from '@/components/ui/skeleton';
import { Package } from 'lucide-react';

const OrdersPage = () => {
  const { data: orders, isLoading } = useCustomerOrders();
  
  // Enable real-time sync across all panels
  useRealtimeOrders();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Meus Pedidos</h1>
        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
        ) : orders && orders.length > 0 ? (
          <div className="space-y-4">{orders.map((order) => <OrderCard key={order.id} order={order} />)}</div>
        ) : (
          <div className="text-center py-16">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Nenhum pedido ainda</h2>
            <p className="text-muted-foreground">Seus pedidos aparecerão aqui</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default OrdersPage;
