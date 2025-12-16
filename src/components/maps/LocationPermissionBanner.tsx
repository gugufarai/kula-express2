import React from 'react';
import { MapPin, Navigation, AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface LocationPermissionBannerProps {
  onRequestPermission: () => void;
  onDismiss?: () => void;
  loading?: boolean;
  error?: string | null;
  permissionStatus?: 'granted' | 'denied' | 'prompt' | 'unsupported';
}

const LocationPermissionBanner: React.FC<LocationPermissionBannerProps> = ({
  onRequestPermission,
  onDismiss,
  loading = false,
  error,
  permissionStatus = 'prompt',
}) => {
  // Don't show if permission is already granted
  if (permissionStatus === 'granted') return null;

  if (permissionStatus === 'unsupported') {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Seu navegador não suporta geolocalização. Por favor, use um navegador moderno.
        </AlertDescription>
      </Alert>
    );
  }

  if (permissionStatus === 'denied') {
    return (
      <Alert className="mb-4 border-amber-500/50 bg-amber-500/10">
        <AlertCircle className="h-4 w-4 text-amber-500" />
        <AlertDescription className="text-amber-700 dark:text-amber-300">
          <strong>Localização bloqueada.</strong> Para ver lojas próximas, permita o acesso à localização nas configurações do navegador.
        </AlertDescription>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Erro ao obter localização: {error}
          <Button 
            variant="link" 
            className="p-0 h-auto ml-2 text-destructive-foreground underline"
            onClick={onRequestPermission}
          >
            Tentar novamente
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="relative bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-4 mb-4">
      {onDismiss && (
        <button 
          onClick={onDismiss}
          className="absolute top-2 right-2 p-1 rounded-full hover:bg-primary/10 transition-colors"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      )}
      
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-full bg-primary/20 text-primary">
          <MapPin className="h-6 w-6" />
        </div>
        
        <div className="flex-1">
          <h3 className="font-semibold text-foreground mb-1">
            Ative sua localização
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            Encontre lojas e restaurantes mais próximos de você para entregas mais rápidas!
          </p>
          
          <Button 
            onClick={onRequestPermission}
            disabled={loading}
            className="gap-2"
            size="sm"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Obtendo localização...
              </>
            ) : (
              <>
                <Navigation className="h-4 w-4" />
                Permitir localização
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LocationPermissionBanner;
