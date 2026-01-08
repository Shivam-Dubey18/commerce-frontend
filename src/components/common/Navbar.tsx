import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

export const Navbar = () => {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cartItemCount = items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <h1>E-Commerce</h1>
        </Link>
        
        <div className="navbar-links">
          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <Link to="/admin" className="nav-link">
                  Admin Portal
                </Link>
              ) : (
                <>
                  <Link to="/orders" className="nav-link">
                    My Orders
                  </Link>
                  <Link to="/cart" className="nav-link">
                    Cart {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
                  </Link>
                </>
              )}
              <span className="nav-user">Hello, {user?.full_name}</span>
              <button onClick={handleLogout} className="nav-button">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-link">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
