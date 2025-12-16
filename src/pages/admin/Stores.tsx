import React, { useState } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { useAllStores, useToggleStoreActive } from '@/hooks/useAdmin';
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
  Store, 
  Star, 
  Phone,
  MapPin,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    minimumFractionDigits: 0,
  }).format(value);
};

const AdminStores: React.FC = () => {
  const { data: stores, isLoading } = useAllStores();
  const toggleStore = useToggleStoreActive();
  const { toast } = useToast();
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredStores = stores?.filter((store) => {
    if (filter === 'active') return store.is_active;
    if (filter === 'inactive') return !store.is_active;
    return true;
  });

  const handleToggle = async (storeId: string, currentStatus: boolean) => {
    try {
      await toggleStore.mutateAsync({ storeId, isActive: !currentStatus });
      toast({
        title: currentStatus ? 'Loja desativada' : 'Loja ativada',
        description: `A loja foi ${currentStatus ? 'desativada' : 'ativada'} com sucesso.`,
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível alterar o status da loja.',
        variant: 'destructive',
      });
    }
  };

  const activeCount = stores?.filter((s) => s.is_active).length || 0;
  const inactiveCount = stores?.filter((s) => !s.is_active).length || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lojas</h1>
          <p className="text-muted-foreground">Gerencie as lojas da plataforma</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stores?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Ativas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{activeCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                Inativas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{inactiveCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList>
            <TabsTrigger value="all">Todas ({stores?.length || 0})</TabsTrigger>
            <TabsTrigger value="active">Ativas ({activeCount})</TabsTrigger>
            <TabsTrigger value="inactive">Inativas ({inactiveCount})</TabsTrigger>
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
                ) : filteredStores?.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Store className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma loja encontrada</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Loja</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Proprietário</TableHead>
                        <TableHead>Taxa Entrega</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStores?.map((store) => (
                        <TableRow key={store.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {store.logo_url ? (
                                <img
                                  src={store.logo_url}
                                  alt={store.name}
                                  className="h-10 w-10 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                                  <Store className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-foreground">{store.name}</p>
                                {store.address && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {store.address.substring(0, 30)}...
                                  </p>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{store.category?.name || '-'}</TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm">{store.owner?.full_name || 'Sem nome'}</p>
                              {store.owner?.phone && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {store.owner.phone}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{formatCurrency(store.delivery_fee || 0)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              {store.rating?.toFixed(1) || '0.0'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {store.is_active ? (
                                <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20 w-fit">
                                  Ativa
                                </Badge>
                              ) : (
                                <Badge variant="destructive" className="w-fit">
                                  Inativa
                                </Badge>
                              )}
                              {store.is_open ? (
                                <Badge variant="outline" className="text-green-500 border-green-500/50 w-fit">
                                  Aberta
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="w-fit">
                                  Fechada
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant={store.is_active ? 'destructive' : 'default'}
                              onClick={() => handleToggle(store.id, store.is_active)}
                              disabled={toggleStore.isPending}
                            >
                              {store.is_active ? 'Desativar' : 'Ativar'}
                            </Button>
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

export default AdminStores;
