import React, { useEffect, useState } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { reverseGeocode } from '@/lib/mapbox';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Loader2, RefreshCw, AlertCircle } from 'lucide-react';

interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
}

interface AutomaticLocationDisplayProps {
  onLocationDetected: (location: LocationData) => void;
}

const AutomaticLocationDisplay: React.FC<AutomaticLocationDisplayProps> = ({
  onLocationDetected,
}) => {
  const { latitude, longitude, loading, error, permissionStatus, requestPermission } = useGeolocation();
  const [address, setAddress] = useState<string | null>(null);
  const [isGeocodingLoading, setIsGeocodingLoading] = useState(false);
  const [geocodingError, setGeocodingError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAddress = async () => {
      if (latitude && longitude) {
        setIsGeocodingLoading(true);
        setGeocodingError(null);
        try {
          const result = await reverseGeocode(latitude, longitude);
          if (result) {
            setAddress(result);
            onLocationDetected({
              latitude,
              longitude,
              address: result,
            });
          } else {
            setGeocodingError('Não foi possível obter o endereço');
          }
        } catch (err) {
          setGeocodingError('Erro ao buscar endereço');
        } finally {
          setIsGeocodingLoading(false);
        }
      }
    };

    fetchAddress();
  }, [latitude, longitude, onLocationDetected]);

  const isLoading = loading || isGeocodingLoading;
  const hasError = error || geocodingError;
  const needsPermission = permissionStatus === 'prompt' || permissionStatus === 'denied';

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          </div>
          <div>
            <p className="font-medium">Detectando localização...</p>
            <p className="text-sm text-muted-foreground">
              Aguarde enquanto obtemos sua localização
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (needsPermission && !address) {
    return (
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium">Permissão necessária</p>
              <p className="text-sm text-muted-foreground">
                Precisamos da sua localização para entrega
              </p>
            </div>
          </div>
          <Button onClick={requestPermission} className="w-full">
            <MapPin className="h-4 w-4 mr-2" />
            Permitir localização
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (hasError && !address) {
    return (
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="font-medium">Erro na localização</p>
              <p className="text-sm text-muted-foreground">
                {error || geocodingError}
              </p>
            </div>
          </div>
          <Button onClick={requestPermission} variant="outline" className="w-full">
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (address) {
    return (
      <Card className="border-primary bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <MapPin className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium">Entregar em</p>
              <p className="text-sm text-muted-foreground">{address}</p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={requestPermission}
              className="flex-shrink-0"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default AutomaticLocationDisplay;
