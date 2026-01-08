import api from './api';
import {
  Product,
  ProductsResponse,
  CreateProductRequest,
  CreateProductResponse,
  UpdateProductRequest,
} from '../types/product.types';

export const productService = {
  listProducts: async (
    page: number = 1,
    limit: number = 10,
    category?: string,
    tags?: string[]
  ): Promise<ProductsResponse> => {
    const params: Record<string, string | number> = { page, limit };
    if (category) params.category = category;
    if (tags && tags.length > 0) params.tags = tags.join(',');
    
    const response = await api.get<ProductsResponse>('/products', { params });
    return response.data;
  },

  getProduct: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  createProduct: async (
    data: CreateProductRequest
  ): Promise<CreateProductResponse> => {
    const response = await api.post<CreateProductResponse>(
      '/admin/products',
      data
    );
    return response.data;
  },

  uploadImage: async (file: File): Promise<{ image_url: string }> => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post<{ image_url: string }>(
      '/admin/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  updateProduct: async (id: number, data: UpdateProductRequest): Promise<Product> => {
    const response = await api.patch<Product>(`/admin/products/${id}`, data);
    return response.data;
  },

  deleteProduct: async (id: number): Promise<void> => {
    await api.delete(`/admin/products/${id}`);
  },
};
