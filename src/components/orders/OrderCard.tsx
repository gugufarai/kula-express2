import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OrderStatus from './OrderStatus';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { OrderWithItems } from '@/hooks/useOrders';
import { ChevronRight, Store } from 'lucide-react';

interface OrderCardProps {
  order: OrderWithItems;
  showActions?: boolean;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, showActions = true }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
    }).format(value);
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {order.stores?.logo_url ? (
              <img
                src={order.stores.logo_url}
                alt={order.stores?.name}
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Store className="h-6 w-6 text-primary" />
              </div>
            )}
            <div>
              <h3 className="font-semibold">{order.stores?.name}</h3>
              <p className="text-sm text-muted-foreground">
                {format(new Date(order.created_at), "dd 'de' MMMM, HH:mm", {
                  locale: ptBR,
                })}
              </p>
            </div>
          </div>
          <OrderStatus status={order.status} size="sm" />
        </div>

        <div className="space-y-1 mb-3">
          {order.order_items.slice(0, 2).map((item) => (
            <p key={item.id} className="text-sm text-muted-foreground">
              {item.quantity}x {item.product_name}
            </p>
          ))}
          {order.order_items.length > 2 && (
            <p className="text-sm text-muted-foreground">
              +{order.order_items.length - 2} itens
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <p className="font-semibold text-lg">{formatCurrency(order.total)}</p>
          {showActions && (
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/order/${order.id}`}>
                Ver detalhes
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderCard;
