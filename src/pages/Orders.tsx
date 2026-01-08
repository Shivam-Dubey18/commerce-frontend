import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { Order } from '../types/order.types';
import { formatPrice, formatDate } from '../utils/helpers';
import './Orders.css';

const getStatusClass = (status: Order['status']): string => {
  switch (status) {
    case 'Pending':
      return 'status-pending';
    case 'Processing':
      return 'status-processing';
    case 'Shipped':
      return 'status-shipped';
    case 'Delivered':
      return 'status-delivered';
    case 'Cancelled':
      return 'status-cancelled';
    default:
      return '';
  }
};

const getStatusIcon = (status: Order['status']): string => {
  switch (status) {
    case 'Pending':
      return '⏳';
    case 'Processing':
      return '⚙️';
    case 'Shipped':
      return '🚚';
    case 'Delivered':
      return '✅';
    case 'Cancelled':
      return '❌';
    default:
      return '📦';
  }
};

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await orderService.getUserOrders();
      // Sort orders by date, most recent first
      const sortedOrders = [...response.data].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setOrders(sortedOrders);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Failed to load your orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleOrderDetails = (orderId: number) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  if (loading) {
    return (
      <div className="orders-loading">
        <div className="loading-spinner"></div>
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h1>My Orders</h1>
        <button onClick={loadOrders} className="refresh-button">
          ↻ Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {orders.length === 0 ? (
        <div className="no-orders">
          <div className="no-orders-icon">📦</div>
          <h2>No orders yet</h2>
          <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
          <Link to="/" className="shop-now-button">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div
                className="order-summary"
                onClick={() => toggleOrderDetails(order.id)}
              >
                <div className="order-main-info">
                  <div className="order-id">
                    <span className="label">Order #</span>
                    <span className="value">{order.id}</span>
                  </div>
                  <div className={`order-status ${getStatusClass(order.status)}`}>
                    <span className="status-icon">{getStatusIcon(order.status)}</span>
                    <span className="status-text">{order.status}</span>
                  </div>
                </div>
                <div className="order-meta">
                  <div className="order-date">
                    <span className="label">Placed on:</span>
                    <span className="value">{formatDate(order.created_at)}</span>
                  </div>
                  <div className="order-total">
                    <span className="label">Total:</span>
                    <span className="value">{formatPrice(order.total_amount)}</span>
                  </div>
                </div>
                <div className="expand-indicator">
                  {expandedOrder === order.id ? '▲' : '▼'}
                </div>
              </div>

              {expandedOrder === order.id && (
                <div className="order-details">
                  <div className="order-tracking">
                    <h3>Order Status Timeline</h3>
                    <div className="status-timeline">
                      <div className={`timeline-step ${['Pending', 'Processing', 'Shipped', 'Delivered'].includes(order.status) ? 'completed' : ''} ${order.status === 'Cancelled' ? 'cancelled' : ''}`}>
                        <div className="step-marker">1</div>
                        <div className="step-label">Pending</div>
                      </div>
                      <div className={`timeline-connector ${['Processing', 'Shipped', 'Delivered'].includes(order.status) ? 'completed' : ''}`}></div>
                      <div className={`timeline-step ${['Processing', 'Shipped', 'Delivered'].includes(order.status) ? 'completed' : ''} ${order.status === 'Cancelled' ? 'cancelled' : ''}`}>
                        <div className="step-marker">2</div>
                        <div className="step-label">Processing</div>
                      </div>
                      <div className={`timeline-connector ${['Shipped', 'Delivered'].includes(order.status) ? 'completed' : ''}`}></div>
                      <div className={`timeline-step ${['Shipped', 'Delivered'].includes(order.status) ? 'completed' : ''} ${order.status === 'Cancelled' ? 'cancelled' : ''}`}>
                        <div className="step-marker">3</div>
                        <div className="step-label">Shipped</div>
                      </div>
                      <div className={`timeline-connector ${order.status === 'Delivered' ? 'completed' : ''}`}></div>
                      <div className={`timeline-step ${order.status === 'Delivered' ? 'completed' : ''} ${order.status === 'Cancelled' ? 'cancelled' : ''}`}>
                        <div className="step-marker">4</div>
                        <div className="step-label">Delivered</div>
                      </div>
                    </div>
                    {order.status === 'Cancelled' && (
                      <div className="cancelled-notice">
                        This order has been cancelled.
                      </div>
                    )}
                  </div>

                  <div className="shipping-info">
                    <h3>Shipping Address</h3>
                    <p>{order.shipping_address}</p>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div className="order-items-section">
                      <h3>Items Ordered</h3>
                      <div className="order-items-list">
                        {order.items.map((item, index) => (
                          <div key={index} className="order-item-row">
                            <div className="item-info">
                              <Link to={`/products/${item.product_id}`} className="item-link">
                                {item.product?.title || `Product #${item.product_id}`}
                              </Link>
                              <span className="item-quantity">Qty: {item.quantity}</span>
                            </div>
                            <div className="item-price">
                              {formatPrice(item.price_at_purchase * item.quantity)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
