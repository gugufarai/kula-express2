-- Drop the incorrect policy
DROP POLICY IF EXISTS "Drivers can create deliveries" ON public.deliveries;

-- Create corrected policy using driver_id directly
CREATE POLICY "Drivers can create deliveries" 
ON public.deliveries 
FOR INSERT 
WITH CHECK (
  driver_id IN (
    SELECT id FROM drivers WHERE user_id = auth.uid()
  )
);