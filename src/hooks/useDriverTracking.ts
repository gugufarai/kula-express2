import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DriverLocation {
  lat: number;
  lng: number;
}

export function useDriverTracking(driverId: string | null | undefined) {
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    if (!driverId) {
      setDriverLocation(null);
      setIsTracking(false);
      return;
    }

    // Fetch initial location
    const fetchInitialLocation = async () => {
      const { data } = await supabase
        .from('drivers')
        .select('current_latitude, current_longitude')
        .eq('id', driverId)
        .single();

      if (data?.current_latitude && data?.current_longitude) {
        setDriverLocation({
          lat: data.current_latitude,
          lng: data.current_longitude,
        });
      }
    };

    fetchInitialLocation();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`driver-tracking-${driverId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'drivers',
          filter: `id=eq.${driverId}`,
        },
        (payload) => {
          const newData = payload.new as any;
          if (newData.current_latitude && newData.current_longitude) {
            setDriverLocation({
              lat: newData.current_latitude,
              lng: newData.current_longitude,
            });
          }
        }
      )
      .subscribe((status) => {
        setIsTracking(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [driverId]);

  return { driverLocation, isTracking };
}
