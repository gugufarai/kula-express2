import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import LocationPicker from '@/components/maps/LocationPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Store } from 'lucide-react';

const StoreRegister = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    phone: '',
    category_id: '',
    delivery_fee: '500',
    min_order: '1000',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*');
      return data || [];
    },
  });

  const handleLocationSelect = (location: { lat: number; lng: number; address: string }) => {
    setForm((prev) => ({
      ...prev,
      address: location.address,
      latitude: location.lat,
      longitude: location.lng,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.name || !form.address) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('stores').insert({
        owner_id: user.id,
        name: form.name,
        description: form.description || null,
        phone: form.phone || null,
        category_id: form.category_id || null,
        delivery_fee: parseFloat(form.delivery_fee) || 500,
        min_order: parseFloat(form.min_order) || 1000,
        address: form.address,
        latitude: form.latitude,
        longitude: form.longitude,
        is_active: true,
        is_open: true,
      });

      if (error) throw error;

      // Add store role
      await supabase.from('user_roles').insert({ user_id: user.id, role: 'store' });

      toast.success('Loja criada com sucesso!');
      navigate('/store/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar loja');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Store className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Criar sua Loja</h1>
          <p className="text-muted-foreground">Comece a vender no KULA EXPRESS</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Informações Básicas</h2>
            <div>
              <Label htmlFor="name">Nome da Loja *</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Restaurante do João" />
            </div>
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descreva sua loja..." />
            </div>
            <div>
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+244 9XX XXX XXX" />
            </div>
            <div>
              <Label>Categoria</Label>
              <Select value={form.category_id} onValueChange={(value) => setForm({ ...form, category_id: value })}>
                <SelectTrigger><SelectValue placeholder="Selecione uma categoria" /></SelectTrigger>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.icon} {cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Configurações de Entrega</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="delivery_fee">Taxa de Entrega (Kz)</Label>
                <Input id="delivery_fee" type="number" value={form.delivery_fee} onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="min_order">Pedido Mínimo (Kz)</Label>
                <Input id="min_order" type="number" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">Localização *</h2>
            <LocationPicker onChange={handleLocationSelect} value={form.latitude && form.longitude ? { lat: form.latitude, lng: form.longitude, address: form.address } : undefined} />
          </div>

          <Button type="submit" className="w-full h-12" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Criar Loja'}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default StoreRegister;
