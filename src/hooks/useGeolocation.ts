import { useState, useEffect, useCallback } from 'react';

type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
  permissionStatus: PermissionStatus;
}

export function useGeolocation(watch = false) {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: false,
    permissionStatus: 'prompt',
  });

  const checkPermission = useCallback(async () => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        permissionStatus: 'unsupported',
        error: 'Geolocalização não suportada',
        loading: false,
      }));
      return 'unsupported' as PermissionStatus;
    }

    if (navigator.permissions) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        const status = result.state as PermissionStatus;
        setState((prev) => ({ ...prev, permissionStatus: status }));
        
        // Listen for permission changes
        result.onchange = () => {
          setState((prev) => ({ ...prev, permissionStatus: result.state as PermissionStatus }));
        };
        
        return status;
      } catch {
        // Fallback if permissions API not available
        return 'prompt' as PermissionStatus;
      }
    }
    
    return 'prompt' as PermissionStatus;
  }, []);

  const updatePosition = useCallback((position: GeolocationPosition) => {
    setState({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      error: null,
      loading: false,
      permissionStatus: 'granted',
    });
  }, []);

  const handleError = useCallback((error: GeolocationPositionError) => {
    let errorMessage = 'Erro ao obter localização';
    let permStatus: PermissionStatus = 'prompt';
    
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = 'Permissão de localização negada';
        permStatus = 'denied';
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = 'Localização indisponível';
        break;
      case error.TIMEOUT:
        errorMessage = 'Tempo esgotado ao obter localização';
        break;
    }
    
    setState((prev) => ({
      ...prev,
      error: errorMessage,
      loading: false,
      permissionStatus: permStatus,
    }));
  }, []);

  const requestPermission = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocalização não suportada neste navegador',
        permissionStatus: 'unsupported',
        loading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));
    
    navigator.geolocation.getCurrentPosition(updatePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  }, [updatePosition, handleError]);

  const getCurrentPosition = useCallback(() => {
    requestPermission();
  }, [requestPermission]);

  useEffect(() => {
    // Check initial permission status
    checkPermission().then((status) => {
      // Auto-request if permission was previously granted
      if (status === 'granted') {
        requestPermission();
      }
    });
  }, [checkPermission, requestPermission]);

  useEffect(() => {
    if (!watch || !navigator.geolocation || state.permissionStatus !== 'granted') return;

    const watchId = navigator.geolocation.watchPosition(
      updatePosition,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [watch, state.permissionStatus, updatePosition, handleError]);

  return { 
    ...state, 
    refresh: getCurrentPosition,
    requestPermission,
  };
}
