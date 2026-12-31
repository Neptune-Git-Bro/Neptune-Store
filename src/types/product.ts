export type ProductCategory =
  | "Electronics"
  | "Fashion"
  | "Home & Living"
  | "Beauty"
  | "Sports";

export type ProductTone = "lavender" | "sand" | "mint" | "blue";

export type Product = {
  id: number;
  name: string;
  category: ProductCategory;
  priceKobo: number;
  oldPriceKobo?: number;
  rating: number;
  reviews: number;
  badge?: string;
  icon: string;
  tone: ProductTone;
  description: string;
  sellerName: string;
  sellerSlug: string;
  stockQuantity: number;
  imageUrl?: string;
};
