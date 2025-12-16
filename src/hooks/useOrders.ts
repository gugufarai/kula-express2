import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type OrderStatus = Database['public']['Enums']['order_status'];
type PaymentMethod = Database['public']['Enums']['payment_method'];
type PaymentStatus = Database['public']['Enums']['payment_status'];

export interface Order {
  id: string;
  customer_id: string;
  store_id: string;
  driver_id: string | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
  notes: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  estimated_delivery_time: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  notes: string | null;
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
  stores?: { name: string; logo_url: string | null; phone: string | null; latitude?: number | null; longitude?: number | null; address?: string | null };
  profiles?: { full_name: string | null; phone: string | null };
}

export function useCustomerOrders() {
  return useQuery({
    queryKey: ['customer-orders'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*),
          stores (name, logo_url, phone)
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as OrderWithItems[];
    },
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*),
          stores (name, logo_url, phone, latitude, longitude, address),
          profiles (full_name, phone)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as OrderWithItems;
    },
    enabled: !!id,
  });
}

export function useStoreOrders() {
  return useQuery({
    queryKey: ['store-orders'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: store } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .single();

      if (!store) return [];

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*),
          profiles (full_name, phone)
        `)
        .eq('store_id', store.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as OrderWithItems[];
    },
  });
}

export function useDriverOrders() {
  return useQuery({
    queryKey: ['driver-orders'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: driver } = await supabase
        .from('drivers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!driver) return [];

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*),
          stores (name, logo_url, phone, latitude, longitude, address),
          profiles (full_name, phone)
        `)
        .eq('driver_id', driver.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as OrderWithItems[];
    },
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      order,
      items,
    }: {
      order: {
        customer_id: string;
        store_id: string;
        status: OrderStatus;
        subtotal: number;
        delivery_fee: number;
        total: number;
        delivery_address: string;
        delivery_latitude?: number | null;
        delivery_longitude?: number | null;
        notes?: string | null;
        payment_method: PaymentMethod;
        payment_status: PaymentStatus;
      };
      items: Omit<OrderItem, 'id' | 'order_id'>[];
    }) => {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert(order)
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        ...item,
        order_id: orderData.id,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      return orderData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-orders'] });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      const updates: { status: OrderStatus; delivered_at?: string } = { status };
      if (status === 'delivered') {
        updates.delivered_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store-orders'] });
      queryClient.invalidateQueries({ queryKey: ['driver-orders'] });
      queryClient.invalidateQueries({ queryKey: ['customer-orders'] });
    },
  });
}
