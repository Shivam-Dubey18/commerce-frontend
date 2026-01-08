export interface OrderItemRequest {
  product_id: number;
  quantity: number;
  version: number;
}

export interface CreateOrderRequest {
  shipping_address: string;
  items: OrderItemRequest[];
}

export interface OrderItemProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
}

export interface OrderItemResponse {
  product_id: number;
  quantity: number;
  price_at_purchase: number;
  product?: OrderItemProduct;
}

export interface Order {
  id: number;
  total_amount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  shipping_address: string;
  created_at: string;
  items?: OrderItemResponse[];
}

export interface CreateOrderResponse {
  order_id: number;
  status: string;
  total_amount: number;
  created_at: string;
}

export interface UpdateOrderStatusRequest {
  status: string;
}

export interface UpdateOrderStatusResponse {
  id: number;
  status: string;
  updated_at: string;
}

export interface OrdersListResponse {
  data: Order[];
  meta: {
    total_items: number;
    current_page: number;
    total_pages: number;
  };
}
