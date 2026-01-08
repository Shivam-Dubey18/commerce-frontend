import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { CartItem } from '../components/cart/CartItem';
import { CartSummary } from '../components/cart/CartSummary';
import './Cart.css';

const Cart = () => {
  const { items, loading } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="cart-loading">
        <p>Loading cart...</p>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1>Shopping Cart</h1>
      {items.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is empty</p>
          <button onClick={() => navigate('/')} className="shop-button">
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-items">
            {items.map((item) => (
              <CartItem key={item.product_id} item={item} />
            ))}
          </div>
          <CartSummary onCheckout={handleCheckout} />
        </div>
      )}
    </div>
  );
};

export default Cart;
