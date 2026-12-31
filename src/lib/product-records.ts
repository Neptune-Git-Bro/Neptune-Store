import { getDatabase } from "@/lib/d1";
import type { Product, ProductTone } from "@/types/product";

type ProductRow = {
  id: string;
  name: string;
  category: Product["category"];
  price_kobo: number;
  compare_at_price_kobo: number | null;
  stock_quantity: number;
  description: string;
  seller_name: string;
  seller_slug: string;
  image_url: string | null;
};

const presentation: Record<string, { icon: string; tone: ProductTone; rating: number; reviews: number; badge?: string }> = {
  "1": { icon: "🎧", tone: "lavender", rating: 4.8, reviews: 124, badge: "Bestseller" },
  "2": { icon: "👟", tone: "sand", rating: 4.7, reviews: 86, badge: "Popular" },
  "3": { icon: "💡", tone: "mint", rating: 4.9, reviews: 52 },
  "4": { icon: "⌚", tone: "blue", rating: 4.6, reviews: 203 }
};

function toProduct(row: ProductRow): Product {
  const style = presentation[row.id] ?? {
    icon: "🛍️",
    tone: "sand" as const,
    rating: 0,
    reviews: 0
  };

  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    priceKobo: row.price_kobo,
    ...(row.compare_at_price_kobo === null ? {} : { oldPriceKobo: row.compare_at_price_kobo }),
    rating: style.rating,
    reviews: style.reviews,
    ...(style.badge ? { badge: style.badge } : {}),
    icon: style.icon,
    tone: style.tone,
    description: row.description,
    sellerName: row.seller_name,
    sellerSlug: row.seller_slug,
    stockQuantity: row.stock_quantity,
    ...(row.image_url ? { imageUrl: row.image_url } : {})
  };
}

const PRODUCT_SELECT = `
  SELECT p.id, p.name, p.category, p.price_kobo, p.compare_at_price_kobo,
         p.stock_quantity, p.description, p.image_url, s.display_name AS seller_name, s.slug AS seller_slug
  FROM products p
  INNER JOIN sellers s ON s.id = p.seller_id
  WHERE p.status = 'active' AND s.status = 'active'
`;

export async function getProductsFromDatabase(): Promise<Product[]> {
  const db = getDatabase();
  const { results } = await db.prepare(`${PRODUCT_SELECT} ORDER BY p.created_at DESC`).all<ProductRow>();
  return results.map(toProduct);
}

export async function getProductFromDatabase(id: string): Promise<Product | null> {
  const db = getDatabase();
  const row = await db.prepare(`${PRODUCT_SELECT} AND p.id = ? LIMIT 1`).bind(id).first<ProductRow>();
  return row ? toProduct(row) : null;
}

export { toProduct, type ProductRow };
