import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Store, ShoppingBag, Package, Trash2, Edit3, 
  RefreshCw, ShieldAlert, Key, Mail, CheckCircle, PlusCircle, 
  Search, Save, X, Activity, Server, AlertCircle, ArrowUpRight 
} from 'lucide-react';
import { api } from '../api';

export default function AdminDashboard({ user, notify, health }) {
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'vendors', 'products', 'orders'

  // Data states
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');

  // Modals
  const [editingUser, setEditingUser] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  // Forms
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [vendorForm, setVendorForm] = useState({ name: '', email: '', street: '', city: '', country: '' });
  const [productForm, setProductForm] = useState({ name: '', category: '', price: '', quantity: '', vendorId: '' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [uRes, vRes, pRes, oRes] = await Promise.all([
        api.getAllUsers().catch(() => ({ success: false, data: [] })),
        api.getAllVendors().catch(() => ({ success: false, data: [] })),
        api.getProducts().catch(() => ({ success: false, data: [] })),
        api.getMyOrders().catch(() => ({ success: false, data: [] }))
      ]);

      if (uRes.success) setUsers(uRes.data);
      if (vRes.success) setVendors(vRes.data);
      if (pRes.success) setProducts(pRes.data);
      if (oRes.success) setOrders(oRes.data);
    } catch {
      notify('Failed to sync master admin data from microservices', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncAllServices = async () => {
    setSyncing(true);
    await loadAll();
    const h = await api.checkHealth();
    setTimeout(() => {
      setSyncing(false);
      notify(`Microservices cluster synced successfully. Gateway status: ${h.status}`);
    }, 600);
  };

  useEffect(() => {
    loadAll();
  }, []);

  // --- USER MUTATIONS ---
  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: userForm.name,
        email: userForm.email,
        role: userForm.role
      };
      if (userForm.password && userForm.password.trim().length > 0) {
        payload.password = userForm.password;
      }

      const res = await api.updateUser(editingUser.id, payload);
      if (res.success) {
        notify(`User #${editingUser.id} updated successfully!`);
        setEditingUser(null);
        loadAll();
      } else {
        notify(res.message || 'Failed to update user', 'error');
      }
    } catch {
      notify('User Service update failed', 'error');
    }
  };

  const handleDeleteUser = async (id, email) => {
    if (!window.confirm(`Permanently delete user "${email}" (ID #${id})?`)) return;
    try {
      const res = await api.deleteUser(id);
      if (res.success) {
        notify(`User #${id} purged successfully`);
        loadAll();
      } else {
        notify(res.message || 'Delete user failed', 'error');
      }
    } catch {
      notify('User delete error', 'error');
    }
  };

  // --- VENDOR MUTATIONS ---
  const handleSaveVendor = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: vendorForm.name,
        email: vendorForm.email,
        address: {
          street: vendorForm.street,
          city: vendorForm.city,
          country: vendorForm.country
        }
      };

      const res = await api.updateVendor(editingVendor.id, payload);
      if (res.success) {
        notify(`Vendor #${editingVendor.id} updated!`);
        setEditingVendor(null);
        loadAll();
      } else {
        notify(res.message || 'Failed to update vendor', 'error');
      }
    } catch {
      notify('Vendor Service update failed', 'error');
    }
  };

  const handleDeleteVendor = async (id, name) => {
    if (!window.confirm(`Permanently remove merchant "${name}" (ID #${id})?`)) return;
    try {
      const res = await api.deleteVendor(id);
      if (res.success) {
        notify(`Merchant #${id} removed`);
        loadAll();
      } else {
        notify(res.message || 'Delete merchant failed', 'error');
      }
    } catch {
      notify('Vendor delete error', 'error');
    }
  };

  // --- PRODUCT MUTATIONS ---
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: productForm.name,
        category: productForm.category,
        price: parseFloat(productForm.price),
        quantity: parseInt(productForm.quantity),
        vendorId: parseInt(productForm.vendorId)
      };

      const res = await api.updateProduct(editingProduct.id, payload);
      if (res.success) {
        notify(`Product #${editingProduct.id} modified!`);
        setEditingProduct(null);
        loadAll();
      } else {
        notify(res.message || 'Update failed', 'error');
      }
    } catch {
      notify('Product update error', 'error');
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete product "${name}" (ID #${id})?`)) return;
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        notify(`Product #${id} removed`);
        loadAll();
      } else {
        notify(res.message || 'Delete failed', 'error');
      }
    } catch {
      notify('Product delete error', 'error');
    }
  };

  // --- ORDER MUTATIONS ---
  const handleUpdateOrderStatus = async (id, status) => {
    try {
      const res = await api.updateOrderStatus(id, status);
      if (res.success) {
        notify(`Order #${id} marked as ${status}`);
        loadAll();
      } else {
        notify(res.message || 'Order update failed', 'error');
      }
    } catch {
      notify('Order status update failed', 'error');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm(`Purge Order #${id}?`)) return;
    try {
      const res = await api.deleteOrder(id);
      if (res.success) {
        notify(`Order #${id} purged`);
        loadAll();
      } else {
        notify(res.message || 'Delete failed', 'error');
      }
    } catch {
      notify('Order delete error', 'error');
    }
  };

  // Filtered lists
  const filteredUsers = users.filter(u => u.name?.toLowerCase().includes(filterQuery.toLowerCase()) || u.email?.toLowerCase().includes(filterQuery.toLowerCase()));
  const filteredVendors = vendors.filter(v => v.name?.toLowerCase().includes(filterQuery.toLowerCase()) || v.email?.toLowerCase().includes(filterQuery.toLowerCase()));
  const filteredProducts = products.filter(p => p.name?.toLowerCase().includes(filterQuery.toLowerCase()) || p.category?.toLowerCase().includes(filterQuery.toLowerCase()));
  const filteredOrders = orders.filter(o => o.productName?.toLowerCase().includes(filterQuery.toLowerCase()) || o.status?.toLowerCase().includes(filterQuery.toLowerCase()));

  return (
    <div style={{ maxWidth: '1360px', margin: '36px auto', padding: '0 24px' }}>
      
      {/* Top Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel" 
        style={{ padding: '30px 36px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>Master Admin Control Center</h1>
            <span className="badge badge-amber">ROOT SUPERUSER</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Unrestricted administrative authority across Users, Merchants, Catalog Products, and Orders.
          </p>
        </div>

        <button 
          className="btn-primary" 
          onClick={handleSyncAllServices}
          disabled={syncing}
        >
          <RefreshCw size={16} className={syncing ? 'spin' : ''} />
          {syncing ? 'Syncing Microservices...' : 'Sync All Services'}
        </button>
      </motion.div>

      {/* Metric Telemetry Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Registered Accounts</span>
            <span className="badge badge-blue"><Users size={12} /> Live</span>
          </div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: '#38bdf8' }}>{users.length}</div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Merchant Profiles</span>
            <span className="badge badge-purple"><Store size={12} /> Active</span>
          </div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: '#c084fc' }}>{vendors.length}</div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Catalog Items</span>
            <span className="badge badge-emerald"><Package size={12} /> Sync</span>
          </div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: '#34d399' }}>{products.length}</div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>System Orders</span>
            <span className="badge badge-amber"><ShoppingBag size={12} /> Verified</span>
          </div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: '#fbbf24' }}>{orders.length}</div>
        </div>
      </div>

      {/* Tabs & Search Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '10px', background: 'rgba(11, 17, 32, 0.6)', padding: '6px', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
          <button 
            className={activeTab === 'users' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} /> Users ({users.length})
          </button>
          <button 
            className={activeTab === 'vendors' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setActiveTab('vendors')}
          >
            <Store size={16} /> Merchants ({vendors.length})
          </button>
          <button 
            className={activeTab === 'products' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setActiveTab('products')}
          >
            <Package size={16} /> Catalog ({products.length})
          </button>
          <button 
            className={activeTab === 'orders' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingBag size={16} /> Orders ({orders.length})
          </button>
        </div>

        <div style={{ position: 'relative', width: '280px' }}>
          <input 
            type="text" 
            placeholder={`Filter ${activeTab}...`} 
            value={filterQuery} 
            onChange={e => setFilterQuery(e.target.value)} 
            style={{ paddingLeft: '38px' }}
          />
          <Search size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
      </div>

      {/* TAB CONTENT: USERS */}
      {activeTab === 'users' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Password</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td><span className="badge badge-blue">#{u.id}</span></td>
                  <td style={{ fontWeight: '700' }}>{u.name}</td>
                  <td style={{ color: '#38bdf8' }}>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'ADMIN' ? 'badge-amber' : u.role === 'VENDOR' ? 'badge-purple' : 'badge-blue'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '12px' }}>[BCrypt Protected]</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '7px 12px' }}
                        onClick={() => {
                          setEditingUser(u);
                          setUserForm({ name: u.name, email: u.email, password: '', role: u.role });
                        }}
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button 
                        className="btn-danger" 
                        style={{ padding: '7px 12px' }}
                        onClick={() => handleDeleteUser(u.id, u.email)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENT: VENDORS */}
      {activeTab === 'vendors' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <table className="modern-table">
            <thead>
              <tr>
                <th>Vendor ID</th>
                <th>Store / Company Name</th>
                <th>Email</th>
                <th>Physical Address</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map(v => (
                <tr key={v.id}>
                  <td><span className="badge badge-purple">#{v.id}</span></td>
                  <td style={{ fontWeight: '700' }}>{v.name}</td>
                  <td style={{ color: '#38bdf8' }}>{v.email}</td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    {v.address?.street ? `${v.address.street}, ${v.address.city}, ${v.address.country}` : 'Not Specified'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '7px 12px' }}
                        onClick={() => {
                          setEditingVendor(v);
                          setVendorForm({
                            name: v.name,
                            email: v.email,
                            street: v.address?.street || '',
                            city: v.address?.city || '',
                            country: v.address?.country || ''
                          });
                        }}
                      >
                        <Edit3 size={14} /> Edit Profile
                      </button>
                      <button 
                        className="btn-danger" 
                        style={{ padding: '7px 12px' }}
                        onClick={() => handleDeleteVendor(v.id, v.name)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENT: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <table className="modern-table">
            <thead>
              <tr>
                <th>Item ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Vendor ID</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(p => (
                <tr key={p.id}>
                  <td><span className="badge badge-emerald">#{p.id}</span></td>
                  <td style={{ fontWeight: '700' }}>{p.name}</td>
                  <td><span className="badge badge-purple">{p.category || 'General'}</span></td>
                  <td style={{ fontWeight: '700', color: '#f8fafc' }}>${p.price?.toFixed(2)}</td>
                  <td>
                    <span style={{ color: p.quantity > 0 ? '#34d399' : '#fb7185', fontWeight: '600' }}>
                      {p.quantity} units
                    </span>
                  </td>
                  <td><span className="badge badge-blue">Vendor #{p.vendorId}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '7px 12px' }}
                        onClick={() => {
                          setEditingProduct(p);
                          setProductForm({
                            name: p.name,
                            category: p.category || 'Electronics',
                            price: p.price,
                            quantity: p.quantity,
                            vendorId: p.vendorId
                          });
                        }}
                      >
                        <Edit3 size={14} /> Modify
                      </button>
                      <button 
                        className="btn-danger" 
                        style={{ padding: '7px 12px' }}
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENT: ORDERS */}
      {activeTab === 'orders' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <table className="modern-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Item Details</th>
                <th>Quantity</th>
                <th>Total Value</th>
                <th>Customer ID</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(o => (
                <tr key={o.id}>
                  <td><span className="badge badge-amber">#{o.id}</span></td>
                  <td style={{ fontWeight: '700' }}>{o.productName || `Product #${o.productId}`}</td>
                  <td>{o.quantity} unit(s)</td>
                  <td style={{ fontWeight: '800', color: '#38bdf8' }}>${o.totalPrice?.toFixed(2)}</td>
                  <td>User #{o.userId}</td>
                  <td>
                    <select 
                      value={o.status} 
                      onChange={e => handleUpdateOrderStatus(o.id, e.target.value)}
                      style={{ width: '130px', padding: '6px 10px', fontSize: '13px' }}
                    >
                      <option value="PLACED">PLACED</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn-danger" 
                      style={{ padding: '7px 12px' }}
                      onClick={() => handleDeleteOrder(o.id)}
                    >
                      <Trash2 size={14} /> Purge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- MODAL: EDIT USER --- */}
      <AnimatePresence>
        {editingUser && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
          }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel" 
              style={{ maxWidth: '480px', width: '100%', padding: '36px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Edit User #{editingUser.id}</h3>
                <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => setEditingUser(null)}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Name</label>
                  <input value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Email</label>
                  <input type="email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>
                    Reset Password (optional)
                  </label>
                  <input type="password" placeholder="Leave blank to keep current" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Role</label>
                  <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                    <option value="USER">USER</option>
                    <option value="VENDOR">VENDOR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingUser(null)}>Cancel</button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MODAL: EDIT VENDOR --- */}
      <AnimatePresence>
        {editingVendor && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
          }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel" 
              style={{ maxWidth: '480px', width: '100%', padding: '36px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Edit Merchant #{editingVendor.id}</h3>
                <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => setEditingVendor(null)}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveVendor} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Company / Store Name</label>
                  <input value={vendorForm.name} onChange={e => setVendorForm({...vendorForm, name: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Email</label>
                  <input type="email" value={vendorForm.email} onChange={e => setVendorForm({...vendorForm, email: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Street Address</label>
                  <input value={vendorForm.street} onChange={e => setVendorForm({...vendorForm, street: e.target.value})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>City</label>
                    <input value={vendorForm.city} onChange={e => setVendorForm({...vendorForm, city: e.target.value})} />
                  </div>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Country</label>
                    <input value={vendorForm.country} onChange={e => setVendorForm({...vendorForm, country: e.target.value})} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingVendor(null)}>Cancel</button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MODAL: EDIT PRODUCT --- */}
      <AnimatePresence>
        {editingProduct && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
          }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel" 
              style={{ maxWidth: '480px', width: '100%', padding: '36px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Modify Product #{editingProduct.id}</h3>
                <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => setEditingProduct(null)}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Product Name</label>
                  <input value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Category</label>
                  <input value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Price ($)</label>
                    <input type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} required />
                  </div>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Stock Units</label>
                    <input type="number" value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: e.target.value})} required />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Assigned Vendor ID</label>
                  <input type="number" value={productForm.vendorId} onChange={e => setProductForm({...productForm, vendorId: e.target.value})} required />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingProduct(null)}>Cancel</button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
