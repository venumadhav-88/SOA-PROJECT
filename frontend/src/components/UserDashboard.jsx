import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, ShoppingCart, RefreshCw, Package, Search, 
  Filter, CheckCircle, AlertCircle, ArrowRight, ShieldCheck, Tag 
} from 'lucide-react';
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
      notify('Failed to load marketplace catalog', 'error');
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
      notify('Failed to load order history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'browse') loadProducts();
    if (activeTab === 'orders') loadOrders();
  }, [activeTab]);

  const handleBuy = async (product) => {
    const qtyStr = prompt(`Checkout "${product.name}"\nEnter quantity to purchase (Available: ${product.quantity}):`, '1');
    if (!qtyStr) return;
    const qty = parseInt(qtyStr);
    if (isNaN(qty) || qty <= 0) {
      notify('Please enter a positive numeric quantity', 'error');
      return;
    }

    try {
      const res = await api.placeOrder({ productId: product.id, quantity: qty });
      if (res.success) {
        notify(`Order placed! Order ID #${res.data.id} • Total: $${res.data.totalPrice.toFixed(2)}`);
        loadProducts();
      } else {
        notify(res.message || 'Order could not be processed', 'error');
      }
    } catch {
      notify('Order processing error. Resilience4j circuit check failed.', 'error');
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '36px auto', padding: '0 24px' }}>
      
      {/* Top Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel" 
        style={{ padding: '30px 36px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>Customer Portal</h1>
            <span className="badge badge-blue">CUSTOMER PRIVILEGES</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Signed in as <strong style={{ color: '#f8fafc' }}>{user.email}</strong> • Real-time stock verification & order placement
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={activeTab === 'browse' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('browse')}
          >
            <ShoppingBag size={16} /> Marketplace Catalog
          </button>
          <button 
            className={activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingCart size={16} /> My Orders ({orders.length})
          </button>
        </div>
      </motion.div>

      {/* VIEW 1: PRODUCT MARKETPLACE */}
      {activeTab === 'browse' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {/* Search & Filter Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Active Marketplace Listings</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Transactional checkout backed by PostgreSQL stock management</p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: '240px' }}>
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                />
                <Search size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>

              <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '160px' }}>
                <option value="">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Home">Home & Kitchen</option>
                <option value="Books">Books</option>
              </select>

              <button className="btn-secondary" onClick={loadProducts}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
          </div>

          {/* Catalog Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>
              <RefreshCw size={24} className="spin" style={{ margin: '0 auto 12px', display: 'block' }} />
              Connecting to Product Microservice...
            </div>
          ) : products.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              <ShoppingBag size={48} color="var(--text-dim)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc', marginBottom: '8px' }}>No items match your criteria</h3>
              <p style={{ fontSize: '14px' }}>Try adjusting your search query or category filters.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '24px' }}>
              {products.map(p => (
                <div 
                  key={p.id} 
                  className="glass-panel" 
                  style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <span className="badge badge-purple">{p.category || 'General'}</span>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: p.quantity > 0 ? '#34d399' : '#fb7185' }}>
                        {p.quantity > 0 ? `${p.quantity} In Stock` : 'Out of Stock'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', lineHeight: 1.3 }}>{p.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.5, marginBottom: '24px' }}>
                      {p.description || 'Verified merchant item verified across MarketGrid.'}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#f8fafc' }}>
                          ${p.price?.toFixed(2)}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Merchant #{p.vendorId}</div>
                      </div>

                      <button 
                        className="btn-primary" 
                        disabled={p.quantity <= 0}
                        onClick={() => handleBuy(p)}
                      >
                        <ShoppingCart size={15} /> Instant Buy
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* VIEW 2: ORDER HISTORY */}
      {activeTab === 'orders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Your Verified Orders</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Persisted with ACID transactional boundaries and @OneToMany order line items</p>
            </div>

            <button className="btn-secondary" onClick={loadOrders}>
              <RefreshCw size={15} /> Refresh
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>
              Retrieving orders from Order Service...
            </div>
          ) : orders.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              <ShoppingCart size={48} color="var(--text-dim)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc', marginBottom: '8px' }}>No orders placed yet</h3>
              <p style={{ fontSize: '14px', marginBottom: '20px' }}>Explore the marketplace catalog and place your first order.</p>
              <button className="btn-primary" onClick={() => setActiveTab('browse')}>
                Browse Products
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(o => (
                <div key={o.id} className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Package size={22} color="#34d399" />
                      </div>
                      <div>
                        <div style={{ fontSize: '17px', fontWeight: '700' }}>Order #{o.id}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          Status: <span className="badge badge-emerald">{o.status}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '22px', fontWeight: '800', color: '#38bdf8' }}>
                        ${o.totalPrice?.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Verified Transaction</div>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(11, 17, 32, 0.7)', border: '1px solid var(--border-subtle)', padding: '16px 20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{o.productName || `Product #${o.productId}`}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quantity: {o.quantity} unit(s)</div>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '700' }}>
                      ${o.price?.toFixed(2)} / unit
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
