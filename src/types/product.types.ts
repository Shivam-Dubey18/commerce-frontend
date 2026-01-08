export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  stock_count: number;
  category: string;
  image_url: string;
  tags: string[];
  version: number;
  created_at: string;
}

export interface ProductListItem {
  id: number;
  title: string;
  price: number;
  stock_count: number;
  category: string;
  tags: string[];
  image_url: string;
}

export interface ProductsResponse {
  data: ProductListItem[];
  meta: {
    total_items: number;
    current_page: number;
    total_pages: number;
  };
}

export interface CreateProductRequest {
  title: string;
  description: string;
  price: number;
  stock_count: number;
  category: string;
  image_url: string;
  tags: string[];
}

export interface CreateProductResponse {
  id: number;
  version: number;
  created_at: string;
}

export interface UpdateProductRequest {
  title: string;
  description: string;
  price: number;
  stock_count: number;
  category: string;
  image_url: string;
  tags: string[];
  version: number;
}
