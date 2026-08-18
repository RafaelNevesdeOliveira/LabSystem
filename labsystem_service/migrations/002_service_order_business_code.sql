ALTER TABLE samples
  ALTER COLUMN service_order_id TYPE varchar(80)
  USING service_order_id::text;
