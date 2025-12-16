import mapboxgl from 'mapbox-gl';

const getMapboxToken = (): string => {
  const token = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;
  if (token && token.startsWith('pk.') && !token.includes('placeholder')) {
    return token;
  }
  console.warn('Mapbox token not configured properly');
  return '';
};

// Ensure token is initialized for API calls
const ensureToken = (): string => {
  const token = getMapboxToken();
  if (token && !mapboxgl.accessToken) {
    mapboxgl.accessToken = token;
  }
  return token || mapboxgl.accessToken || '';
};

export const initializeMapbox = (token?: string) => {
  const finalToken = token || getMapboxToken();
  if (finalToken) {
    mapboxgl.accessToken = finalToken;
  }
};

export const geocode = async (address: string): Promise<{ lat: number; lng: number } | null> => {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${mapboxgl.accessToken}&country=ao&limit=1`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      return { lat, lng };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

export const reverseGeocode = async (lat: number, lng: number): Promise<string | null> => {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}&country=ao&limit=1`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      return data.features[0].place_name;
    }
    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

export const getRoute = async (
  start: { lat: number; lng: number },
  end: { lat: number; lng: number }
): Promise<{ route: GeoJSON.LineString; duration: number; distance: number } | null> => {
  try {
    // Ensure token is available before making API call
    const token = ensureToken();
    if (!token) {
      console.error('Mapbox token not available for route calculation');
      return null;
    }
    
    // Validate coordinates
    if (!start.lat || !start.lng || !end.lat || !end.lng) {
      console.error('Invalid coordinates for route calculation', { start, end });
      return null;
    }

    const response = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${start.lng},${start.lat};${end.lng},${end.lat}?geometries=geojson&access_token=${token}`
    );
    const data = await response.json();
    
    if (data.code === 'InvalidInput') {
      console.error('Mapbox invalid input:', data.message);
      return null;
    }
    
    if (data.routes && data.routes.length > 0) {
      return {
        route: data.routes[0].geometry,
        duration: data.routes[0].duration, // in seconds
        distance: data.routes[0].distance, // in meters
      };
    }
    return null;
  } catch (error) {
    console.error('Route error:', error);
    return null;
  }
};

export const formatDuration = (seconds: number): string => {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}min`;
};

export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};
