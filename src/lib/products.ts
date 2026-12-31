import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: 1,
    name: "Studio Wireless Headphones",
    category: "Electronics",
    priceKobo: 6_850_000,
    oldPriceKobo: 8_200_000,
    rating: 4.8,
    reviews: 124,
    badge: "Bestseller",
    icon: "🎧",
    tone: "lavender"
  },
  {
    id: 2,
    name: "Everyday Classic Sneakers",
    category: "Fashion",
    priceKobo: 4_200_000,
    rating: 4.7,
    reviews: 86,
    badge: "Popular",
    icon: "👟",
    tone: "sand"
  },
  {
    id: 3,
    name: "Minimal Ceramic Desk Lamp",
    category: "Home & Living",
    priceKobo: 2_850_000,
    oldPriceKobo: 3_500_000,
    rating: 4.9,
    reviews: 52,
    icon: "💡",
    tone: "mint"
  },
  {
    id: 4,
    name: "Everyday Smart Watch",
    category: "Electronics",
    priceKobo: 7_950_000,
    rating: 4.6,
    reviews: 203,
    icon: "⌚",
    tone: "blue"
  }
];

export const categories = [
  "All products",
  "Electronics",
  "Fashion",
  "Home & Living",
  "Beauty",
  "Sports"
];
