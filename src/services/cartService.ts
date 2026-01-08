import api from './api';
import {
  CartResponse,
  AddToCartRequest,
  UpdateCartItemRequest,
} from '../types/cart.types';

export const cartService = {
  getCart: async (): Promise<CartResponse> => {
    const response = await api.get<CartResponse>('/cart');
    return response.data;
  },

  addToCart: async (data: AddToCartRequest): Promise<void> => {
    await api.post('/cart', data);
  },

  removeFromCart: async (productId: number): Promise<void> => {
    await api.delete(`/cart/${productId}`);
  },

  updateCartItem: async (
    productId: number,
    data: UpdateCartItemRequest
  ): Promise<void> => {
    await api.patch(`/cart/${productId}`, data);
  },
};
