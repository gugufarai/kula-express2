import React from 'react';
import Header from '@/components/layout/Header';
import OrderCard from '@/components/orders/OrderCard';
import { useDriverOrders } from '@/hooks/useOrders';
import { Skeleton } from '@/components/ui/skeleton';
import { Package } from 'lucide-react';

const DriverHistory = () => {
  const { data: orders, isLoading } = useDriverOrders();

  const completedOrders = orders?.filter((o) => o.status === 'delivered') || [];
  const totalEarnings = completedOrders.reduce((sum, o) => sum + o.delivery_fee, 0);

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Histórico de Entregas</h1>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total ganho</p>
            <p className="text-xl font-bold text-primary">{formatCurrency(totalEarnings)}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
        ) : completedOrders.length > 0 ? (
          <div className="space-y-4">
            {completedOrders.map((order) => (
              <OrderCard key={order.id} order={order} showActions={false} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Nenhuma entrega ainda</h2>
            <p className="text-muted-foreground">Suas entregas concluídas aparecerão aqui</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default DriverHistory;
