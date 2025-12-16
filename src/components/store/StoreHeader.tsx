import React from 'react';
import { Store } from '@/hooks/useStores';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Star, Bike } from 'lucide-react';

interface StoreHeaderProps {
  store: Store;
}

const StoreHeader: React.FC<StoreHeaderProps> = ({ store }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
    }).format(value);
  };

  return (
    <div className="relative">
      {/* Cover Image */}
      <div className="h-48 md:h-64 w-full bg-gradient-to-r from-primary/20 to-secondary/20">
        {store.cover_url && (
          <img
            src={store.cover_url}
            alt={store.name}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Store Info */}
      <div className="max-w-7xl mx-auto px-4 pb-6">
        <div className="relative -mt-16 flex flex-col md:flex-row items-start md:items-end gap-4">
          {/* Logo */}
          <div className="w-28 h-28 rounded-2xl bg-background border-4 border-background shadow-lg overflow-hidden">
            {store.logo_url ? (
              <img
                src={store.logo_url}
                alt={store.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                <span className="text-4xl">🏪</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{store.name}</h1>
              <Badge variant={store.is_open ? 'default' : 'secondary'}>
                {store.is_open ? 'Aberto' : 'Fechado'}
              </Badge>
            </div>

            {store.description && (
              <p className="text-muted-foreground mb-3">{store.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {store.rating !== null && store.rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>{store.rating.toFixed(1)}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{store.avg_delivery_time || 30} min</span>
              </div>
              <div className="flex items-center gap-1">
                <Bike className="h-4 w-4" />
                <span>
                  {store.delivery_fee
                    ? formatCurrency(store.delivery_fee)
                    : 'Grátis'}
                </span>
              </div>
              {store.min_order && (
                <div className="text-xs bg-muted px-2 py-1 rounded-full">
                  Mín: {formatCurrency(store.min_order)}
                </div>
              )}
            </div>

            {store.address && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                <MapPin className="h-4 w-4" />
                <span>{store.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreHeader;
