import React, { useState, useEffect } from 'react';
import { ShoppingBag, ShoppingCart, RefreshCw, CheckCircle, Package } from 'lucide-react';
import { api } from '../api';

export default function UserDashboard({ user, notify }) {
  const [activeTab, setActiveTab] = useState('browse');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts(search, category);
      if (res.success) setProducts(res.data);
      else if (Array.isArray(res)) setProducts(res);
    } catch {
      notify('Failed to load catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getMyOrders();
      if (res.success) setOrders(res.data);
    } catch {
      notify('Failed to load your orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'browse') loadProducts();
    if (activeTab === 'orders') loadOrders();
  }, [activeTab]);

  const handleBuy = async (product) => {
    const qtyStr = prompt(`Order "${product.name}"\nEnter quantity to purchase (Available: ${product.quantity}):`, '1');
    if (!qtyStr) return;
    const qty = parseInt(qtyStr);
    if (isNaN(qty) || qty <= 0) {
      notify('Please enter a valid positive quantity', 'error');
      return;
    }

    try {
      const res = await api.placeOrder({ productId: product.id, quantity: qty });
      if (res.success) {
        notify(`Success! Order #${res.data.id} placed for $${res.data.totalPrice.toFixed(2)}`);
        loadProducts();
      } else {
        notify(res.message || 'Order failed', 'error');
      }
    } catch {
      notify('Order service or Product circuit unavailable', 'error');
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 24px' }}>
      {/* Header Banner */}
      <div className="glass-card" style={{ padding: '28px 32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Customer Portal</h1>
            <span className="badge badge-blue">USER DASHBOARD</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Logged in as <strong style={{ color: '#f8fafc' }}>{user.email}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={activeTab === 'browse' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('browse')}
          >
            <ShoppingBag size={16} /> Product Marketplace
          </button>
          <button 
            className={activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingCart size={16} /> My Orders ({orders.length})
          </button>
        </div>
      </div>

      {/* VIEW 1: PRODUCT MARKETPLACE */}
      {activeTab === 'browse' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Verified Catalog</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Transactional orders with automatic real-time stock deduction</p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                placeholder="Search products..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: '220px' }}
              />
              <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '160px' }}>
                <option value="">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Home">Home & Kitchen</option>
                <option value="Books">Books</option>
              </select>
              <button className="btn-secondary" onClick={loadProducts}>
                <RefreshCw size={15} /> Search
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading catalog...</div>
          ) : products.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No products found matching your search.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {products.map(p => (
                <div key={p.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span className="badge badge-purple">{p.category || 'General'}</span>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: p.quantity > 0 ? '#10b981' : '#f43f5e' }}>
                        {p.quantity > 0 ? `${p.quantity} Available` : 'Out of Stock'}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>{p.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.5, marginBottom: '20px' }}>
                      {p.description || 'Verified merchant item.'}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '24px', fontWeight: '800', color: '#f8fafc' }}>
                        ${p.price?.toFixed(2)}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Merchant #{p.vendorId}</span>
                    </div>

                    <button 
                      className="btn-primary" 
                      style={{ width: '100%' }}
                      disabled={p.quantity <= 0}
                      onClick={() => handleBuy(p)}
                    >
                      <ShoppingCart size={16} /> Instant Checkout
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: ORDERS */}
      {activeTab === 'orders' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Order History & Invoices</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Persisted through PostgreSQL Order Service with @OneToMany Line Items</p>
            </div>
            <button className="btn-secondary" onClick={loadOrders}>
              <RefreshCw size={15} /> Refresh Orders
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No orders placed yet. Explore the marketplace above to place your first order.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(o => (
                <div key={o.id} className="glass-card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '10px', borderRadius: '10px' }}>
                        <Package size={22} color="#10b981" />
                      </div>
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: '700' }}>Order #{o.id}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Status: <span style={{ color: '#10b981', fontWeight: '600' }}>{o.status}</span></div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '20px', fontWeight: '800', color: '#38bdf8' }}>
                        ${o.totalPrice?.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Tax & Delivery Included</div>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(13, 18, 30, 0.6)', padding: '14px 18px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{o.productName || `Product ID #${o.productId}`}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quantity: {o.quantity} unit(s)</div>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600' }}>
                      ${o.price?.toFixed(2)} / unit
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
