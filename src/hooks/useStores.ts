import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Store {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  address: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  is_open: boolean;
  is_active: boolean;
  rating: number | null;
  delivery_fee: number | null;
  min_order: number | null;
  avg_delivery_time: number | null;
  category_id: string | null;
  owner_id: string;
  created_at: string;
}

export function useStores(categoryId?: string) {
  return useQuery({
    queryKey: ['stores', categoryId],
    queryFn: async () => {
      let query = supabase
        .from('stores')
        .select('*')
        .eq('is_active', true)
        .order('rating', { ascending: false });

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Store[];
    },
  });
}

export function useStore(id: string) {
  return useQuery({
    queryKey: ['store', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as Store;
    },
    enabled: !!id,
  });
}

export function useMyStore() {
  return useQuery({
    queryKey: ['my-store'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('owner_id', user.id)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data as Store | null;
    },
  });
}
