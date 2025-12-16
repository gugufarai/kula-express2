import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Delivery {
  id: string;
  order_id: string;
  driver_id: string;
  status: string;
  driver_latitude: number | null;
  driver_longitude: number | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  id: string;
  user_id: string;
  vehicle_type: string;
  vehicle_plate: string | null;
  is_available: boolean;
  is_verified: boolean;
  current_latitude: number | null;
  current_longitude: number | null;
  rating: number | null;
  total_deliveries: number | null;
  created_at: string;
}

export function useMyDriver() {
  return useQuery({
    queryKey: ['my-driver'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('drivers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data as Driver | null;
    },
  });
}

export function useAvailableDeliveries() {
  return useQuery({
    queryKey: ['available-deliveries'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          stores (name, logo_url, latitude, longitude, address),
          profiles (full_name, phone)
        `)
        .eq('status', 'ready')
        .is('driver_id', null)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data;
    },
  });
}

export function useActiveDelivery() {
  return useQuery({
    queryKey: ['active-delivery'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: driver } = await supabase
        .from('drivers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!driver) return null;

      const { data, error } = await supabase
        .from('deliveries')
        .select(`
          *,
          orders (
            *,
            stores (name, logo_url, latitude, longitude, address, phone),
            profiles (full_name, phone)
          )
        `)
        .eq('driver_id', driver.id)
        .in('status', ['assigned', 'picked_up', 'delivering'])
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    },
  });
}

export function useAcceptDelivery() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: driver } = await supabase
        .from('drivers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!driver) throw new Error('Driver not found');

      // Update order with driver - status goes to 'delivering' when driver accepts
      const { error: orderError } = await supabase
        .from('orders')
        .update({ driver_id: driver.id, status: 'delivering' })
        .eq('id', orderId)
        .eq('status', 'ready'); // Only accept orders that are ready

      if (orderError) throw orderError;

      // Create delivery record
      const { data, error } = await supabase
        .from('deliveries')
        .insert({
          order_id: orderId,
          driver_id: driver.id,
          status: 'assigned',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['available-deliveries'] });
      queryClient.invalidateQueries({ queryKey: ['active-delivery'] });
      queryClient.invalidateQueries({ queryKey: ['driver-orders'] });
    },
  });
}

export function useUpdateDeliveryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: Partial<Delivery> = { status };
      
      if (status === 'picked_up') {
        updates.picked_up_at = new Date().toISOString();
      } else if (status === 'delivered') {
        updates.delivered_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('deliveries')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-delivery'] });
      queryClient.invalidateQueries({ queryKey: ['driver-orders'] });
    },
  });
}

export function useUpdateDriverLocation() {
  return useMutation({
    mutationFn: async ({ lat, lng, deliveryId }: { lat: number; lng: number; deliveryId?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Update driver's current location
      const { error: driverError } = await supabase
        .from('drivers')
        .update({
          current_latitude: lat,
          current_longitude: lng,
        })
        .eq('user_id', user.id);

      if (driverError) throw driverError;

      // Also update delivery location for tracking history
      if (deliveryId) {
        await supabase
          .from('deliveries')
          .update({
            driver_latitude: lat,
            driver_longitude: lng,
          })
          .eq('id', deliveryId);
      }
    },
  });
}

export function useUpdateDriverAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (isAvailable: boolean) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('drivers')
        .update({ is_available: isAvailable })
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-driver'] });
    },
  });
}
