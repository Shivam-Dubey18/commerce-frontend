import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import { Product } from '../types/product.types';
import { formatPrice } from '../utils/helpers';
import './Checkout.css';

const Checkout = () => {
  const { items, totalAmount, refreshCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState('');
  const [products, setProducts] = useState<Record<number, Product>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
      return;
    }
    loadProducts();
  }, [items]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productPromises = items.map((item) =>
        productService.getProduct(item.product_id)
      );
      const productData = await Promise.all(productPromises);
      const productMap: Record<number, Product> = {};
      productData.forEach((product) => {
        productMap[product.id] = product;
      });
      setProducts(productMap);
    } catch (error) {
      console.error('Failed to load products:', error);
      setError('Failed to load product information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const orderItems = items.map((item) => {
        const product = products[item.product_id];
        if (!product) {
          throw new Error(`Product ${item.product_id} not found`);
        }
        return {
          product_id: item.product_id,
          quantity: item.quantity,
          version: product.version,
        };
      });

      const order = await orderService.createOrder({
        shipping_address: shippingAddress,
        items: orderItems,
      });

      // Clear cart
      await refreshCart();
      
      // Redirect to home with success message
      showToast(`Order placed successfully! Order ID: ${order.order_id}`, 'success');
      navigate('/');
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError(
          err.response?.data?.message ||
            'Product stock or version mismatch. Please refresh and try again.'
        );
      } else {
        setError('Failed to place order. Please try again.');
      }
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="checkout-loading">
        <p>Loading checkout...</p>
      </div>
    );
  }

  return (
    <div className="checkout">
      <h1>Checkout</h1>
      {error && <div className="error-message">{error}</div>}
      <div className="checkout-container">
        <form onSubmit={handleSubmit} className="checkout-form">
          <div className="form-section">
            <h2>Shipping Address</h2>
            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                required
                rows={4}
                placeholder="Enter your shipping address"
                className="address-input"
              />
            </div>
          </div>

          <div className="form-section">
            <h2>Order Review</h2>
            <div className="order-items">
              {items.map((item) => {
                const product = products[item.product_id];
                if (!product) return null;
                return (
                  <div key={item.product_id} className="order-item">
                    <div className="order-item-info">
                      <h4>{product.title}</h4>
                      <p>Quantity: {item.quantity}</p>
                      <p>Version: {product.version}</p>
                    </div>
                    <div className="order-item-price">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="order-total">
              <strong>Total: {formatPrice(totalAmount)}</strong>
            </div>
          </div>

          <button
            type="submit"
            className="submit-order-button"
            disabled={submitting || !shippingAddress.trim()}
          >
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
