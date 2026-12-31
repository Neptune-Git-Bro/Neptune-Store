ALTER TABLE order_items ADD COLUMN fulfillment_status TEXT NOT NULL DEFAULT 'pending'
  CHECK (fulfillment_status IN ('pending','processing','shipped','delivered','cancelled'));
CREATE TABLE IF NOT EXISTS seller_order_events (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES sellers(id),
  auth_account_id TEXT NOT NULL REFERENCES auth_accounts(id),
  order_item_id TEXT NOT NULL REFERENCES order_items(id),
  previous_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_seller_order_events_created ON seller_order_events(created_at DESC);
