import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import AutomaticLocationDisplay from '@/components/checkout/AutomaticLocationDisplay';
import PaymentSelector from '@/components/checkout/PaymentSelector';
import CartSummary from '@/components/cart/CartSummary';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateOrder } from '@/hooks/useOrders';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type PaymentMethod = Database['public']['Enums']['payment_method'];

interface DetectedLocation {
  latitude: number;
  longitude: number;
  address: string;
}

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, storeId, subtotal, clearCart } = useCart();
  const createOrder = useCreateOrder();
  const [detectedLocation, setDetectedLocation] = useState<DetectedLocation | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [notes, setNotes] = useState('');
  const deliveryFee = 500;

  const handleLocationDetected = useCallback((location: DetectedLocation) => {
    setDetectedLocation(location);
  }, []);

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleSubmit = async () => {
    if (!detectedLocation) {
      toast.error('Aguarde a detecção da localização');
      return;
    }
    if (!storeId) return;

    try {
      const order = await createOrder.mutateAsync({
        order: {
          customer_id: user.id,
          store_id: storeId,
          status: 'pending',
          subtotal,
          delivery_fee: deliveryFee,
          total: subtotal + deliveryFee,
          delivery_address: detectedLocation.address,
          delivery_latitude: detectedLocation.latitude,
          delivery_longitude: detectedLocation.longitude,
          payment_method: paymentMethod,
          payment_status: 'pending',
          notes: notes || null,
        },
        items: items.map((item) => ({
          product_id: item.productId,
          product_name: item.name,
          product_price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity,
          notes: null,
        })),
      });

      clearCart();
      toast.success('Pedido realizado com sucesso!');
      navigate(`/order/${order.id}`);
    } catch (error) {
      toast.error('Erro ao criar pedido');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-xl p-6">
              <h2 className="font-semibold mb-4">Endereço de entrega</h2>
              <AutomaticLocationDisplay onLocationDetected={handleLocationDetected} />
            </div>
            <div className="bg-card rounded-xl p-6">
              <h2 className="font-semibold mb-4">Forma de pagamento</h2>
              <PaymentSelector selectedMethod={paymentMethod} onSelect={setPaymentMethod} />
            </div>
            <div className="bg-card rounded-xl p-6">
              <h2 className="font-semibold mb-4">Observações</h2>
              <Textarea placeholder="Ex: Sem cebola, apartamento 5B..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <div className="space-y-4">
            <CartSummary deliveryFee={deliveryFee} />
            <Button onClick={handleSubmit} disabled={createOrder.isPending || !detectedLocation} className="w-full h-12">
              {createOrder.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Confirmar pedido'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CheckoutPage;
