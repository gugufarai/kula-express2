import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StoreLayout from '@/components/layout/StoreLayout';
import LocationPicker from '@/components/maps/LocationPicker';
import ImageUpload from '@/components/ui/image-upload';
import { useMyStore } from '@/hooks/useStores';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

const StoreSettings = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: store, isLoading } = useMyStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>(null);

  React.useEffect(() => {
    if (store && !form) {
      setForm({
        name: store.name,
        description: store.description || '',
        phone: store.phone || '',
        delivery_fee: store.delivery_fee?.toString() || '500',
        min_order: store.min_order?.toString() || '1000',
        avg_delivery_time: store.avg_delivery_time?.toString() || '30',
        address: store.address || '',
        latitude: store.latitude,
        longitude: store.longitude,
        is_open: store.is_open,
        is_active: store.is_active,
        logo_url: store.logo_url || '',
        cover_url: store.cover_url || '',
      });
    }
  }, [store, form]);

  if (isLoading) {
    return (
      <StoreLayout>
        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-64" />
        </div>
      </StoreLayout>
    );
  }

  if (!store) {
    navigate('/store/register');
    return null;
  }

  const handleLocationSelect = (location: { lat: number; lng: number; address: string }) => {
    setForm((prev: any) => ({ ...prev, address: location.address, latitude: location.lat, longitude: location.lng }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase.from('stores').update({
        name: form.name,
        description: form.description || null,
        phone: form.phone || null,
        delivery_fee: parseFloat(form.delivery_fee) || 500,
        min_order: parseFloat(form.min_order) || 1000,
        avg_delivery_time: parseInt(form.avg_delivery_time) || 30,
        address: form.address,
        latitude: form.latitude,
        longitude: form.longitude,
        is_open: form.is_open,
        is_active: form.is_active,
        logo_url: form.logo_url || null,
        cover_url: form.cover_url || null,
      }).eq('id', store.id);

      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ['my-store'] });
      toast.success('Configurações salvas!');
    } catch (error) {
      toast.error('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return null;

  return (
    <StoreLayout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Configurações da Loja</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images Section */}
          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Imagens</h2>
            <div>
              <Label>Capa da Loja</Label>
              <ImageUpload
                value={form.cover_url}
                onChange={(url) => setForm({ ...form, cover_url: url || '' })}
                bucket="store-images"
                folder="covers"
                aspectRatio="banner"
                placeholder="Carregar capa (1200x400)"
              />
            </div>
            <div>
              <Label>Logo da Loja</Label>
              <div className="max-w-[200px]">
                <ImageUpload
                  value={form.logo_url}
                  onChange={(url) => setForm({ ...form, logo_url: url || '' })}
                  bucket="store-images"
                  folder="logos"
                  aspectRatio="square"
                  placeholder="Carregar logo"
                />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Informações</h2>
            <div>
              <Label htmlFor="name">Nome da Loja</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Entrega</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="delivery_fee">Taxa (Kz)</Label>
                <Input id="delivery_fee" type="number" value={form.delivery_fee} onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="min_order">Mín (Kz)</Label>
                <Input id="min_order" type="number" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="avg_delivery_time">Tempo (min)</Label>
                <Input id="avg_delivery_time" type="number" value={form.avg_delivery_time} onChange={(e) => setForm({ ...form, avg_delivery_time: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Localização</h2>
            <LocationPicker onChange={handleLocationSelect} value={form.latitude && form.longitude ? { lat: form.latitude, lng: form.longitude, address: form.address } : undefined} />
          </div>

          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Status</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Loja Aberta</p>
                <p className="text-sm text-muted-foreground">Clientes podem fazer pedidos</p>
              </div>
              <Switch checked={form.is_open} onCheckedChange={(checked) => setForm({ ...form, is_open: checked })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Loja Ativa</p>
                <p className="text-sm text-muted-foreground">Loja visível na plataforma</p>
              </div>
              <Switch checked={form.is_active} onCheckedChange={(checked) => setForm({ ...form, is_active: checked })} />
            </div>
          </div>

          <Button type="submit" className="w-full h-12" disabled={saving}>
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Salvar Configurações'}
          </Button>
        </form>
      </div>
    </StoreLayout>
  );
};

export default StoreSettings;
