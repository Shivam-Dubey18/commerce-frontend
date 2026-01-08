import api from './api';
import {
  CreateOrderRequest,
  CreateOrderResponse,
  OrdersListResponse,
  UpdateOrderStatusRequest,
  UpdateOrderStatusResponse,
} from '../types/order.types';

export const orderService = {
  createOrder: async (data: CreateOrderRequest): Promise<CreateOrderResponse> => {
    const response = await api.post<CreateOrderResponse>('/orders', data);
    return response.data;
  },

  getUserOrders: async (
    page: number = 1,
    limit: number = 50
  ): Promise<OrdersListResponse> => {
    const response = await api.get<OrdersListResponse>('/orders', {
      params: { page, limit },
    });
    return response.data;
  },

  getAllOrders: async (
    page: number = 1,
    limit: number = 10
  ): Promise<OrdersListResponse> => {
    const response = await api.get<OrdersListResponse>('/admin/orders', {
      params: { page, limit },
    });
    return response.data;
  },

  updateOrderStatus: async (
    orderId: number,
    data: UpdateOrderStatusRequest
  ): Promise<UpdateOrderStatusResponse> => {
    const response = await api.patch<UpdateOrderStatusResponse>(
      `/admin/orders/${orderId}`,
      data
    );
    return response.data;
  },
};
