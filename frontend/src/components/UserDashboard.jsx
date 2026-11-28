import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, ShoppingCart, RefreshCw, Package, Search, 
  CheckCircle, AlertCircle, ArrowRight, ShieldCheck, Tag, Plus, Minus
} from 'lucide-react';
import { api } from '../api';
import Modal from './ui/Modal';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';

export default function UserDashboard({ user, notify }) {
  const [activeTab, setActiveTab] = useState('browse');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  // Pagination states
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Order modal state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQty, setOrderQty] = useState(1);
  const [ordering, setOrdering] = useState(false);

  const loadProducts = async (query = search, cat = category) => {
    setLoading(true);
    try {
      const res = await api.getProducts(query, cat);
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

  const handleOpenBuyModal = (product) => {
    setSelectedProduct(product);
    setOrderQty(1);
  };

  const handleConfirmOrder = async () => {
    if (!selectedProduct) return;
    if (orderQty <= 0 || orderQty > selectedProduct.quantity) {
      notify(`Quantity must be between 1 and ${selectedProduct.quantity}`, 'error');
      return;
    }

    setOrdering(true);
    try {
      const res = await api.placeOrder({ productId: selectedProduct.id, quantity: orderQty });
      if (res.success) {
        notify(`Order placed! Order ID #${res.data.id} • Total: $${res.data.totalPrice.toFixed(2)}`);
        setSelectedProduct(null);
        loadProducts();
      } else {
        notify(res.message || 'Order could not be processed', 'error');
      }
    } catch {
      notify('Order processing error. Resilience4j circuit check failed.', 'error');
    } finally {
      setOrdering(false);
    }
  };

  // Filter & Paginate
  const pagedProducts = products.slice((page - 1) * pageSize, page * pageSize);

  // Compute stats
  const totalSpent = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);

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
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>Customer Portal</h1>
            <span className="badge badge-blue">CUSTOMER PRIVILEGES</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Signed in as <strong style={{ color: 'var(--text-primary)' }}>{user.email}</strong> • Real-time stock verification & order placement
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={activeTab === 'browse' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('browse')}
          >
            <ShoppingBag size={16} /> Marketplace ({products.length})
          </button>
          <button 
            className={activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingCart size={16} /> My Orders ({orders.length})
          </button>
        </div>
      </motion.div>

      {/* Stats Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div className="stat-card">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Total Orders Placed</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>{orders.length}</span>
        </div>
        <div className="stat-card">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Lifetime Purchases</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--blue-400)' }}>${totalSpent.toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Catalog Availability</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--emerald-400)' }}>{products.filter(p => p.quantity > 0).length} in stock</span>
        </div>
      </div>

      {/* VIEW 1: PRODUCT MARKETPLACE */}
      {activeTab === 'browse' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {/* Search & Filter Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800 }}>Marketplace Catalog</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Transactional checkout backed by PostgreSQL stock management</p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <SearchBar 
                value={search} 
                onChange={setSearch} 
                onSearch={(q) => { setPage(1); loadProducts(q, category); }} 
                placeholder="Search catalog..." 
              />

              <select 
                value={category} 
                onChange={e => { 
                  setCategory(e.target.value); 
                  setPage(1); 
                  loadProducts(search, e.target.value); 
                }} 
                style={{ width: '160px' }}
              >
                <option value="">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Home">Home & Kitchen</option>
                <option value="Books">Books</option>
              </select>

              <button className="btn-secondary" onClick={() => loadProducts(search, category)}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
          </div>

          {/* Catalog Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-secondary)' }}>
              <RefreshCw size={24} className="spin" style={{ margin: '0 auto 12px', display: 'block' }} />
              Connecting to Product Microservice...
            </div>
          ) : products.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
              <ShoppingBag size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>No items match your criteria</h3>
              <p style={{ fontSize: '14px' }}>Try adjusting your search query or category filters.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '22px' }}>
                {pagedProducts.map(p => (
                  <div 
                    key={p.id} 
                    className="glass-panel" 
                    style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <span className="badge badge-violet">{p.category || 'General'}</span>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: p.quantity > 0 ? 'var(--emerald-400)' : 'var(--rose-400)' }}>
                          {p.quantity > 0 ? `${p.quantity} In Stock` : 'Out of Stock'}
                        </span>
                      </div>

                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, marginBottom: '8px', lineHeight: 1.3 }}>{p.name}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5, marginBottom: '24px' }}>
                        {p.description || 'Verified merchant item listed across MarketGrid.'}
                      </p>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
                            ${p.price?.toFixed(2)}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Merchant #{p.vendorId}</div>
                        </div>

                        <button 
                          className="btn-primary" 
                          disabled={p.quantity <= 0}
                          onClick={() => handleOpenBuyModal(p)}
                        >
                          <ShoppingCart size={15} /> Instant Buy
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <Pagination 
                page={page} 
                totalItems={products.length} 
                pageSize={pageSize} 
                onChange={setPage} 
              />
            </>
          )}
        </motion.div>
      )}

      {/* VIEW 2: ORDER HISTORY */}
      {activeTab === 'orders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800 }}>Verified Orders</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Persisted with ACID transactional boundaries and @OneToMany order line items</p>
            </div>

            <button className="btn-secondary" onClick={loadOrders}>
              <RefreshCw size={15} /> Refresh
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-secondary)' }}>
              Retrieving orders from Order Service...
            </div>
          ) : orders.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
              <ShoppingCart size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>No orders placed yet</h3>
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
                      <div style={{ width: '42px', height: '42px', borderRadius: 'var(--r-md)', background: 'rgba(16, 185, 129, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Package size={22} color="var(--emerald-400)" />
                      </div>
                      <div>
                        <div style={{ fontSize: '17px', fontWeight: 700 }}>Order #{o.id}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Status: <span className="badge badge-emerald">{o.status}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--blue-400)' }}>
                        ${o.totalPrice?.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Verified Transaction</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', padding: '16px 20px', borderRadius: 'var(--r-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>{o.productName || `Product #${o.productId}`}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Quantity: {o.quantity} unit(s)</div>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>
                      ${o.price?.toFixed(2)} / unit
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ORDER CONFIRMATION MODAL */}
      <Modal 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        title="Checkout Product"
        subtitle={`Completing purchase for ${selectedProduct?.name}`}
        size="sm"
      >
        {selectedProduct && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Price per unit:</span>
                <strong style={{ color: 'var(--text-primary)' }}>${selectedProduct.price?.toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Units available:</span>
                <span style={{ color: 'var(--emerald-400)', fontWeight: 600 }}>{selectedProduct.quantity} units</span>
              </div>
            </div>

            {/* Stepper */}
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Select Purchase Quantity
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setOrderQty(Math.max(1, orderQty - 1))}
                  disabled={orderQty <= 1}
                  style={{ padding: '10px 14px' }}
                >
                  <Minus size={16} />
                </button>
                <input 
                  type="number" 
                  value={orderQty} 
                  onChange={e => {
                    const val = parseInt(e.target.value) || 1;
                    setOrderQty(Math.min(selectedProduct.quantity, Math.max(1, val)));
                  }}
                  style={{ textAlign: 'center', fontWeight: 700, fontSize: '16px' }}
                  min="1"
                  max={selectedProduct.quantity}
                />
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setOrderQty(Math.min(selectedProduct.quantity, orderQty + 1))}
                  disabled={orderQty >= selectedProduct.quantity}
                  style={{ padding: '10px 14px' }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Total preview */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-faint)' }}>
              <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Order Total:</span>
              <span style={{ fontSize: '24px', fontWeight: 800, color: 'var(--blue-400)' }}>
                ${(selectedProduct.price * orderQty).toFixed(2)}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={() => setSelectedProduct(null)} 
                disabled={ordering}
                style={{ flex: 1, padding: '12px' }}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn-primary" 
                onClick={handleConfirmOrder} 
                disabled={ordering}
                style={{ flex: 2, padding: '12px' }}
              >
                {ordering ? 'Placing Order...' : 'Confirm Order'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
