import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import CartItem from '@/components/cart/CartItem';
import CartSummary from '@/components/cart/CartSummary';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

const CartPage = () => {
  const { items, storeName, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Seu carrinho está vazio</h1>
          <p className="text-muted-foreground mb-6">Adicione itens de uma loja para começar</p>
          <Button asChild><Link to="/">Explorar lojas</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Carrinho</h1>
            {storeName && <p className="text-muted-foreground">{storeName}</p>}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-card rounded-xl p-4">
            {items.map((item) => <CartItem key={item.id} item={item} />)}
            <Button variant="ghost" className="text-destructive mt-4" onClick={clearCart}>
              Limpar carrinho
            </Button>
          </div>
          <div className="space-y-4">
            <CartSummary deliveryFee={500} />
            <Button asChild className="w-full h-12">
              <Link to="/checkout">Finalizar pedido</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CartPage;
