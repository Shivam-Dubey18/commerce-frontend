import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CartItem as CartItemType } from '../../types/cart.types';
import { Product } from '../../types/product.types';
import { productService } from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/helpers';
import './CartItem.css';

interface CartItemProps {
  item: CartItemType;
}

export const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { removeFromCart, updateQuantity } = useCart();
  const { showToast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(item.quantity);

  useEffect(() => {
    loadProduct();
  }, [item.product_id]);

  useEffect(() => {
    if (quantity !== item.quantity) {
      updateQuantity(item.product_id, quantity);
    }
  }, [quantity]);

  const loadProduct = async () => {
    try {
      const productData = await productService.getProduct(item.product_id);
      setProduct(productData);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (window.confirm('Remove this item from cart?')) {
      await removeFromCart(item.product_id);
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) return;
    if (product && newQuantity > product.stock_count) {
      showToast(`Only ${product.stock_count} items available`, 'warning');
      return;
    }
    setQuantity(newQuantity);
  };

  if (loading) {
    return <div className="cart-item-loading">Loading...</div>;
  }

  if (!product) {
    return null;
  }

  const subtotal = item.price * item.quantity;

  return (
    <div className="cart-item">
      <Link to={`/products/${product.id}`} className="cart-item-image-link">
        <img
          src={product.image_url || '/placeholder-image.jpg'}
          alt={product.title}
          className="cart-item-image"
        />
      </Link>
      <div className="cart-item-info">
        <Link to={`/products/${product.id}`} className="cart-item-title">
          {product.title}
        </Link>
        <p className="cart-item-category">{product.category}</p>
        <div className="cart-item-price">{formatPrice(item.price)}</div>
      </div>
      <div className="cart-item-quantity">
        <button
          onClick={() => handleQuantityChange(quantity - 1)}
          className="quantity-button"
        >
          -
        </button>
        <input
          type="number"
          value={quantity}
          onChange={(e) => handleQuantityChange(Number(e.target.value))}
          min="1"
          max={product.stock_count}
          className="quantity-input"
        />
        <button
          onClick={() => handleQuantityChange(quantity + 1)}
          className="quantity-button"
        >
          +
        </button>
      </div>
      <div className="cart-item-subtotal">{formatPrice(subtotal)}</div>
      <button onClick={handleRemove} className="remove-button">
        Remove
      </button>
    </div>
  );
};
