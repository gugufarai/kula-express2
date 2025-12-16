-- Enable realtime for drivers table location updates
ALTER TABLE public.drivers REPLICA IDENTITY FULL;

-- Note: The table may already be in supabase_realtime publication
-- This ensures it's properly configured for realtime updates