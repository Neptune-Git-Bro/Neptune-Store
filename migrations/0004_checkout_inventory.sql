CREATE TABLE IF NOT EXISTS order_stock_deductions (
  order_item_id TEXT PRIMARY KEY REFERENCES order_items(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  applied_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_stock_deductions_pending ON order_stock_deductions(product_id,applied_at);
