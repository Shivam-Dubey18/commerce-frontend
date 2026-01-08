export interface CartItem {
  product_id: number;
  quantity: number;
  price: number;
}

export interface CartResponse {
  items: CartItem[];
  total_cart_amount: number;
}

export interface AddToCartRequest {
  product_id: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}
