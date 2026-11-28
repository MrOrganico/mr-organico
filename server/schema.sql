CREATE TABLE IF NOT EXISTS store_orders (
  id uuid PRIMARY KEY,
  checkout_key uuid UNIQUE NOT NULL,
  fingerprint text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  customer jsonb NOT NULL,
  items jsonb NOT NULL,
  shipping integer NOT NULL CHECK (shipping >= 0),
  total bigint NOT NULL CHECK (total > 0),
  payment_method text NOT NULL CHECK (payment_method IN ('manual','online')),
  authority text UNIQUE,
  paid_at timestamptz,
  payment_ref text UNIQUE,
  shipped_at timestamptz
);
CREATE INDEX IF NOT EXISTS store_orders_recent ON store_orders (created_at DESC, id DESC);

ALTER TABLE store_orders ADD COLUMN IF NOT EXISTS checkout_bucket text;
CREATE INDEX IF NOT EXISTS store_orders_bucket ON store_orders (checkout_bucket);
