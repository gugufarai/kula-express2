import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '@/hooks/useStores';
import { useProducts } from '@/hooks/useProducts';
import Header from '@/components/layout/Header';
import StoreHeader from '@/components/store/StoreHeader';
import ProductList from '@/components/store/ProductList';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const StorePage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: store, isLoading: storeLoading } = useStore(id!);
  const { data: products, isLoading: productsLoading } = useProducts(id!);
  const { itemCount, subtotal, storeId } = useCart();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);
  };

  if (storeLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <Skeleton className="h-64 w-full" />
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Loja não encontrada</h1>
          <Button asChild><Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />
      <StoreHeader store={store} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {productsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : products && products.length > 0 ? (
          <ProductList products={products} storeId={store.id} storeName={store.name} />
        ) : (
          <p className="text-center text-muted-foreground py-8">Nenhum produto disponível</p>
        )}
      </main>

      {itemCount > 0 && storeId === id && (
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 shadow-lg">
          <div className="max-w-7xl mx-auto">
            <Button asChild className="w-full h-14 text-lg">
              <Link to="/cart">
                <ShoppingCart className="mr-2 h-5 w-5" />
                Ver carrinho ({itemCount}) • {formatCurrency(subtotal)}
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StorePage;
