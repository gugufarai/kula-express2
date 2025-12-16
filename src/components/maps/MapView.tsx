import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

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
  className?: string;
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
}

// Luanda, Angola as default center
const DEFAULT_CENTER: [number, number] = [13.2343, -8.8383];
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN || 'pk.eyJ1Ijoia3VsYWV4cHJlc3MiLCJhIjoiY200aWpxMWF5MDFhejJrcTY2NWFyZnA5cyJ9.placeholder';

const MapView: React.FC<MapViewProps> = ({
  center = DEFAULT_CENTER,
  zoom = 13,
  markers = [],
  route,
  className = '',
  onMapClick,
  interactive = true,
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: center,
      zoom: zoom,
      interactive: interactive,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    if (onMapClick) {
      map.current.on('click', (e) => {
        onMapClick(e.lngLat.lat, e.lngLat.lng);
      });
    }

    return () => {
      map.current?.remove();
    };
  }, []);

  // Update center
  useEffect(() => {
    if (map.current) {
      map.current.flyTo({ center, zoom });
    }
  }, [center, zoom]);

  // Update markers
  useEffect(() => {
    // Remove existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (!map.current) return;

    markers.forEach((markerData) => {
      const el = document.createElement('div');
      el.className = 'w-8 h-8 rounded-full flex items-center justify-center shadow-lg';
      el.style.backgroundColor = markerData.color || '#FF6B35';
      el.innerHTML = `
        <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      `;

      const marker = new mapboxgl.Marker(el)
        .setLngLat([markerData.lng, markerData.lat]);

      if (markerData.popup) {
        marker.setPopup(new mapboxgl.Popup().setHTML(markerData.popup));
      }

      marker.addTo(map.current!);
      markersRef.current.push(marker);
    });
  }, [markers]);

  // Update route
  useEffect(() => {
    if (!map.current || !route) return;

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
  }, [route]);

  return (
    <div
      ref={mapContainer}
      className={`w-full h-64 rounded-xl overflow-hidden ${className}`}
    />
  );
};

export default MapView;
