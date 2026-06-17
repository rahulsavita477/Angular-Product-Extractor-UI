export interface ProductPrice {
  amount: number | null;
  currency: string | null;
}

export interface Product {
  title: string;
  description: string;
  inTheBox: string[];
  price: ProductPrice;
  category: string;
  brand: string;
  specs: Record<string, string>;
  features: string[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  barcode: string | null;
  images: string[];
  videos: string[];
}
