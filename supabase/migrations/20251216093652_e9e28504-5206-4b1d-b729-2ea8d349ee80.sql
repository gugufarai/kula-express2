-- Add admin role to the specified user
INSERT INTO public.user_roles (user_id, role)
VALUES ('021b7f7e-5e24-46ae-bb50-b8f5829fa158', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Admin policies for drivers table
CREATE POLICY "Admins can view all drivers"
ON public.drivers
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all drivers"
ON public.drivers
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin policies for stores table
CREATE POLICY "Admins can view all stores"
ON public.stores
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all stores"
ON public.stores
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin policies for orders table
CREATE POLICY "Admins can view all orders"
ON public.orders
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin policies for profiles table
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin policies for deliveries table
CREATE POLICY "Admins can view all deliveries"
ON public.deliveries
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));