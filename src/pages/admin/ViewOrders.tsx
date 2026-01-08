import { useState, useEffect } from 'react';
import { Order, OrdersListResponse } from '../../types/order.types';
import { orderService } from '../../services/orderService';
import { useToast } from '../../context/ToastContext';
import { formatPrice, formatDate } from '../../utils/helpers';
import './ViewOrders.css';

// Valid status transitions - must match backend order model
const VALID_TRANSITIONS: Record<string, string[]> = {
  Pending: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

// Get valid next statuses for an order based on its current status
const getValidNextStatuses = (currentStatus: string): string[] => {
  return VALID_TRANSITIONS[currentStatus] || [];
};

const ViewOrders = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    loadOrders();
  }, [page]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response: OrdersListResponse = await orderService.getAllOrders(
        page,
        10
      );
      setOrders(response.data);
      setTotalPages(response.meta.total_pages);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      setUpdating(orderId);
      await orderService.updateOrderStatus(orderId, { status: newStatus });
      await loadOrders();
    } catch (error: any) {
      showToast(
        error.response?.data?.message || 'Failed to update order status',
        'error'
      );
      console.error(error);
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return <div className="orders-loading">Loading orders...</div>;
  }

  return (
    <div className="view-orders">
      <h2>All Orders</h2>
      {orders.length === 0 ? (
        <div className="orders-empty">No orders found</div>
      ) : (
        <>
          <div className="orders-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{formatPrice(order.total_amount)}</td>
                    <td>
                      <span className={`status-badge status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      {getValidNextStatuses(order.status).length > 0 ? (
                        <>
                          <select
                            value=""
                            onChange={(e) =>
                              handleStatusUpdate(order.id, e.target.value)
                            }
                            disabled={updating === order.id}
                            className="status-select"
                          >
                            <option value="" disabled>
                              Change status...
                            </option>
                            {getValidNextStatuses(order.status).map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          {updating === order.id && (
                            <span className="updating-indicator">Updating...</span>
                          )}
                        </>
                      ) : (
                        <span className="status-final">Final status</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="pagination-button"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="pagination-button"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ViewOrders;
