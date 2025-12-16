import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Loader2, MapPin, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  markers?: Array<{
    id: string;
    lat: number;
    lng: number;
    color?: string;
    popup?: string;
  }>;
  route?: GeoJSON.LineString;
  routes?: GeoJSON.LineString[];
  className?: string;
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
}

// Luanda, Angola as default center
const DEFAULT_CENTER: [number, number] = [13.2343, -8.8383];

const getMapboxToken = (): string | null => {
  const token = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;
  if (token && token.startsWith('pk.') && !token.includes('placeholder')) {
    return token;
  }
  return null;
};

const MapView: React.FC<MapViewProps> = ({
  center = DEFAULT_CENTER,
  zoom = 13,
  markers = [],
  route,
  routes = [],
  className = '',
  onMapClick,
  interactive = true,
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    const token = getMapboxToken();
    
    if (!token) {
      setError('Token do Mapbox não configurado. Verifique se VITE_MAPBOX_PUBLIC_TOKEN está definido corretamente no arquivo .env');
      setIsLoading(false);
      return;
    }

    mapboxgl.accessToken = token;

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: center,
        zoom: zoom,
        interactive: interactive,
      });

      map.current.on('load', () => {
        setIsLoading(false);
      });

      map.current.on('error', (e: mapboxgl.ErrorEvent) => {
        console.error('Mapbox error:', e);
        const errorMessage = e.error?.message || '';
        if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
          setError('Token Mapbox inválido ou expirado. Verifique seu token em mapbox.com');
        } else if (errorMessage.includes('403') || errorMessage.includes('Forbidden')) {
          setError('Acesso negado ao Mapbox. Verifique as permissões do token');
        } else {
          setError('Erro ao carregar o mapa. Tente novamente mais tarde');
        }
        setIsLoading(false);
      });

      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      if (onMapClick) {
        map.current.on('click', (e) => {
          onMapClick(e.lngLat.lat, e.lngLat.lng);
        });
      }
    } catch (err) {
      console.error('Failed to initialize map:', err);
      setError('Erro ao inicializar o mapa');
      setIsLoading(false);
    }

    return () => {
      map.current?.remove();
    };
  }, []);

  // Update center
  useEffect(() => {
    if (map.current && !isLoading && !error) {
      map.current.flyTo({ center, zoom });
    }
  }, [center, zoom, isLoading, error]);

  // Update markers
  useEffect(() => {
    // Remove existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (!map.current || isLoading || error) return;

    markers.forEach((markerData) => {
      const el = document.createElement('div');
      el.className = 'w-8 h-8 rounded-full flex items-center justify-center shadow-lg cursor-pointer';
      el.style.backgroundColor = markerData.color || '#FF6B35';
      el.innerHTML = `
        <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      `;

      const marker = new mapboxgl.Marker(el)
        .setLngLat([markerData.lng, markerData.lat]);

      if (markerData.popup) {
        marker.setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(markerData.popup));
      }

      marker.addTo(map.current!);
      markersRef.current.push(marker);
    });
  }, [markers, isLoading, error]);

  // Update single route
  useEffect(() => {
    if (!map.current || !route || isLoading || error) return;

    const addRoute = () => {
      if (map.current?.getSource('route')) {
        (map.current.getSource('route') as mapboxgl.GeoJSONSource).setData({
          type: 'Feature',
          properties: {},
          geometry: route,
        });
      } else {
        map.current?.addSource('route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: route,
          },
        });

        map.current?.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#FF6B35',
            'line-width': 4,
            'line-opacity': 0.8,
          },
        });
      }
    };

    if (map.current.loaded()) {
      addRoute();
    } else {
      map.current.on('load', addRoute);
    }
  }, [route, isLoading, error]);

  // Update multiple routes (combined into one orange line)
  useEffect(() => {
    if (!map.current || routes.length === 0 || isLoading || error) return;

    const addRoutes = () => {
      // Combine all routes into one LineString
      const allCoordinates: number[][] = [];
      routes.forEach((r) => {
        if (r.coordinates) {
          allCoordinates.push(...r.coordinates);
        }
      });

      const combinedRoute: GeoJSON.LineString = {
        type: 'LineString',
        coordinates: allCoordinates,
      };

      if (map.current?.getSource('combined-route')) {
        (map.current.getSource('combined-route') as mapboxgl.GeoJSONSource).setData({
          type: 'Feature',
          properties: {},
          geometry: combinedRoute,
        });
      } else {
        map.current?.addSource('combined-route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: combinedRoute,
          },
        });

        map.current?.addLayer({
          id: 'combined-route',
          type: 'line',
          source: 'combined-route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#FF6B35',
            'line-width': 5,
            'line-opacity': 0.9,
          },
        });
      }
    };

    if (map.current.loaded()) {
      addRoutes();
    } else {
      map.current.on('load', addRoutes);
    }
  }, [routes, isLoading, error]);

  if (error) {
    return (
      <div className={`w-full h-64 rounded-xl overflow-hidden bg-muted flex flex-col items-center justify-center gap-4 ${className}`}>
        <AlertCircle className="h-10 w-10 text-destructive" />
        <div className="text-center px-4">
          <p className="text-sm font-medium text-foreground mb-1">Erro no Mapa</p>
          <p className="text-xs text-muted-foreground">{error}</p>
        </div>
        <a 
          href="https://account.mapbox.com/access-tokens/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-xs text-primary hover:underline"
        >
          Verificar token no Mapbox →
        </a>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-64 rounded-xl overflow-hidden ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 z-10 bg-muted flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Carregando mapa...</p>
        </div>
      )}
      <div
        ref={mapContainer}
        className="w-full h-full"
      />
    </div>
  );
};

export default MapView;
