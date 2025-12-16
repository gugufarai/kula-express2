import React from 'react';
import { cn } from '@/lib/utils';
import {
  Clock,
  CheckCircle,
  ChefHat,
  Package,
  Truck,
  MapPin,
} from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type OrderStatusType = Database['public']['Enums']['order_status'];

interface OrderTimelineProps {
  currentStatus: OrderStatusType;
}

const steps = [
  { status: 'pending', label: 'Pedido recebido', icon: Clock },
  { status: 'accepted', label: 'Aceito', icon: CheckCircle },
  { status: 'preparing', label: 'Preparando', icon: ChefHat },
  { status: 'ready', label: 'Pronto', icon: Package },
  { status: 'picked_up', label: 'Retirado', icon: Package },
  { status: 'delivering', label: 'A caminho', icon: Truck },
  { status: 'delivered', label: 'Entregue', icon: MapPin },
];

const statusOrder: OrderStatusType[] = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'picked_up',
  'delivering',
  'delivered',
];

const OrderTimeline: React.FC<OrderTimelineProps> = ({ currentStatus }) => {
  const currentIndex = statusOrder.indexOf(currentStatus);

  if (currentStatus === 'cancelled') {
    return (
      <div className="flex items-center justify-center p-6 bg-red-50 rounded-xl">
        <p className="text-red-600 font-medium">Pedido cancelado</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {steps.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const Icon = step.icon;

        return (
          <div key={step.status} className="flex items-center gap-4">
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                isCompleted
                  ? 'bg-primary text-white'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p
                className={cn(
                  'font-medium transition-colors',
                  isCompleted ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </p>
              {isCurrent && (
                <p className="text-sm text-primary animate-pulse">
                  Em andamento...
                </p>
              )}
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'absolute left-5 top-10 w-0.5 h-8 -ml-px',
                  isCompleted ? 'bg-primary' : 'bg-muted'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default OrderTimeline;
