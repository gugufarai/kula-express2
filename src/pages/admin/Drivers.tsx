import React, { useState } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { useAllDrivers, useApproveDriver, useRejectDriver } from '@/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  CheckCircle, 
  XCircle, 
  Clock, 
  Truck,
  Star,
  Phone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const vehicleTypeLabels: Record<string, string> = {
  motorcycle: 'Moto',
  car: 'Carro',
  bicycle: 'Bicicleta',
  walking: 'A pé',
};

const AdminDrivers: React.FC = () => {
  const { data: drivers, isLoading } = useAllDrivers();
  const approveDriver = useApproveDriver();
  const rejectDriver = useRejectDriver();
  const { toast } = useToast();
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified'>('all');

  const filteredDrivers = drivers?.filter((driver) => {
    if (filter === 'pending') return !driver.is_verified;
    if (filter === 'verified') return driver.is_verified;
    return true;
  });

  const handleApprove = async (driverId: string) => {
    try {
      await approveDriver.mutateAsync(driverId);
      toast({
        title: 'Motorista aprovado',
        description: 'O motorista foi aprovado com sucesso.',
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível aprovar o motorista.',
        variant: 'destructive',
      });
    }
  };

  const handleReject = async (driverId: string) => {
    try {
      await rejectDriver.mutateAsync(driverId);
      toast({
        title: 'Motorista rejeitado',
        description: 'O motorista foi rejeitado.',
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível rejeitar o motorista.',
        variant: 'destructive',
      });
    }
  };

  const pendingCount = drivers?.filter((d) => !d.is_verified).length || 0;
  const verifiedCount = drivers?.filter((d) => d.is_verified).length || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Motoristas</h1>
          <p className="text-muted-foreground">Gerencie os motoristas da plataforma</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{drivers?.length || 0}</div>
            </CardContent>
          </Card>
          <Card className={pendingCount > 0 ? 'border-orange-500/50' : ''}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-orange-500" />
                Pendentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{pendingCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Verificados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{verifiedCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList>
            <TabsTrigger value="all">Todos ({drivers?.length || 0})</TabsTrigger>
            <TabsTrigger value="pending">Pendentes ({pendingCount})</TabsTrigger>
            <TabsTrigger value="verified">Verificados ({verifiedCount})</TabsTrigger>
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
                ) : filteredDrivers?.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Truck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum motorista encontrado</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Motorista</TableHead>
                        <TableHead>Veículo</TableHead>
                        <TableHead>Placa</TableHead>
                        <TableHead>Entregas</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDrivers?.map((driver) => (
                        <TableRow key={driver.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-foreground">
                                {driver.profile?.full_name || 'Sem nome'}
                              </p>
                              {driver.profile?.phone && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {driver.profile.phone}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {vehicleTypeLabels[driver.vehicle_type] || driver.vehicle_type}
                          </TableCell>
                          <TableCell>{driver.vehicle_plate || '-'}</TableCell>
                          <TableCell>{driver.total_deliveries || 0}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              {driver.rating?.toFixed(1) || '5.0'}
                            </div>
                          </TableCell>
                          <TableCell>
                            {driver.is_verified ? (
                              <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Verificado
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-orange-500 border-orange-500/50">
                                <Clock className="h-3 w-3 mr-1" />
                                Pendente
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {!driver.is_verified ? (
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleApprove(driver.id)}
                                  disabled={approveDriver.isPending}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Aprovar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleReject(driver.id)}
                                  disabled={rejectDriver.isPending}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Rejeitar
                                </Button>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReject(driver.id)}
                                disabled={rejectDriver.isPending}
                              >
                                Desativar
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminDrivers;
