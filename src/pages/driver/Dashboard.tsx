import React from 'react';
import { Link } from 'react-router-dom';
import DriverLayout from '@/components/layout/DriverLayout';
import StatsCard from '@/components/dashboard/StatsCard';
import { useMyDriver, useAvailableDeliveries, useActiveDelivery, useUpdateDriverAvailability, useAcceptDelivery } from '@/hooks/useDeliveries';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Bike, Package, DollarSign, Star, MapPin, Clock, Radio } from 'lucide-react';
import { toast } from 'sonner';

const DriverDashboard = () => {
  const { data: driver, isLoading: driverLoading } = useMyDriver();
  const { data: availableDeliveries } = useAvailableDeliveries();
  const { data: activeDelivery } = useActiveDelivery();
  const updateAvailability = useUpdateDriverAvailability();
  const acceptDelivery = useAcceptDelivery();
  
  // Enable real-time sync across all panels
  useRealtimeOrders();

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

  const handleToggleAvailability = async () => {
    if (!driver) return;
    try {
      await updateAvailability.mutateAsync(!driver.is_available);
      toast.success(driver.is_available ? 'Você está offline' : 'Você está online!');
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const handleAcceptDelivery = async (orderId: string) => {
    try {
      await acceptDelivery.mutateAsync(orderId);
      toast.success('Entrega aceita!');
    } catch (error) {
      toast.error('Erro ao aceitar entrega');
    }
  };

  if (driverLoading) {
    return (
      <DriverLayout>
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-32" />
          <div className="grid grid-cols-3 gap-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
        </div>
      </DriverLayout>
    );
  }

  if (!driver) {
    return (
      <DriverLayout>
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <Bike className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Torne-se um Entregador</h1>
          <p className="text-muted-foreground mb-6">Cadastre-se e comece a ganhar dinheiro</p>
          <Button asChild><Link to="/driver/register">Cadastrar Agora</Link></Button>
        </div>
      </DriverLayout>
    );
  }

  return (
    <DriverLayout>
      <div className="max-w-4xl mx-auto px-4 py-4">
        {/* Driver Header */}
        <div className="bg-card rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Bike className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Olá, Entregador!</h1>
                <div className="flex items-center gap-2">
                  <Badge variant={driver.is_verified ? 'default' : 'secondary'}>
                    {driver.is_verified ? 'Verificado' : 'Pendente'}
                  </Badge>
                  <Badge variant={driver.is_available ? 'default' : 'outline'}>
                    {driver.is_available ? 'Online' : 'Offline'}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{driver.is_available ? 'Online' : 'Offline'}</span>
              <Switch checked={driver.is_available} onCheckedChange={handleToggleAvailability} disabled={!driver.is_verified || updateAvailability.isPending} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatsCard title="Entregas" value={driver.total_deliveries || 0} icon={Package} />
          <StatsCard title="Rating" value={driver.rating?.toFixed(1) || '5.0'} icon={Star} />
          <StatsCard title="Veículo" value={driver.vehicle_type === 'motorcycle' ? 'Moto' : driver.vehicle_type === 'car' ? 'Carro' : 'Bicicleta'} icon={Bike} />
        </div>

        {/* Active Delivery */}
        {activeDelivery && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">Entrega Ativa</h2>
            <Card className="border-primary">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Badge>Em andamento</Badge>
                  <span className="font-semibold">{formatCurrency((activeDelivery as any).orders?.total || 0)}</span>
                </div>
                <Button asChild className="w-full">
                  <Link to={`/driver/delivery/${activeDelivery.id}`}>Ver Detalhes</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Available Deliveries */}
        {!activeDelivery && driver.is_available && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Entregas Disponíveis</h2>
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                <Radio className="w-3 h-3 mr-1 animate-pulse" />
                Tempo real
              </Badge>
            </div>
            {availableDeliveries && availableDeliveries.length > 0 ? (
              <div className="space-y-4">
                {availableDeliveries.map((order: any) => (
                  <Card key={order.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold">{order.stores?.name}</p>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate max-w-[200px]">{order.delivery_address}</span>
                          </div>
                        </div>
                        <p className="font-bold text-primary">{formatCurrency(order.delivery_fee)}</p>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> ~15 min</span>
                        <span>{formatCurrency(order.total)}</span>
                      </div>
                      <Button className="w-full" onClick={() => handleAcceptDelivery(order.id)} disabled={acceptDelivery.isPending}>
                        Aceitar Entrega
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Nenhuma entrega disponível no momento</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {!driver.is_verified && (
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-4 text-center">
              <p className="text-yellow-800">⏳ Seu cadastro está em análise. Aguarde a verificação para aceitar entregas.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DriverLayout>
  );
};

export default DriverDashboard;
