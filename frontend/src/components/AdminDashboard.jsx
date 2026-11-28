import React, { useState, useEffect } from 'react';
import { 
  Users, Store, ShoppingBag, Package, Trash2, Edit3, 
  RefreshCw, ShieldAlert, Key, Mail, CheckCircle, PlusCircle, Search, Save, X 
} from 'lucide-react';
import { api } from '../api';

export default function AdminDashboard({ user, notify, health }) {
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'vendors', 'products', 'orders'

  // Data collections
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Edit Modals / States
  const [editingUser, setEditingUser] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form states for edits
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

  useEffect(() => {
    loadAll();
  }, []);

  // --- USER ACTIONS ---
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

  // --- VENDOR ACTIONS ---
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
        notify(`Vendor #${editingVendor.id} updated successfully!`);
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
    if (!window.confirm(`Permanently delete merchant "${name}" (ID #${id})?`)) return;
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

  // --- PRODUCT ACTIONS ---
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
        notify(`Product #${editingProduct.id} updated!`);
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
        notify(`Product #${id} removed from catalog`);
        loadAll();
      } else {
        notify(res.message || 'Delete failed', 'error');
      }
    } catch {
      notify('Product delete error', 'error');
    }
  };

  // --- ORDER ACTIONS ---
  const handleUpdateOrderStatus = async (id, status) => {
    try {
      const res = await api.updateOrderStatus(id, status);
      if (res.success) {
        notify(`Order #${id} status changed to ${status}`);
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

  return (
    <div className="fade-in" style={{ maxWidth: '1300px', margin: '30px auto', padding: '0 24px' }}>
      {/* Super Admin Top Banner */}
      <div className="glass-card" style={{ padding: '28px 36px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Master Admin Control Center</h1>
            <span className="badge badge-amber">ROOT SUPERUSER</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Unrestricted administrative authority across Users, Merchants, Products, and System Orders.
          </p>
        </div>

        <button className="btn-secondary" onClick={loadAll}>
          <RefreshCw size={16} /> Sync All Services
        </button>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px', marginBottom: '28px' }}>
        <div className="glass-card" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Registered Accounts</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#38bdf8' }}>{users.length}</div>
        </div>
        <div className="glass-card" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Merchant Profiles</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#c084fc' }}>{vendors.length}</div>
        </div>
        <div className="glass-card" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Catalog Items</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#34d399' }}>{products.length}</div>
        </div>
        <div className="glass-card" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>System Orders</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#fbbf24' }}>{orders.length}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px' }}>
        <button 
          className={activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} /> Manage Users ({users.length})
        </button>
        <button 
          className={activeTab === 'vendors' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('vendors')}
        >
          <Store size={16} /> Manage Merchants ({vendors.length})
        </button>
        <button 
          className={activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('products')}
        >
          <Package size={16} /> Manage Catalog ({products.length})
        </button>
        <button 
          className={activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('orders')}
        >
          <ShoppingBag size={16} /> Manage Orders ({orders.length})
        </button>
      </div>

      {/* --- TAB 1: USERS --- */}
      {activeTab === 'users' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700' }}>User Account Management</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Modify passwords, roles, emails, and credentials</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {users.map(u => (
              <div key={u.id} style={{
                background: 'rgba(13, 18, 30, 0.6)', border: '1px solid var(--border-subtle)',
                padding: '16px 22px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700' }}>{u.name}</span>
                    <span className="badge badge-blue">ID #{u.id}</span>
                    <span className="badge badge-purple">{u.role}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    Email: <strong style={{ color: '#38bdf8' }}>{u.email}</strong> • Password Hash: <code style={{ fontSize: '11px', color: '#94a3b8' }}>[BCrypt Protected]</code>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn-secondary" 
                    onClick={() => {
                      setEditingUser(u);
                      setUserForm({ name: u.name, email: u.email, password: '', role: u.role });
                    }}
                  >
                    <Edit3 size={15} /> Edit Details & Password
                  </button>
                  <button 
                    className="btn-danger" 
                    onClick={() => handleDeleteUser(u.id, u.email)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB 2: VENDORS --- */}
      {activeTab === 'vendors' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Merchant Profiles & Addresses</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Supervise vendor identity and physical business address</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {vendors.map(v => (
              <div key={v.id} style={{
                background: 'rgba(13, 18, 30, 0.6)', border: '1px solid var(--border-subtle)',
                padding: '16px 22px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700' }}>{v.name}</span>
                    <span className="badge badge-purple">Vendor #{v.id}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    Contact Email: <strong style={{ color: '#38bdf8' }}>{v.email}</strong>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px' }}>
                    Address: {v.address?.street ? `${v.address.street}, ${v.address.city}, ${v.address.country}` : 'None'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn-secondary" 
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
                    <Edit3 size={15} /> Edit Profile
                  </button>
                  <button 
                    className="btn-danger" 
                    onClick={() => handleDeleteVendor(v.id, v.name)}
                  >
                    <Trash2 size={15} /> Terminate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB 3: PRODUCTS --- */}
      {activeTab === 'products' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Universal Catalog Override</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Edit any product price, stock, category, or reassign vendor</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {products.map(p => (
              <div key={p.id} style={{
                background: 'rgba(13, 18, 30, 0.6)', border: '1px solid var(--border-subtle)',
                padding: '16px 22px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700' }}>{p.name}</span>
                    <span className="badge badge-green">${p.price.toFixed(2)}</span>
                    <span className="badge badge-blue">{p.category || 'General'}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    Item ID: #{p.id} • Stock: <strong style={{ color: p.quantity > 0 ? '#34d399' : '#fb7185' }}>{p.quantity} units</strong> • Vendor ID: #{p.vendorId}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn-secondary" 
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
                    <Edit3 size={15} /> Modify
                  </button>
                  <button 
                    className="btn-danger" 
                    onClick={() => handleDeleteProduct(p.id, p.name)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB 4: ORDERS --- */}
      {activeTab === 'orders' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Platform-Wide Order Records</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Update fulfillment status or delete test orders</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.map(o => (
              <div key={o.id} style={{
                background: 'rgba(13, 18, 30, 0.6)', border: '1px solid var(--border-subtle)',
                padding: '18px 22px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700' }}>Order #{o.id}</span>
                    <span className="badge badge-amber">{o.status}</span>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#38bdf8' }}>${o.totalPrice?.toFixed(2)}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    Item: <strong>{o.productName}</strong> (Qty: {o.quantity}) • Customer User ID: #{o.userId}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <select 
                    value={o.status} 
                    onChange={e => handleUpdateOrderStatus(o.id, e.target.value)}
                    style={{ width: '140px', padding: '8px' }}
                  >
                    <option value="PLACED">PLACED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <button 
                    className="btn-danger" 
                    onClick={() => handleDeleteOrder(o.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- EDIT USER MODAL --- */}
      {editingUser && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card" style={{ maxWidth: '480px', width: '90%', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Edit User #{editingUser.id}</h3>
              <button className="btn-secondary" style={{ padding: '6px 10px' }} onClick={() => setEditingUser(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Name</label>
                <input value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Email Address</label>
                <input type="email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Reset Password (leave empty to keep unchanged)</label>
                <input type="password" placeholder="New Password" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Role</label>
                <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                  <option value="USER">USER</option>
                  <option value="VENDOR">VENDOR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingUser(null)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT VENDOR MODAL --- */}
      {editingVendor && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card" style={{ maxWidth: '480px', width: '90%', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Edit Merchant #{editingVendor.id}</h3>
              <button className="btn-secondary" style={{ padding: '6px 10px' }} onClick={() => setEditingVendor(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveVendor} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Company / Store Name</label>
                <input value={vendorForm.name} onChange={e => setVendorForm({...vendorForm, name: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Email</label>
                <input type="email" value={vendorForm.email} onChange={e => setVendorForm({...vendorForm, email: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Street</label>
                <input value={vendorForm.street} onChange={e => setVendorForm({...vendorForm, street: e.target.value})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>City</label>
                  <input value={vendorForm.city} onChange={e => setVendorForm({...vendorForm, city: e.target.value})} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Country</label>
                  <input value={vendorForm.country} onChange={e => setVendorForm({...vendorForm, country: e.target.value})} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingVendor(null)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT PRODUCT MODAL --- */}
      {editingProduct && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card" style={{ maxWidth: '480px', width: '90%', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Modify Product #{editingProduct.id}</h3>
              <button className="btn-secondary" style={{ padding: '6px 10px' }} onClick={() => setEditingProduct(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Product Name</label>
                <input value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Category</label>
                <input value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Price ($)</label>
                  <input type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Stock Count</label>
                  <input type="number" value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: e.target.value})} required />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Assigned Vendor ID</label>
                <input type="number" value={productForm.vendorId} onChange={e => setProductForm({...productForm, vendorId: e.target.value})} required />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingProduct(null)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
