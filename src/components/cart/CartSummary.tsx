import React from 'react';
import { useCart } from '@/contexts/CartContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface CartSummaryProps {
  deliveryFee?: number;
}

const CartSummary: React.FC<CartSummaryProps> = ({ deliveryFee = 0 }) => {
  const { subtotal, itemCount, storeName } = useCart();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
    }).format(value);
  };

  const total = subtotal + deliveryFee;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Resumo do Pedido</CardTitle>
        {storeName && (
          <p className="text-sm text-muted-foreground">{storeName}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
          </span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Taxa de entrega</span>
          <span>{deliveryFee > 0 ? formatCurrency(deliveryFee) : 'Grátis'}</span>
        </div>
        <Separator />
        <div className="flex justify-between font-semibold text-lg">
          <span>Total</span>
          <span className="text-primary">{formatCurrency(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default CartSummary;
