-- Allow drivers to accept orders that are ready for pickup
CREATE POLICY "Drivers can accept ready orders" 
ON public.orders 
FOR UPDATE 
USING (status = 'ready' AND driver_id IS NULL)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM drivers 
    WHERE drivers.user_id = auth.uid() 
    AND drivers.is_verified = true 
    AND drivers.is_available = true
  )
);

-- Allow drivers to create delivery records
CREATE POLICY "Drivers can create deliveries" 
ON public.deliveries 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM drivers 
    WHERE drivers.id = deliveries.driver_id 
    AND drivers.user_id = auth.uid()
  )
);