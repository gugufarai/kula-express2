import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, Bike } from 'lucide-react';

const DriverRegister = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    vehicle_type: 'motorcycle' as 'motorcycle' | 'car' | 'bicycle',
    vehicle_plate: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('drivers').insert({
        user_id: user.id,
        vehicle_type: form.vehicle_type,
        vehicle_plate: form.vehicle_plate || null,
        is_available: false,
        is_verified: false,
      });

      if (error) throw error;

      // Add driver role
      await supabase.from('user_roles').insert({ user_id: user.id, role: 'driver' });

      toast.success('Registro realizado! Aguarde a verificação.');
      navigate('/driver/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao registrar');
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
      <main className="max-w-md mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Bike className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Seja um Entregador</h1>
          <p className="text-muted-foreground">Ganhe dinheiro fazendo entregas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-xl p-6 space-y-4">
            <div>
              <Label>Tipo de Veículo</Label>
              <Select value={form.vehicle_type} onValueChange={(value: any) => setForm({ ...form, vehicle_type: value })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="motorcycle">🏍️ Moto</SelectItem>
                  <SelectItem value="car">🚗 Carro</SelectItem>
                  <SelectItem value="bicycle">🚲 Bicicleta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="plate">Placa do Veículo (opcional)</Label>
              <Input id="plate" value={form.vehicle_plate} onChange={(e) => setForm({ ...form, vehicle_plate: e.target.value })} placeholder="ABC-1234" />
            </div>
          </div>

          <div className="bg-muted/50 rounded-xl p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-2">📋 Próximos passos:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Seu cadastro será verificado</li>
              <li>Após aprovação, você poderá aceitar entregas</li>
              <li>Receba pagamentos diretamente</li>
            </ul>
          </div>

          <Button type="submit" className="w-full h-12" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Cadastrar como Entregador'}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default DriverRegister;
