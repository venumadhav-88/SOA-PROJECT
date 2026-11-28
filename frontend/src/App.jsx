import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Store, Users, ShieldCheck, Activity, LogIn, LogOut, 
  PlusCircle, RefreshCw, Trash2, Edit3, ShoppingCart, CheckCircle, AlertTriangle 
} from 'lucide-react';
import { api } from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState('products');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('mg_token') || '');
  const [health, setHealth] = useState({ status: 'CHECKING' });
  const [notification, setNotification] = useState(null);

  // Data states
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Search/Filters
  const [searchProduct, setSearchProduct] = useState('');
  const [searchCategory, setSearchCategory] = useState('');

  // Forms
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '', role: 'USER' });
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
  const [newVendor, setNewVendor] = useState({ name: '', street: '', city: '', country: '' });
  const [editingProduct, setEditingProduct] = useState(null);

  const notify = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const decodeToken = (t) => {
    if (!t) return null;
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      return { email: payload.sub, role: payload.role };
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (token) {
      setUser(decodeToken(token));
    } else {
      setUser(null);
    }
  }, [token]);

  // Periodic Health Check
  useEffect(() => {
    const fetchHealth = async () => {
      const h = await api.checkHealth();
      setHealth(h);
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  // Load Products
  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts(searchProduct, searchCategory);
      if (res.success) setProducts(res.data);
      else if (Array.isArray(res)) setProducts(res);
    } catch {
      notify('Failed to connect to Gateway or Product service', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Load Orders
  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.getMyOrders();
      if (res.success) setOrders(res.data);
    } catch {
      notify('Failed to fetch orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Load Vendors (Admin)
  const loadVendors = async () => {
    if (!user || user.role !== 'ADMIN') return;
    setLoading(true);
    try {
      const res = await api.getAllVendors();
      if (res.success) setVendors(res.data);
    } catch {
      notify('Failed to fetch vendors', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'products') loadProducts();
    if (activeTab === 'orders') loadOrders();
    if (activeTab === 'vendors') loadVendors();
  }, [activeTab, user]);

  // Auth Handler
  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isLoginMode) {
        const res = await api.login({ email: authForm.email, password: authForm.password });
        if (res.success && res.data?.token) {
          localStorage.setItem('mg_token', res.data.token);
          setToken(res.data.token);
          notify('Logged in successfully!');
        } else {
          notify(res.message || 'Login failed', 'error');
        }
      } else {
        const res = await api.signup({
          name: authForm.name,
          email: authForm.email,
          password: authForm.password,
          role: authForm.role
        });
        if (res.success) {
          notify('Account registered! You can now log in.');
          setIsLoginMode(true);
        } else {
          notify(res.message || 'Registration failed', 'error');
        }
      }
    } catch {
      notify('Authentication service unreachable', 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mg_token');
    setToken('');
    setUser(null);
    notify('Logged out successfully');
  };

  // Create/Update Product
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const res = await api.updateProduct(editingProduct.id, {
          name: newProduct.name,
          description: newProduct.description,
          category: newProduct.category,
          price: parseFloat(newProduct.price),
          quantity: parseInt(newProduct.quantity)
        });
        if (res.success) {
          notify('Product updated successfully!');
          setEditingProduct(null);
          loadProducts();
        } else {
          notify(res.message || 'Update failed', 'error');
        }
      } else {
        const res = await api.createProduct({
          name: newProduct.name,
          description: newProduct.description,
          category: newProduct.category,
          price: parseFloat(newProduct.price),
          quantity: parseInt(newProduct.quantity)
        });
        if (res.success) {
          notify('Product added to catalog!');
          setNewProduct({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
          loadProducts();
        } else {
          notify(res.message || 'Failed to add product', 'error');
        }
      }
    } catch {
      notify('Product service request error', 'error');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        notify('Product deleted');
        loadProducts();
      } else {
        notify(res.message || 'Could not delete product', 'error');
      }
    } catch {
      notify('Product deletion failed', 'error');
    }
  };

  // Place Order
  const handlePlaceOrder = async (productId) => {
    if (!user) {
      notify('Please log in with a USER account to place orders', 'error');
      setActiveTab('auth');
      return;
    }
    const qtyStr = prompt('Enter quantity to purchase:', '1');
    if (!qtyStr) return;
    const qty = parseInt(qtyStr);
    if (isNaN(qty) || qty <= 0) {
      notify('Please enter a valid quantity', 'error');
      return;
    }

    try {
      const res = await api.placeOrder({ productId, quantity: qty });
      if (res.success) {
        notify(`Order placed! Order ID #${res.data.id}`);
        loadProducts();
        if (activeTab === 'orders') loadOrders();
      } else {
        notify(res.message || 'Failed to place order', 'error');
      }
    } catch {
      notify('Order service or Product circuit unavailable', 'error');
    }
  };

  // Create Vendor Profile
  const handleCreateVendor = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createVendorProfile({
        name: newVendor.name,
        address: {
          street: newVendor.street,
          city: newVendor.city,
          country: newVendor.country
        }
      });
      if (res.success) {
        notify('Vendor profile created successfully!');
        setNewVendor({ name: '', street: '', city: '', country: '' });
      } else {
        notify(res.message || 'Failed to register vendor profile', 'error');
      }
    } catch {
      notify('Vendor registration failed', 'error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <nav className="glass-nav" style={{ padding: '14px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)', padding: '8px', borderRadius: '10px', display: 'flex' }}>
            <ShoppingBag size={24} color="#0f172a" />
          </div>
          <div>
            <span style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.5px', color: '#f8fafc' }}>
              Market<span style={{ color: '#38bdf8' }}>Grid</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#94a3b8' }}>
              <span style={{ 
                width: 8, height: 8, borderRadius: '50%', 
                backgroundColor: health.status === 'UP' ? '#22c55e' : '#ef4444' 
              }}></span>
              Gateway: {health.status || 'OFFLINE'} (:8089)
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px' }}>
          <button 
            className={activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('products')}
          >
            <ShoppingBag size={16} /> Products
          </button>
          
          {user && (
            <button 
              className={activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingCart size={16} /> My Orders
            </button>
          )}

          {user?.role === 'VENDOR' && (
            <button 
              className={activeTab === 'vendor' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setActiveTab('vendor')}
            >
              <Store size={16} /> Vendor Space
            </button>
          )}

          {user?.role === 'ADMIN' && (
            <button 
              className={activeTab === 'vendors' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setActiveTab('vendors')}
            >
              <Users size={16} /> Admin Portal
            </button>
          )}
        </div>

        {/* User Status / Login Button */}
        <div>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: '600' }}>{user.email}</div>
                <div style={{ fontSize: '11px', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {user.role}
                </div>
              </div>
              <button className="btn-secondary" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setActiveTab('auth')}>
              <LogIn size={16} /> Login / Signup
            </button>
          )}
        </div>
      </nav>

      {/* Floating Notification */}
      {notification && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 100,
          background: notification.type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(34, 197, 94, 0.95)',
          color: 'white', padding: '12px 20px', borderRadius: '10px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: '8px',
          backdropFilter: 'blur(8px)', animation: 'fadeIn 0.2s ease-out'
        }}>
          {notification.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
          <span style={{ fontSize: '14px', fontWeight: '500' }}>{notification.message}</span>
        </div>
      )}

      {/* Main Container */}
      <main style={{ maxWidth: '1200px', width: '100%', margin: '32px auto', padding: '0 24px', flex: 1 }}>

        {/* TAB 1: PRODUCT CATALOG */}
        {activeTab === 'products' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: '700' }}>Product Catalog</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  Browse available products across vendors or manage your listings.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input 
                  type="text" 
                  placeholder="Search product..." 
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  style={{ width: '220px' }}
                />
                <button className="btn-secondary" onClick={loadProducts}>
                  <RefreshCw size={16} /> Search
                </button>
              </div>
            </div>

            {/* Vendor Form: Add/Edit Product */}
            {user?.role === 'VENDOR' && (
              <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <PlusCircle size={18} color="#38bdf8" />
                  {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Create New Product Listing'}
                </h3>
                <form onSubmit={handleSaveProduct} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                  <input 
                    placeholder="Product Name" 
                    value={newProduct.name} 
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})} 
                    required 
                  />
                  <input 
                    placeholder="Category (e.g. Electronics)" 
                    value={newProduct.category} 
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})} 
                  />
                  <input 
                    type="number" 
                    step="0.01" 
                    placeholder="Price ($)" 
                    value={newProduct.price} 
                    onChange={e => setNewProduct({...newProduct, price: e.target.value})} 
                    required 
                  />
                  <input 
                    type="number" 
                    placeholder="Stock Quantity" 
                    value={newProduct.quantity} 
                    onChange={e => setNewProduct({...newProduct, quantity: e.target.value})} 
                    required 
                  />
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    {editingProduct && (
                      <button type="button" className="btn-secondary" onClick={() => { setEditingProduct(null); setNewProduct({ name: '', description: '', category: 'Electronics', price: '', quantity: '' }); }}>
                        Cancel
                      </button>
                    )}
                    <button type="submit" className="btn-primary">
                      {editingProduct ? 'Save Changes' : 'Publish Product'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Product Cards Grid */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-secondary)' }}>Loading catalog...</div>
            ) : products.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                No products found in the catalog.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {products.map(p => (
                  <div key={p.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', textTransform: 'uppercase', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', padding: '3px 8px', borderRadius: '6px', fontWeight: '600' }}>
                          {p.category || 'General'}
                        </span>
                        <span style={{ fontSize: '12px', color: p.quantity > 0 ? '#22c55e' : '#ef4444' }}>
                          {p.quantity > 0 ? `${p.quantity} in stock` : 'Out of Stock'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '6px' }}>{p.name}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
                        {p.description || 'Verified MarketGrid listing from licensed vendor.'}
                      </p>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <span style={{ fontSize: '22px', fontWeight: '700', color: '#f8fafc' }}>
                          ${p.price.toFixed(2)}
                        </span>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>Vendor #{p.vendorId}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        {user?.role === 'VENDOR' ? (
                          <>
                            <button 
                              className="btn-secondary" 
                              style={{ flex: 1 }}
                              onClick={() => {
                                setEditingProduct(p);
                                setNewProduct({ name: p.name, description: p.description || '', category: p.category || '', price: p.price, quantity: p.quantity });
                              }}
                            >
                              <Edit3 size={15} /> Edit
                            </button>
                            <button 
                              className="btn-danger" 
                              onClick={() => handleDeleteProduct(p.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        ) : (
                          <button 
                            className="btn-primary" 
                            style={{ width: '100%' }}
                            disabled={p.quantity <= 0}
                            onClick={() => handlePlaceOrder(p.id)}
                          >
                            <ShoppingCart size={16} /> Purchase Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AUTHENTICATION */}
        {activeTab === 'auth' && (
          <div className="animate-fade-in" style={{ maxWidth: '420px', margin: '40px auto' }}>
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <ShieldCheck size={40} color="#38bdf8" style={{ marginBottom: '8px' }} />
                <h2 style={{ fontSize: '22px', fontWeight: '700' }}>
                  {isLoginMode ? 'Sign In to MarketGrid' : 'Create an Account'}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  Role-based JWT authentication through API Gateway.
                </p>
              </div>

              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {!isLoginMode && (
                  <>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Full Name</label>
                      <input 
                        type="text" 
                        placeholder="John Doe" 
                        value={authForm.name} 
                        onChange={e => setAuthForm({...authForm, name: e.target.value})} 
                        required 
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Select Role</label>
                      <select 
                        value={authForm.role} 
                        onChange={e => setAuthForm({...authForm, role: e.target.value})}
                      >
                        <option value="USER">Customer (USER)</option>
                        <option value="VENDOR">Merchant (VENDOR)</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Email Address</label>
                  <input 
                    type="email" 
                    placeholder="user@example.com" 
                    value={authForm.email} 
                    onChange={e => setAuthForm({...authForm, email: e.target.value})} 
                    required 
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    value={authForm.password} 
                    onChange={e => setAuthForm({...authForm, password: e.target.value})} 
                    required 
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                  {isLoginMode ? 'Login' : 'Create Account'}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                {isLoginMode ? "Don't have an account? " : "Already registered? "}
                <span 
                  style={{ color: '#38bdf8', cursor: 'pointer', fontWeight: '600' }}
                  onClick={() => setIsLoginMode(!isLoginMode)}
                >
                  {isLoginMode ? 'Sign up' : 'Login'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {activeTab === 'orders' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: '700' }}>Your Orders</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  Orders verified and persisted across the order-service.
                </p>
              </div>
              <button className="btn-secondary" onClick={loadOrders}>
                <RefreshCw size={16} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-secondary)' }}>Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                You have not placed any orders yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {orders.map(o => (
                  <div key={o.id} className="glass-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div>
                        <span style={{ fontSize: '16px', fontWeight: '700' }}>Order #{o.id}</span>
                        <span style={{ marginLeft: '12px', fontSize: '12px', background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', padding: '3px 8px', borderRadius: '4px', fontWeight: '600' }}>
                          {o.status}
                        </span>
                      </div>
                      <span style={{ fontSize: '18px', fontWeight: '700', color: '#38bdf8' }}>
                        Total: ${o.totalPrice?.toFixed(2)}
                      </span>
                    </div>

                    <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '14px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                        Item: {o.productName || `Product #${o.productId}`}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        <span>Quantity: {o.quantity} unit(s)</span>
                        <span>Unit Price: ${o.price?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VENDOR SPACE */}
        {activeTab === 'vendor' && user?.role === 'VENDOR' && (
          <div className="animate-fade-in" style={{ maxWidth: '640px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Vendor Profile Configuration</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  Configure your company identity and address for merchant operations.
                </p>
              </div>

              <form onSubmit={handleCreateVendor} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Company / Store Name</label>
                  <input 
                    placeholder="e.g. Apex Global Supplies" 
                    value={newVendor.name} 
                    onChange={e => setNewVendor({...newVendor, name: e.target.value})} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Street Address</label>
                  <input 
                    placeholder="100 Tech Blvd" 
                    value={newVendor.street} 
                    onChange={e => setNewVendor({...newVendor, street: e.target.value})} 
                    required 
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>City</label>
                    <input 
                      placeholder="San Francisco" 
                      value={newVendor.city} 
                      onChange={e => setNewVendor({...newVendor, city: e.target.value})} 
                      required 
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Country</label>
                    <input 
                      placeholder="United States" 
                      value={newVendor.country} 
                      onChange={e => setNewVendor({...newVendor, country: e.target.value})} 
                      required 
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                  Register / Update Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: ADMIN PORTAL */}
        {activeTab === 'vendors' && user?.role === 'ADMIN' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: '700' }}>Admin Portal — Vendor Directory</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  Supervise all registered vendor accounts across the platform.
                </p>
              </div>
              <button className="btn-secondary" onClick={loadVendors}>
                <RefreshCw size={16} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-secondary)' }}>Loading vendors...</div>
            ) : vendors.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                No registered vendors found.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                {vendors.map(v => (
                  <div key={v.id} className="glass-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: '600' }}>{v.name}</h3>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>ID: #{v.id}</span>
                    </div>
                    <p style={{ color: '#38bdf8', fontSize: '13px', marginBottom: '12px' }}>{v.email}</p>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                      <div>{v.address?.street}</div>
                      <div>{v.address?.city}, {v.address?.country}</div>
                    </div>
                    <button 
                      className="btn-danger" 
                      style={{ width: '100%' }}
                      onClick={async () => {
                        if (window.confirm(`Delete vendor ${v.name}?`)) {
                          const res = await api.deleteVendor(v.id);
                          if (res.success) {
                            notify('Vendor profile deleted');
                            loadVendors();
                          }
                        }
                      }}
                    >
                      <Trash2 size={16} /> Remove Vendor
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '20px 32px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
        MarketGrid SOA Microservices Platform • Spring Cloud Gateway :8089 • Eureka :8761 • PostgreSQL 16
      </footer>
    </div>
  );
}
