import { useState } from 'react';
import CreateProduct from './CreateProduct';
import MyProducts from './MyProducts';
import ViewOrders from './ViewOrders';
import './AdminPortal.css';

const AdminPortal = () => {
  const [activeTab, setActiveTab] = useState<'my-products' | 'create-product' | 'orders'>('my-products');

  return (
    <div className="admin-portal">
      <h1>Admin Portal</h1>
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'my-products' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-products')}
        >
          My Products
        </button>
        <button
          className={`admin-tab ${activeTab === 'create-product' ? 'active' : ''}`}
          onClick={() => setActiveTab('create-product')}
        >
          Create Product
        </button>
        <button
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          View Orders
        </button>
      </div>
      <div className="admin-content">
        {activeTab === 'my-products' && <MyProducts />}
        {activeTab === 'create-product' && <CreateProduct />}
        {activeTab === 'orders' && <ViewOrders />}
      </div>
    </div>
  );
};

export default AdminPortal;
