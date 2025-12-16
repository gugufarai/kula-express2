import React from 'react';
import { cn } from '@/lib/utils';
import {
  Clock,
  CheckCircle,
  ChefHat,
  Package,
  Truck,
  MapPin,
  XCircle,
} from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type OrderStatusType = Database['public']['Enums']['order_status'];

interface OrderStatusProps {
  status: OrderStatusType;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig: Record<
  OrderStatusType,
  { label: string; icon: React.ElementType; color: string; bgColor: string }
> = {
  pending: {
    label: 'Pendente',
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
  },
  accepted: {
    label: 'Aceito',
    icon: CheckCircle,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  preparing: {
    label: 'Preparando',
    icon: ChefHat,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
  },
  ready: {
    label: 'Pronto',
    icon: Package,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
  picked_up: {
    label: 'Retirado',
    icon: Package,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
  },
  delivering: {
    label: 'A caminho',
    icon: Truck,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  delivered: {
    label: 'Entregue',
    icon: MapPin,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
  },
  cancelled: {
    label: 'Cancelado',
    icon: XCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
  },
};

const sizeClasses = {
  sm: 'text-xs px-2 py-1',
  md: 'text-sm px-3 py-1.5',
  lg: 'text-base px-4 py-2',
};

const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

const OrderStatus: React.FC<OrderStatusProps> = ({
  status,
  showLabel = true,
  size = 'md',
}) => {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        config.bgColor,
        config.color,
        sizeClasses[size]
      )}
    >
      <Icon className={iconSizes[size]} />
      {showLabel && config.label}
    </span>
  );
};

export default OrderStatus;
