import React from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import StatsCard from '@/components/dashboard/StatsCard';
import OrderCard from '@/components/orders/OrderCard';
import { useMyStore } from '@/hooks/useStores';
import { useStoreOrders } from '@/hooks/useOrders';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, DollarSign, Clock, TrendingUp, Plus, Settings, Store } from 'lucide-react';

const StoreDashboard = () => {
  const { data: store, isLoading: storeLoading } = useMyStore();
  const { data: orders, isLoading: ordersLoading } = useStoreOrders();

  if (storeLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-32 w-full" />
          <div className="grid md:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}</div>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <Store className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Você ainda não tem uma loja</h1>
          <p className="text-muted-foreground mb-6">Crie sua loja e comece a vender</p>
          <Button asChild><Link to="/store/register"><Plus className="mr-2 h-4 w-4" />Criar Loja</Link></Button>
        </div>
      </div>
    );
  }

  const todayOrders = orders?.filter((o) => new Date(o.created_at).toDateString() === new Date().toDateString()) || [];
  const pendingOrders = orders?.filter((o) => ['pending', 'accepted', 'preparing'].includes(o.status)) || [];
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Store Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="w-16 h-16 rounded-xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center"><Store className="h-8 w-8 text-primary" /></div>
            )}
            <div>
              <h1 className="text-2xl font-bold">{store.name}</h1>
              <div className="flex items-center gap-2">
                <Badge variant={store.is_open ? 'default' : 'secondary'}>{store.is_open ? 'Aberta' : 'Fechada'}</Badge>
                {!store.is_active && <Badge variant="destructive">Inativa</Badge>}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild><Link to="/store/products"><Package className="mr-2 h-4 w-4" />Produtos</Link></Button>
            <Button variant="outline" asChild><Link to="/store/settings"><Settings className="mr-2 h-4 w-4" />Configurações</Link></Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatsCard title="Pedidos Hoje" value={todayOrders.length} icon={Package} />
          <StatsCard title="Receita Hoje" value={formatCurrency(todayRevenue)} icon={DollarSign} />
          <StatsCard title="Pendentes" value={pendingOrders.length} icon={Clock} />
          <StatsCard title="Rating" value={store.rating?.toFixed(1) || '5.0'} icon={TrendingUp} />
        </div>

        {/* Recent Orders */}
        <div className="bg-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Pedidos Recentes</h2>
            <Button variant="ghost" asChild><Link to="/store/orders">Ver todos</Link></Button>
          </div>
          {ordersLoading ? (
            <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
          ) : orders && orders.length > 0 ? (
            <div className="space-y-4">{orders.slice(0, 5).map((order) => <OrderCard key={order.id} order={order} />)}</div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Nenhum pedido ainda</p>
          )}
        </div>
      </main>
    </div>
  );
};

export default StoreDashboard;
