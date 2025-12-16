import React, { useState } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { useAllOrders } from '@/hooks/useAdmin';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  ShoppingBag, 
  Clock,
  CheckCircle,
  XCircle,
  Truck
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    minimumFractionDigits: 0,
  }).format(value);
};

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendente', color: 'bg-yellow-500/10 text-yellow-500' },
  accepted: { label: 'Aceito', color: 'bg-blue-500/10 text-blue-500' },
  preparing: { label: 'Preparando', color: 'bg-orange-500/10 text-orange-500' },
  ready: { label: 'Pronto', color: 'bg-purple-500/10 text-purple-500' },
  picked_up: { label: 'Retirado', color: 'bg-indigo-500/10 text-indigo-500' },
  delivering: { label: 'Em Entrega', color: 'bg-cyan-500/10 text-cyan-500' },
  delivered: { label: 'Entregue', color: 'bg-green-500/10 text-green-500' },
  cancelled: { label: 'Cancelado', color: 'bg-red-500/10 text-red-500' },
};

const paymentStatusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendente', color: 'text-yellow-500' },
  paid: { label: 'Pago', color: 'text-green-500' },
  on_delivery: { label: 'Na Entrega', color: 'text-blue-500' },
};

const AdminOrders: React.FC = () => {
  const { data: orders, isLoading } = useAllOrders();
  const [filter, setFilter] = useState<string>('all');

  const filteredOrders = orders?.filter((order) => {
    if (filter === 'all') return true;
    if (filter === 'active') return !['delivered', 'cancelled'].includes(order.status);
    return order.status === filter;
  });

  const activeCount = orders?.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length || 0;
  const deliveredCount = orders?.filter((o) => o.status === 'delivered').length || 0;
  const cancelledCount = orders?.filter((o) => o.status === 'cancelled').length || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pedidos</h1>
          <p className="text-muted-foreground">Visualize todos os pedidos da plataforma</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <ShoppingBag className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-xl font-bold text-foreground">{orders?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-500/10">
                  <Clock className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ativos</p>
                  <p className="text-xl font-bold text-orange-500">{activeCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Entregues</p>
                  <p className="text-xl font-bold text-green-500">{deliveredCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-500/10">
                  <XCircle className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cancelados</p>
                  <p className="text-xl font-bold text-red-500">{cancelledCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="active">Ativos ({activeCount})</TabsTrigger>
            <TabsTrigger value="pending">Pendentes</TabsTrigger>
            <TabsTrigger value="preparing">Preparando</TabsTrigger>
            <TabsTrigger value="delivering">Em Entrega</TabsTrigger>
            <TabsTrigger value="delivered">Entregues</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelados</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-4">
            <Card>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-4 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : filteredOrders?.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum pedido encontrado</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Loja</TableHead>
                          <TableHead>Motorista</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Pagamento</TableHead>
                          <TableHead>Data</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredOrders?.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-xs">
                              {order.id.substring(0, 8)}...
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">
                                  {order.customer?.full_name || 'Cliente'}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {order.customer?.phone || '-'}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>{order.store?.name || '-'}</TableCell>
                            <TableCell>
                              {order.driver?.profile?.full_name ? (
                                <div className="flex items-center gap-1">
                                  <Truck className="h-3 w-3 text-muted-foreground" />
                                  <span>{order.driver.profile.full_name}</span>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(order.total)}
                            </TableCell>
                            <TableCell>
                              <Badge className={statusLabels[order.status]?.color || ''}>
                                {statusLabels[order.status]?.label || order.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="text-sm capitalize">{order.payment_method}</p>
                                <p className={`text-xs ${paymentStatusLabels[order.payment_status]?.color || ''}`}>
                                  {paymentStatusLabels[order.payment_status]?.label || order.payment_status}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(order.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
