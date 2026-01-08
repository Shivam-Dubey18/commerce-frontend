import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/helpers';
import './CartSummary.css';

interface CartSummaryProps {
  onCheckout: () => void;
}

export const CartSummary: React.FC<CartSummaryProps> = ({ onCheckout }) => {
  const { totalAmount, items } = useCart();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-summary">
      <h3>Order Summary</h3>
      <div className="summary-row">
        <span>Items ({itemCount})</span>
        <span>{formatPrice(totalAmount)}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span>Free</span>
      </div>
      <div className="summary-divider"></div>
      <div className="summary-row total">
        <span>Total</span>
        <span>{formatPrice(totalAmount)}</span>
      </div>
      <button onClick={onCheckout} className="checkout-button" disabled={items.length === 0}>
        Proceed to Checkout
      </button>
    </div>
  );
};
