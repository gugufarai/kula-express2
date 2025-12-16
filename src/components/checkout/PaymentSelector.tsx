import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Check, Banknote, CreditCard, Smartphone } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type PaymentMethod = Database['public']['Enums']['payment_method'];

interface PaymentSelectorProps {
  selectedMethod: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
}

const paymentMethods: Array<{
  id: PaymentMethod;
  label: string;
  description: string;
  icon: React.ElementType;
}> = [
  {
    id: 'cash',
    label: 'Dinheiro',
    description: 'Pague na entrega em dinheiro',
    icon: Banknote,
  },
  {
    id: 'card',
    label: 'Cartão',
    description: 'Pague com cartão na entrega',
    icon: CreditCard,
  },
  {
    id: 'transfer',
    label: 'Transferência',
    description: 'Transfira antes da entrega',
    icon: Smartphone,
  },
];

const PaymentSelector: React.FC<PaymentSelectorProps> = ({
  selectedMethod,
  onSelect,
}) => {
  return (
    <div className="space-y-3">
      {paymentMethods.map((method) => {
        const isSelected = selectedMethod === method.id;
        const Icon = method.icon;

        return (
          <Card
            key={method.id}
            className={cn(
              'cursor-pointer transition-all',
              isSelected
                ? 'border-primary bg-primary/5'
                : 'hover:border-primary/50'
            )}
            onClick={() => onSelect(method.id)}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center',
                  isSelected ? 'bg-primary text-white' : 'bg-muted'
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{method.label}</p>
                <p className="text-sm text-muted-foreground">
                  {method.description}
                </p>
              </div>
              {isSelected && (
                <Check className="h-5 w-5 text-primary flex-shrink-0" />
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default PaymentSelector;
