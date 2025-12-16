import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook that subscribes to real-time order updates and automatically
 * invalidates React Query cache to keep all panels in sync.
 */
export function useRealtimeOrders() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to orders table changes
    const ordersChannel = supabase
      .channel('orders-realtime-sync')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          console.log('📦 Order update received:', payload.eventType, payload.new);
          
          // Invalidate all order-related queries
          queryClient.invalidateQueries({ queryKey: ['customer-orders'] });
          queryClient.invalidateQueries({ queryKey: ['store-orders'] });
          queryClient.invalidateQueries({ queryKey: ['available-deliveries'] });
          queryClient.invalidateQueries({ queryKey: ['active-delivery'] });
          queryClient.invalidateQueries({ queryKey: ['driver-orders'] });
          
          // If we have an order ID, invalidate specific order query
          if (payload.new && typeof payload.new === 'object' && 'id' in payload.new) {
            queryClient.invalidateQueries({ queryKey: ['order', payload.new.id] });
          }
        }
      )
      .subscribe((status) => {
        console.log('📡 Orders channel status:', status);
      });

    // Subscribe to deliveries table changes
    const deliveriesChannel = supabase
      .channel('deliveries-realtime-sync')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'deliveries',
        },
        (payload) => {
          console.log('🚚 Delivery update received:', payload.eventType, payload.new);
          
          // Invalidate delivery-related queries
          queryClient.invalidateQueries({ queryKey: ['active-delivery'] });
          queryClient.invalidateQueries({ queryKey: ['available-deliveries'] });
        }
      )
      .subscribe((status) => {
        console.log('📡 Deliveries channel status:', status);
      });

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(deliveriesChannel);
    };
  }, [queryClient]);
}

/**
 * Hook for real-time subscription status indicator
 */
export function useRealtimeStatus() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('status-check')
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
}
