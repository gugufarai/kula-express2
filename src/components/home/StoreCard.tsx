import { Link } from 'react-router-dom';
import { Star, Clock, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Store {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  rating: number | null;
  delivery_fee: number | null;
  avg_delivery_time: number | null;
  is_open: boolean;
  category?: {
    name: string;
    icon: string | null;
  };
}

interface StoreCardProps {
  store: Store;
}

export default function StoreCard({ store }: StoreCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Link
      to={`/store/${store.id}`}
      className="block group"
    >
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300">
        {/* Cover Image */}
        <div className="relative h-32 bg-muted overflow-hidden">
          {store.cover_url ? (
            <img
              src={store.cover_url}
              alt={store.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />
          )}
          
          {/* Status Badge */}
          <Badge
            variant={store.is_open ? 'default' : 'secondary'}
            className={`absolute top-2 right-2 ${store.is_open ? 'bg-success' : ''}`}
          >
            {store.is_open ? 'Aberto' : 'Fechado'}
          </Badge>

          {/* Logo */}
          <div className="absolute -bottom-6 left-4">
            <div className="h-14 w-14 rounded-xl bg-card border-2 border-background shadow-lg overflow-hidden">
              {store.logo_url ? (
                <img
                  src={store.logo_url}
                  alt={store.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary/10">
                  <span className="text-2xl">🏪</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 pt-8">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-bold text-base group-hover:text-primary transition-colors">
                {store.name}
              </h3>
              {store.category && (
                <span className="text-xs text-muted-foreground">
                  {store.category.icon} {store.category.name}
                </span>
              )}
            </div>
            {store.rating && store.rating > 0 && (
              <div className="flex items-center gap-1 bg-accent/20 px-2 py-0.5 rounded-full">
                <Star className="h-3 w-3 fill-accent text-accent" />
                <span className="text-xs font-semibold">{store.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          {store.description && (
            <p className="text-sm text-muted-foreground line-clamp-1 mb-3">
              {store.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{store.avg_delivery_time || 30} min</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              <span>{formatPrice(store.delivery_fee || 500)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
