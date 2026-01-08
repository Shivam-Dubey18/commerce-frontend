import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, CartResponse } from '../types/cart.types';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  totalAmount: number;
  loading: boolean;
  addToCart: (productId: number, quantity: number, price: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const { isAuthenticated } = useAuth();

  const refreshCart = async (): Promise<void> => {
    if (!isAuthenticated) {
      setItems([]);
      setTotalAmount(0);
      return;
    }

    try {
      setLoading(true);
      const cart: CartResponse = await cartService.getCart();
      setItems(cart.items || []);
      setTotalAmount(cart.total_cart_amount || 0);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    } else {
      setItems([]);
      setTotalAmount(0);
    }
  }, [isAuthenticated]);

  const addToCart = async (productId: number, quantity: number, price: number): Promise<void> => {
    try {
      // Try to add via backend endpoint if it exists
      try {
        await cartService.addToCart({ product_id: productId, quantity });
        await refreshCart();
      } catch (error: any) {
        // If endpoint doesn't exist (404), use client-side cart
        if (error.response?.status === 404) {
          setItems((prev) => {
            const existing = prev.find((item) => item.product_id === productId);
            if (existing) {
              return prev.map((item) =>
                item.product_id === productId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              );
            }
            return [...prev, { product_id: productId, quantity, price }];
          });
        } else {
          throw error;
        }
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error;
    }
  };

  const removeFromCart = async (productId: number): Promise<void> => {
    try {
      try {
        await cartService.removeFromCart(productId);
        await refreshCart();
      } catch (error: any) {
        if (error.response?.status === 404) {
          setItems((prev) => prev.filter((item) => item.product_id !== productId));
        } else {
          throw error;
        }
      }
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  };

  const updateQuantity = async (productId: number, quantity: number): Promise<void> => {
    try {
      try {
        await cartService.updateCartItem(productId, { quantity });
        await refreshCart();
      } catch (error: any) {
        if (error.response?.status === 404) {
          setItems((prev) =>
            prev.map((item) =>
              item.product_id === productId ? { ...item, quantity } : item
            )
          );
        } else {
          throw error;
        }
      }
    } catch (error) {
      console.error('Failed to update cart:', error);
      throw error;
    }
  };

  // Calculate total from items if backend doesn't provide it
  useEffect(() => {
    if (totalAmount === 0 && items.length > 0) {
      const calculated = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      setTotalAmount(calculated);
    }
  }, [items, totalAmount]);

  const value: CartContextType = {
    items,
    totalAmount,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
