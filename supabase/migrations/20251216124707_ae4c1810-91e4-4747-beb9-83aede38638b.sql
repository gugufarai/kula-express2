-- Create a test order with status 'ready' for driver to accept
INSERT INTO orders (
  customer_id, 
  store_id, 
  status, 
  subtotal, 
  delivery_fee, 
  total, 
  delivery_address,
  delivery_latitude,
  delivery_longitude,
  payment_method,
  payment_status
) VALUES (
  '8fdd1fa9-74af-46c7-8928-07205de4fbbb',
  'c6d3c522-210a-4208-86b9-123a4bb72ff1',
  'ready',
  5000,
  500,
  5500,
  'Talatona, Luanda, Angola',
  -8.9147,
  13.1919,
  'cash',
  'pending'
);

-- Add order item for the test order
INSERT INTO order_items (
  order_id,
  product_id,
  product_name,
  product_price,
  quantity,
  subtotal
) 
SELECT 
  o.id,
  'e8c8eaa8-5f45-48cc-a878-1052629e2ffa',
  'Hambúrguer Teste',
  5000,
  1,
  5000
FROM orders o 
WHERE o.status = 'ready' 
AND o.delivery_address = 'Talatona, Luanda, Angola'
ORDER BY o.created_at DESC 
LIMIT 1;