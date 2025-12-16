import React, { useState } from 'react';
import { useAddresses, useCreateAddress, Address } from '@/hooks/useAddresses';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import LocationPicker from '@/components/maps/LocationPicker';
import { MapPin, Plus, Check, Home, Briefcase } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddressSelectorProps {
  selectedAddress: Address | null;
  onSelect: (address: Address) => void;
}

const AddressSelector: React.FC<AddressSelectorProps> = ({
  selectedAddress,
  onSelect,
}) => {
  const { data: addresses, isLoading } = useAddresses();
  const createAddress = useCreateAddress();
  const [isOpen, setIsOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Casa',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    is_default: false,
  });

  const handleLocationSelect = (location: {
    lat: number;
    lng: number;
    address: string;
  }) => {
    setNewAddress((prev) => ({
      ...prev,
      address: location.address,
      latitude: location.lat,
      longitude: location.lng,
    }));
  };

  const handleSaveAddress = async () => {
    if (!newAddress.address || !newAddress.latitude || !newAddress.longitude)
      return;

    await createAddress.mutateAsync({
      label: newAddress.label,
      address: newAddress.address,
      latitude: newAddress.latitude,
      longitude: newAddress.longitude,
      is_default: newAddress.is_default,
    });

    setIsOpen(false);
    setNewAddress({
      label: 'Casa',
      address: '',
      latitude: null,
      longitude: null,
      is_default: false,
    });
  };

  const getIcon = (label: string) => {
    switch (label.toLowerCase()) {
      case 'casa':
        return Home;
      case 'trabalho':
        return Briefcase;
      default:
        return MapPin;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2].map((i) => (
          <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {addresses?.map((address) => {
        const Icon = getIcon(address.label);
        const isSelected = selectedAddress?.id === address.id;

        return (
          <Card
            key={address.id}
            className={cn(
              'cursor-pointer transition-all',
              isSelected
                ? 'border-primary bg-primary/5'
                : 'hover:border-primary/50'
            )}
            onClick={() => onSelect(address)}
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
              <div className="flex-1 min-w-0">
                <p className="font-medium">{address.label}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {address.address}
                </p>
              </div>
              {isSelected && (
                <Check className="h-5 w-5 text-primary flex-shrink-0" />
              )}
            </CardContent>
          </Card>
        );
      })}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Adicionar novo endereço
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Novo endereço</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome do endereço</Label>
              <div className="flex gap-2 mt-2">
                {['Casa', 'Trabalho', 'Outro'].map((label) => (
                  <Button
                    key={label}
                    type="button"
                    variant={newAddress.label === label ? 'default' : 'outline'}
                    size="sm"
                    onClick={() =>
                      setNewAddress((prev) => ({ ...prev, label }))
                    }
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label>Localização</Label>
              <div className="mt-2">
                <LocationPicker
                  onChange={handleLocationSelect}
                  value={
                    newAddress.latitude && newAddress.longitude
                      ? {
                          lat: newAddress.latitude,
                          lng: newAddress.longitude,
                          address: newAddress.address,
                        }
                      : undefined
                  }
                />
              </div>
            </div>

            <Button
              onClick={handleSaveAddress}
              disabled={!newAddress.address || createAddress.isPending}
              className="w-full"
            >
              {createAddress.isPending ? 'Salvando...' : 'Salvar endereço'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddressSelector;
