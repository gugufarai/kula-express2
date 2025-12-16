import React from 'react';
import { Product } from '@/hooks/useProducts';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

interface ProductListProps {
  products: Product[];
  storeId: string;
  storeName: string;
}

const ProductList: React.FC<ProductListProps> = ({
  products,
  storeId,
  storeName,
}) => {
  const { addItem, storeId: cartStoreId } = useCart();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
    }).format(value);
  };

  const handleAddToCart = (product: Product) => {
    if (cartStoreId && cartStoreId !== storeId) {
      toast.info('Carrinho limpo', {
        description: 'Você só pode ter itens de uma loja no carrinho.',
      });
    }

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.image_url,
      storeId,
      storeName,
    });

    toast.success('Adicionado ao carrinho!');
  };

  // Group products by category
  const groupedProducts = products.reduce((acc, product) => {
    const category = product.category || 'Outros';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(product);
    return acc;
  }, {} as Record<string, Product[]>);

  return (
    <div className="space-y-8">
      {Object.entries(groupedProducts).map(([category, categoryProducts]) => (
        <div key={category}>
          <h2 className="text-xl font-semibold mb-4">{category}</h2>
          <div className="grid gap-4">
            {categoryProducts.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden hover:shadow-md transition-shadow"
              >
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="flex-1 p-4">
                      <h3 className="font-semibold mb-1">{product.name}</h3>
                      {product.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                          {product.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-primary">
                          {formatCurrency(product.price)}
                        </p>
                        <Button
                          size="sm"
                          onClick={() => handleAddToCart(product)}
                          className="rounded-full"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Adicionar
                        </Button>
                      </div>
                    </div>
                    {product.image_url && (
                      <div className="w-28 h-28 flex-shrink-0">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
