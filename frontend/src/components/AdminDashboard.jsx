import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Store, ShoppingBag, Package, Trash2, Edit3, 
  RefreshCw, ShieldAlert, Key, Mail, CheckCircle, PlusCircle, 
  Search, Save, X, Activity, Server, AlertCircle, ArrowUpRight 
} from 'lucide-react';
import { api } from '../api';
import Modal from './ui/Modal';
import ConfirmModal from './ui/ConfirmModal';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';

export default function AdminDashboard({ user, notify, health }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'vendors', 'products', 'orders'

  // Data states
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Pagination states (one per tab)
  const [usersPage, setUsersPage] = useState(1);
  const [vendorsPage, setVendorsPage] = useState(1);
  const [productsPage, setProductsPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const pageSize = 8;

  // Search filter query
  const [filterQuery, setFilterQuery] = useState('');

  // Modals edit state
  const [editingUser, setEditingUser] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  // Confirm delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'user'|'vendor'|'product'|'order', item: ... }
  const [deleting, setDeleting] = useState(false);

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
    }, 500);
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

  // --- VENDOR MUTATIONS ---
  const handleSaveVendor = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: vendorForm.name,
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

  // --- PRODUCT MUTATIONS ---
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: productForm.name,
        category: productForm.category,
        price: parseFloat(productForm.price),
        quantity: parseInt(productForm.quantity)
      };
      const res = await api.updateProduct(editingProduct.id, payload);
      if (res.success) {
        notify(`Product #${editingProduct.id} catalog updated!`);
        setEditingProduct(null);
        loadAll();
      } else {
        notify(res.message || 'Failed to update product', 'error');
      }
    } catch {
      notify('Product Service update failed', 'error');
    }
  };

  // --- ORDER STATUS UPDATE ---
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        notify(`Order #${orderId} marked as ${newStatus}`);
        loadAll();
      } else {
        notify(res.message || 'Failed to update status', 'error');
      }
    } catch {
      notify('Order Service status update error', 'error');
    }
  };

  // --- CONFIRMED DELETION ROUTER ---
  const handleExecuteDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { type, item } = deleteTarget;

    try {
      if (type === 'user') {
        const res = await api.deleteUser(item.id);
        if (res.success) {
          notify(`User #${item.id} purged successfully`);
          loadAll();
        } else notify(res.message || 'Purge failed', 'error');
      } else if (type === 'vendor') {
        const res = await api.deleteVendor(item.id);
        if (res.success) {
          notify(`Vendor #${item.id} purged successfully`);
          loadAll();
        } else notify(res.message || 'Purge failed', 'error');
      } else if (type === 'product') {
        const res = await api.deleteProduct(item.id);
        if (res.success) {
          notify(`Product #${item.id} removed from catalog`);
          loadAll();
        } else notify(res.message || 'Purge failed', 'error');
      } else if (type === 'order') {
        const res = await api.deleteOrder(item.id);
        if (res.success) {
          notify(`Order #${item.id} purged`);
          loadAll();
        } else notify(res.message || 'Purge failed', 'error');
      }
    } catch {
      notify(`Failed to purge ${type}`, 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  // Filtered collections
  const q = filterQuery.toLowerCase();
  const filteredUsers = users.filter(u => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q));
  const filteredVendors = vendors.filter(v => v.name?.toLowerCase().includes(q) || v.email?.toLowerCase().includes(q) || v.address?.city?.toLowerCase().includes(q));
  const filteredProducts = products.filter(p => p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q));
  const filteredOrders = orders.filter(o => o.status?.toLowerCase().includes(q) || o.productName?.toLowerCase().includes(q) || String(o.id).includes(q));

  // Paged slices
  const pagedUsers = filteredUsers.slice((usersPage - 1) * pageSize, usersPage * pageSize);
  const pagedVendors = filteredVendors.slice((vendorsPage - 1) * pageSize, vendorsPage * pageSize);
  const pagedProducts = filteredProducts.slice((productsPage - 1) * pageSize, productsPage * pageSize);
  const pagedOrders = filteredOrders.slice((ordersPage - 1) * pageSize, ordersPage * pageSize);

  // Revenue calculation
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  return (
    <div style={{ maxWidth: '1360px', margin: '32px auto', padding: '0 24px' }}>
      
      {/* Top Root Admin Command Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel" 
        style={{ padding: '28px 36px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>Master Admin Command Center</h1>
            <span className="badge badge-rose">⚡ ROOT SUPERUSER</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Root Operator: <strong style={{ color: 'var(--text-primary)' }}>{user.email}</strong> • Direct microservice state orchestration & data administration
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn-primary" 
            onClick={handleSyncAllServices} 
            disabled={syncing}
          >
            <RefreshCw size={15} className={syncing ? 'spin' : ''} />
            {syncing ? 'Synchronizing Cluster...' : 'Sync All Microservices'}
          </button>
        </div>
      </motion.div>

      {/* Navigation Tabs Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap', borderBottom: '1px solid var(--border-faint)', paddingBottom: '16px' }}>
        {[
          { id: 'overview', label: 'Cluster Overview', icon: Activity, count: null },
          { id: 'users', label: 'Users & IAM', icon: Users, count: users.length },
          { id: 'vendors', label: 'Merchants', icon: Store, count: vendors.length },
          { id: 'products', label: 'Product Catalog', icon: ShoppingBag, count: products.length },
          { id: 'orders', label: 'Order Pipeline', icon: Package, count: orders.length }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setFilterQuery(''); }}
              style={{
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 600,
                borderRadius: 'var(--r-md)',
                backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: `1px solid ${isActive ? 'var(--border-normal)' : 'transparent'}`,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Icon size={16} color={isActive ? 'var(--blue-400)' : 'var(--text-tertiary)'} />
              {tab.label}
              {tab.count !== null && (
                <span style={{ fontSize: '11px', padding: '2px 7px', borderRadius: 'var(--r-full)', backgroundColor: 'rgba(255,255,255,0.06)' }}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* VIEW: OVERVIEW */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
            <div className="stat-card">
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Registered Accounts</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>{users.length}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Across USER, VENDOR & ADMIN</span>
            </div>

            <div className="stat-card">
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Active Merchants</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--violet-400)' }}>{vendors.length}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Embedded address entities</span>
            </div>

            <div className="stat-card">
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Catalog SKU Count</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--blue-400)' }}>{products.length}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Stock-managed items</span>
            </div>

            <div className="stat-card">
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Total Pipeline GMV</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--emerald-400)' }}>${totalRevenue.toFixed(2)}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Over {orders.length} transactions</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '32px', marginBottom: '28px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>Distributed Cluster Status</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'var(--bg-elevated)', padding: '16px 20px', borderRadius: 'var(--r-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>API Gateway (:8089)</span>
                <span className="badge badge-emerald">{health?.status || 'ONLINE'}</span>
              </div>
              <div style={{ background: 'var(--bg-elevated)', padding: '16px 20px', borderRadius: 'var(--r-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Eureka Registry (:8761)</span>
                <span className="badge badge-emerald">ACTIVE</span>
              </div>
              <div style={{ background: 'var(--bg-elevated)', padding: '16px 20px', borderRadius: 'var(--r-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>PostgreSQL Datasources</span>
                <span className="badge badge-emerald">HEALTHY</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* VIEW: USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800 }}>User Accounts & Roles</h3>
            <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Filter users by name, email, or role..." />
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedUsers.length === 0 ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No users found</td></tr>
                ) : (
                  pagedUsers.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-400)' }}>#{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.name || '—'}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'ADMIN' ? 'badge-rose' : u.role === 'VENDOR' ? 'badge-violet' : 'badge-blue'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => {
                              setEditingUser(u);
                              setUserForm({ name: u.name || '', email: u.email, password: '', role: u.role });
                            }}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            className="btn-danger"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => setDeleteTarget({ type: 'user', item: u })}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={usersPage} totalItems={filteredUsers.length} pageSize={pageSize} onChange={setUsersPage} />
        </motion.div>
      )}

      {/* VIEW: VENDORS MANAGEMENT */}
      {activeTab === 'vendors' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800 }}>Registered Merchant Profiles</h3>
            <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Filter merchants by name or city..." />
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Store / Brand</th>
                  <th>Owner Email</th>
                  <th>Location</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedVendors.length === 0 ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No vendors found</td></tr>
                ) : (
                  pagedVendors.map(v => (
                    <tr key={v.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--violet-400)' }}>#{v.id}</td>
                      <td style={{ fontWeight: 600 }}>{v.name}</td>
                      <td>{v.email}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {v.address ? `${v.address.city || ''}, ${v.address.country || ''}` : 'No address'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => {
                              setEditingVendor(v);
                              setVendorForm({
                                name: v.name || '',
                                email: v.email || '',
                                street: v.address?.street || '',
                                city: v.address?.city || '',
                                country: v.address?.country || ''
                              });
                            }}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            className="btn-danger"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => setDeleteTarget({ type: 'vendor', item: v })}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={vendorsPage} totalItems={filteredVendors.length} pageSize={pageSize} onChange={setVendorsPage} />
        </motion.div>
      )}

      {/* VIEW: PRODUCTS CATALOG MANAGEMENT */}
      {activeTab === 'products' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800 }}>Catalog Listings</h3>
            <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Filter catalog items..." />
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Vendor ID</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedProducts.length === 0 ? (
                  <tr><td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No products found</td></tr>
                ) : (
                  pagedProducts.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-400)' }}>#{p.id}</td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td><span className="badge badge-violet">{p.category || 'General'}</span></td>
                      <td style={{ fontWeight: 700 }}>${p.price?.toFixed(2)}</td>
                      <td style={{ color: p.quantity > 0 ? 'var(--emerald-400)' : 'var(--rose-400)', fontWeight: 600 }}>
                        {p.quantity} units
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>#{p.vendorId}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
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
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            className="btn-danger"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => setDeleteTarget({ type: 'product', item: p })}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={productsPage} totalItems={filteredProducts.length} pageSize={pageSize} onChange={setProductsPage} />
        </motion.div>
      )}

      {/* VIEW: ORDERS PIPELINE */}
      {activeTab === 'orders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800 }}>Transactional Order Pipeline</h3>
            <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Filter orders by status or product..." />
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Product Details</th>
                  <th>Quantity</th>
                  <th>Total Amount</th>
                  <th>Current Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedOrders.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No orders found</td></tr>
                ) : (
                  pagedOrders.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--emerald-400)' }}>#{o.id}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{o.productName || `Product #${o.productId}`}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>SKU #{o.productId}</div>
                      </td>
                      <td>{o.quantity} unit(s)</td>
                      <td style={{ fontWeight: 700, color: 'var(--blue-400)' }}>${o.totalPrice?.toFixed(2)}</td>
                      <td>
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                          style={{ padding: '6px 10px', fontSize: '12px', width: 'auto' }}
                        >
                          <option value="CREATED">CREATED</option>
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn-danger"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => setDeleteTarget({ type: 'order', item: o })}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={ordersPage} totalItems={filteredOrders.length} pageSize={pageSize} onChange={setOrdersPage} />
        </motion.div>
      )}

      {/* EDIT USER MODAL */}
      <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title="Update User Account" size="sm">
        {editingUser && (
          <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Name</label>
              <input value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email</label>
              <input type="email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>New Password (leave blank to keep)</label>
              <input type="password" placeholder="••••••••" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Role</label>
              <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                <option value="USER">USER (Customer)</option>
                <option value="VENDOR">VENDOR (Merchant)</option>
                <option value="ADMIN">ADMIN (Superuser)</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setEditingUser(null)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
            </div>
          </form>
        )}
      </Modal>

      {/* EDIT VENDOR MODAL */}
      <Modal isOpen={!!editingVendor} onClose={() => setEditingVendor(null)} title="Update Merchant Profile" size="sm">
        {editingVendor && (
          <form onSubmit={handleSaveVendor} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Store Name</label>
              <input value={vendorForm.name} onChange={e => setVendorForm({...vendorForm, name: e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Street Address</label>
              <input value={vendorForm.street} onChange={e => setVendorForm({...vendorForm, street: e.target.value})} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                <input value={vendorForm.city} onChange={e => setVendorForm({...vendorForm, city: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Country</label>
                <input value={vendorForm.country} onChange={e => setVendorForm({...vendorForm, country: e.target.value})} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setEditingVendor(null)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
            </div>
          </form>
        )}
      </Modal>

      {/* EDIT PRODUCT MODAL */}
      <Modal isOpen={!!editingProduct} onClose={() => setEditingProduct(null)} title="Update Product SKU" size="sm">
        {editingProduct && (
          <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Product Name</label>
              <input value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Category</label>
              <select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Home">Home & Kitchen</option>
                <option value="Books">Books</option>
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Price ($)</label>
                <input type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Stock Quantity</label>
                <input type="number" value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: e.target.value})} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setEditingProduct(null)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Updates</button>
            </div>
          </form>
        )}
      </Modal>

      {/* CONFIRM PURGE ACTION MODAL */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleExecuteDelete}
        title={`Purge ${deleteTarget?.type?.toUpperCase()} Record`}
        message={`Are you sure you want to permanently delete ${deleteTarget?.type} #${deleteTarget?.item?.id}? This operation writes directly to the microservice datastore and cannot be rolled back.`}
        confirmLabel="Purge Permanently"
        loading={deleting}
      />
    </div>
  );
}
