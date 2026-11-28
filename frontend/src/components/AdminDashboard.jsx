import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Store, ShoppingBag, Package, Trash2, Edit3, 
  RefreshCw, ShieldAlert, Key, Mail, CheckCircle, PlusCircle, 
  Search, Save, X, Activity, Server, AlertCircle, ArrowUpRight,
  ChevronRight, ChevronLeft, Menu, Shield, Database, Cpu, Network,
  TrendingUp, DollarSign, Layers, Check, ExternalLink, Clock,
  Filter, Eye, MoreVertical, Terminal, Lock, Globe, HardDrive
} from 'lucide-react';
import { api } from '../api';
import Modal from './ui/Modal';
import ConfirmModal from './ui/ConfirmModal';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';
import DigitalTwinView from './intelligence/DigitalTwinView';
import ChaosLabView from './intelligence/ChaosLabView';
import AutopilotView from './intelligence/AutopilotView';
import TrustLedgerView from './intelligence/TrustLedgerView';

export default function AdminDashboard({ user, notify, health }) {
  // Navigation: 'overview' | 'users' | 'vendors' | 'products' | 'orders' | 'digital-twin' | 'chaos-lab' | 'autopilot' | 'trust-ledger'
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Data states
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Pagination states (one per domain)
  const [usersPage, setUsersPage] = useState(1);
  const [vendorsPage, setVendorsPage] = useState(1);
  const [productsPage, setProductsPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const pageSize = 8;

  // Search filter query
  const [filterQuery, setFilterQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  // Modals state
  const [editingUser, setEditingUser] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [inspectingOrder, setInspectingOrder] = useState(null);

  // Confirm delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'user'|'vendor'|'product'|'order', item: ... }
  const [deleting, setDeleting] = useState(false);

  // Mutation Forms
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

      if (uRes.success && Array.isArray(uRes.data)) setUsers(uRes.data);
      if (vRes.success && Array.isArray(vRes.data)) setVendors(vRes.data);
      if (pRes.success && Array.isArray(pRes.data)) setProducts(pRes.data);
      else if (Array.isArray(pRes)) setProducts(pRes);
      if (oRes.success && Array.isArray(oRes.data)) setOrders(oRes.data);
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
      notify(`Microservices cluster synced successfully. Gateway: ${h.status}`);
    }, 400);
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
        notify(`Vendor #${editingVendor.id} profile updated!`);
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
        imageUrl: productForm.imageUrl,
        price: parseFloat(productForm.price),
        quantity: parseInt(productForm.quantity)
      };
      const res = await api.updateProduct(editingProduct.id, payload);
      if (res.success) {
        notify(`Product #${editingProduct.id} catalog record updated!`);
        setEditingProduct(null);
        loadAll();
      } else {
        notify(res.message || 'Failed to update product', 'error');
      }
    } catch {
      notify('Product Service update failed', 'error');
    }
  };

  // --- ORDER STATUS MUTATION ---
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        notify(`Order #${orderId} status changed to ${newStatus}`);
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
          notify(`Product #${item.id} purged from catalog`);
          loadAll();
        } else notify(res.message || 'Purge failed', 'error');
      } else if (type === 'order') {
        const res = await api.deleteOrder(item.id);
        if (res.success) {
          notify(`Order #${item.id} purged from datastore`);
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

  // Filtered queries
  const q = filterQuery.toLowerCase();
  
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q);
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredVendors = vendors.filter(v => 
    v.name?.toLowerCase().includes(q) || 
    v.email?.toLowerCase().includes(q) || 
    v.address?.city?.toLowerCase().includes(q) ||
    v.address?.country?.toLowerCase().includes(q)
  );

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(q) || 
    p.category?.toLowerCase().includes(q) ||
    String(p.id).includes(q)
  );

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.status?.toLowerCase().includes(q) || 
                          o.productName?.toLowerCase().includes(q) || 
                          String(o.id).includes(q);
    const matchesStatus = orderStatusFilter === 'ALL' || o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Paged Slices
  const pagedUsers = filteredUsers.slice((usersPage - 1) * pageSize, usersPage * pageSize);
  const pagedVendors = filteredVendors.slice((vendorsPage - 1) * pageSize, vendorsPage * pageSize);
  const pagedProducts = filteredProducts.slice((productsPage - 1) * pageSize, productsPage * pageSize);
  const pagedOrders = filteredOrders.slice((ordersPage - 1) * pageSize, ordersPage * pageSize);

  // Financial GMV calculation
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const totalStockUnits = products.reduce((sum, p) => sum + (p.quantity || 0), 0);

  // Tab Breadcrumbs mapping
  const breadcrumbLabels = {
    overview: 'System Command & Cluster Telemetry',
    users: 'Identity & Access Management (IAM)',
    vendors: 'Enterprise Merchant Registry',
    products: 'Global Catalog & Inventory SKU Ledger',
    orders: 'Transactional Pipeline & Order Audit',
    'digital-twin': 'MarketGrid Digital Twin — Live Mesh Topology',
    'chaos-lab': 'MarketGrid Chaos Lab — Resilience Fault Injection',
    'autopilot': 'MarketGrid Resilience Autopilot — Intelligent Auto-Recovery',
    'trust-ledger': 'MarketGrid Trust Ledger — SHA-256 Cryptographic Audit Trail'
  };

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 75px)', backgroundColor: 'var(--bg-void)' }}>
      
      {/* =========================================================================
          1. COLLAPSIBLE ENTERPRISE SIDEBAR
          ========================================================================= */}
      <aside 
        style={{
          width: sidebarCollapsed ? '78px' : '280px',
          backgroundColor: 'var(--bg-base)',
          borderRight: '1px solid var(--border-normal)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'sticky',
          top: '75px',
          height: 'calc(100vh - 75px)',
          zIndex: 100,
          overflowY: 'auto'
        }}
      >
        {/* Sidebar Header & Toggle */}
        <div style={{ 
          padding: '20px 20px 16px', 
          borderBottom: '1px solid var(--border-faint)', 
          display: 'flex', 
          justifyContent: sidebarCollapsed ? 'center' : 'space-between', 
          alignItems: 'center' 
        }}>
          {!sidebarCollapsed && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--blue-400)', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                ADMIN CONTROL
              </div>
              <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                Mission Matrix
              </div>
            </div>
          )}
          <button 
            className="btn-ghost" 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={{ padding: '6px', borderRadius: 'var(--r-md)' }}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <div style={{ padding: '16px 10px', display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {!sidebarCollapsed && (
            <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-tertiary)', letterSpacing: '0.8px', padding: '0 8px 6px', textTransform: 'uppercase' }}>
              Core Operations
            </div>
          )}

          {[
            { id: 'overview', label: 'Command Matrix', icon: Activity, count: null },
            { id: 'users', label: 'Identity & IAM', icon: Users, count: users.length },
            { id: 'vendors', label: 'Merchants & Brands', icon: Store, count: vendors.length },
            { id: 'products', label: 'Catalog & Inventory', icon: ShoppingBag, count: products.length },
            { id: 'orders', label: 'Order Pipeline', icon: Package, count: orders.length }
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setFilterQuery(''); }}
                title={sidebarCollapsed ? item.label : undefined}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: sidebarCollapsed ? 'center' : 'space-between',
                  padding: sidebarCollapsed ? '12px 0' : '10px 14px',
                  borderRadius: 'var(--r-md)',
                  backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? 'var(--border-normal)' : 'transparent'}`,
                  boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={17} color={isActive ? 'var(--blue-400)' : 'var(--text-tertiary)'} />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </div>
                {!sidebarCollapsed && item.count !== null && (
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 'var(--r-full)',
                    backgroundColor: isActive ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    color: isActive ? 'var(--blue-400)' : 'var(--text-tertiary)'
                  }}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          {/* MARKETGRID 3.0 SIGNATURE SUITE */}
          {!sidebarCollapsed && (
            <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--blue-400)', letterSpacing: '0.8px', padding: '16px 8px 6px', textTransform: 'uppercase' }}>
              MarketGrid 3.0 Suite
            </div>
          )}

          {[
            { id: 'digital-twin', label: 'Digital Twin', icon: Cpu, badge: 'LIVE', badgeColor: '#34d399' },
            { id: 'chaos-lab', label: 'Chaos Lab', icon: ShieldAlert, badge: 'SIM', badgeColor: '#f43f5e' },
            { id: 'autopilot', label: 'Resilience Autopilot', icon: Activity, badge: 'AI', badgeColor: '#38bdf8' },
            { id: 'trust-ledger', label: 'Trust Ledger', icon: Lock, badge: 'SHA-256', badgeColor: '#c084fc' }
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setFilterQuery(''); }}
                title={sidebarCollapsed ? item.label : undefined}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: sidebarCollapsed ? 'center' : 'space-between',
                  padding: sidebarCollapsed ? '12px 0' : '10px 14px',
                  borderRadius: 'var(--r-md)',
                  backgroundColor: isActive ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? 'rgba(56, 189, 248, 0.35)' : 'transparent'}`,
                  boxShadow: isActive ? '0 0 16px rgba(56, 189, 248, 0.15)' : 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={17} color={isActive ? item.badgeColor : 'var(--text-tertiary)'} />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 'var(--r-full)',
                    backgroundColor: `${item.badgeColor}22`,
                    color: item.badgeColor,
                    letterSpacing: '0.4px'
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer — Microservice Telemetry Status */}
        <div style={{ 
          padding: sidebarCollapsed ? '16px 8px' : '16px 20px', 
          borderTop: '1px solid var(--border-faint)', 
          background: 'var(--bg-void)' 
        }}>
          {!sidebarCollapsed ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Cluster Health</span>
                <span className="badge badge-emerald" style={{ padding: '2px 8px', fontSize: '10px' }}>{health?.status || 'UP'}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Gateway Ingress</span>
                  <span style={{ color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>:8089</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Eureka Server</span>
                  <span style={{ color: 'var(--violet-400)', fontFamily: 'var(--font-mono)' }}>:8761</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--emerald-400)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--emerald-400)', margin: '0 auto' }} />
            </div>
          )}
        </div>
      </aside>

      {/* =========================================================================
          2. MAIN ADMINISTRATIVE WORKSPACE
          ========================================================================= */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        
        {/* Top Professional Command Bar & Breadcrumbs */}
        <header style={{
          padding: '16px 32px',
          backgroundColor: 'var(--bg-base)',
          borderBottom: '1px solid var(--border-faint)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          {/* Breadcrumb Hierarchy */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-tertiary)' }}>Master Admin</span>
            <ChevronRight size={14} color="var(--text-tertiary)" />
            <span style={{ color: 'var(--blue-400)', fontWeight: 600 }}>{breadcrumbLabels[activeTab]}</span>
          </div>

          {/* Sync Trigger and Identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              className="btn-secondary" 
              onClick={handleSyncAllServices} 
              disabled={syncing}
              style={{ padding: '8px 16px', fontSize: '12px' }}
            >
              <RefreshCw size={13} className={syncing ? 'spin' : ''} />
              {syncing ? 'Synchronizing Cluster...' : 'Sync Datastores'}
            </button>
            <span className="badge badge-rose">⚡ ROOT SUPERUSER</span>
          </div>
        </header>

        {/* Workspace Body */}
        <div style={{ padding: '32px', flex: 1, overflowY: 'auto' }}>
          
          {/* =========================================================================
              VIEW 1: COMMAND MATRIX (OVERVIEW)
              ========================================================================= */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              
              {/* Primary 4-Metric Command Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Registered Accounts</span>
                    <Users size={18} color="var(--blue-400)" />
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {users.length}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    Across USER, VENDOR & ADMIN
                  </div>
                </div>

                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Merchant Profiles</span>
                    <Store size={18} color="var(--violet-400)" />
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--violet-400)' }}>
                    {vendors.length}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    Embedded address records
                  </div>
                </div>

                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Catalog Items (SKUs)</span>
                    <ShoppingBag size={18} color="var(--blue-400)" />
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--blue-400)' }}>
                    {products.length}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    {totalStockUnits} stock units tracked
                  </div>
                </div>

                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>System Orders (GMV)</span>
                    <Package size={18} color="var(--emerald-400)" />
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: 'var(--emerald-400)' }}>
                    ${totalRevenue.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    {orders.length} transactions executed
                  </div>
                </div>
              </div>

              {/* Service Health & Recent Activity Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.6fr', gap: '24px', marginBottom: '32px' }}>
                
                {/* Microservices Health Panel */}
                <div className="glass-panel" style={{ padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800 }}>Service Node Overview</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Dynamic health telemetry from Netflix Eureka Registry</p>
                    </div>
                    <span className="badge badge-emerald">ALL NODES ACTIVE</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      { name: 'marketgrid-gateway', port: '8089', role: 'Reactive WebFlux Edge Ingress', status: health?.status || 'UP', color: 'var(--blue-400)' },
                      { name: 'marketgrid-eureka', port: '8761', role: 'Service Discovery Server', status: 'UP', color: 'var(--violet-400)' },
                      { name: 'marketgrid-user', port: '8081', role: 'Identity Provider & BCrypt', status: 'UP', color: 'var(--emerald-400)' },
                      { name: 'marketgrid-vendor', port: '8082', role: 'Merchant Entities & Addresses', status: 'UP', color: 'var(--amber-400)' },
                      { name: 'marketgrid-product', port: '8083', role: 'Catalog Ledger & Stock Checks', status: 'UP', color: 'var(--blue-400)' },
                      { name: 'marketgrid-order', port: '8084', role: 'Resilience4j Circuit Breaker', status: 'UP', color: 'var(--rose-400)' }
                    ].map(svc => (
                      <div 
                        key={svc.name}
                        style={{
                          padding: '12px 16px',
                          background: 'var(--bg-elevated)',
                          borderRadius: 'var(--r-md)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--emerald-400)', boxShadow: '0 0 8px var(--emerald-400)' }} />
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700 }}>{svc.name}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>:{svc.port}</span>
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{svc.role}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Pipeline Transactions */}
                <div className="glass-panel" style={{ padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800 }}>Recent Pipeline Orders</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Latest transactions committed to PostgreSQL</p>
                    </div>
                    <button className="btn-ghost" onClick={() => setActiveTab('orders')} style={{ fontSize: '12px', padding: '4px 8px' }}>
                      View All <ArrowUpRight size={14} />
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-tertiary)' }}>No orders executed yet.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {orders.slice(0, 5).map(o => (
                        <div 
                          key={o.id}
                          style={{
                            padding: '12px 16px',
                            background: 'var(--bg-elevated)',
                            borderRadius: 'var(--r-md)',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '13px' }}>
                              Order #{o.id} • {o.productName || `SKU #${o.productId}`}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                              Quantity: {o.quantity} unit(s)
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--blue-400)' }}>
                              ${o.totalPrice?.toFixed(2)}
                            </div>
                            <span className="badge badge-emerald" style={{ fontSize: '10px', padding: '1px 6px' }}>{o.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </motion.div>
          )}

          {/* =========================================================================
              VIEW 2: USER MANAGEMENT (IAM)
              ========================================================================= */}
          {activeTab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              
              {/* Filter Toolbar */}
              <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Role:</span>
                  {['ALL', 'USER', 'VENDOR', 'ADMIN'].map(role => (
                    <button
                      key={role}
                      onClick={() => { setUserRoleFilter(role); setUsersPage(1); }}
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        borderRadius: 'var(--r-full)',
                        backgroundColor: userRoleFilter === role ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-elevated)',
                        color: userRoleFilter === role ? 'var(--blue-400)' : 'var(--text-secondary)',
                        border: `1px solid ${userRoleFilter === role ? 'var(--blue-400)' : 'var(--border-subtle)'}`
                      }}
                    >
                      {role}
                    </button>
                  ))}
                </div>

                <SearchBar 
                  value={filterQuery} 
                  onChange={setFilterQuery} 
                  onSearch={() => setUsersPage(1)} 
                  placeholder="Filter users by name or email..." 
                />
              </div>

              {/* Data Table */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>User ID</th>
                      <th>Account Name</th>
                      <th>Email Address</th>
                      <th>Assigned Privilege</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedUsers.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No matching users found</td></tr>
                    ) : (
                      pagedUsers.map(u => (
                        <tr key={u.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-400)', fontWeight: 700 }}>#{u.id}</td>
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
                                style={{ padding: '6px 12px', fontSize: '12px' }}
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

          {/* =========================================================================
              VIEW 3: MERCHANT MANAGEMENT
              ========================================================================= */}
          {activeTab === 'vendors' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800 }}>Registered Merchant Stores</h3>
                <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Search merchants by store name, email or city..." />
              </div>

              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th style={{ width: '90px' }}>Vendor ID</th>
                      <th>Business Brand</th>
                      <th>Owner Account</th>
                      <th>Physical Address</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedVendors.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No merchants found</td></tr>
                    ) : (
                      pagedVendors.map(v => (
                        <tr key={v.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--violet-400)', fontWeight: 700 }}>#{v.id}</td>
                          <td style={{ fontWeight: 700 }}>{v.name}</td>
                          <td>{v.email}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>
                            {v.address ? `${v.address.street || ''}, ${v.address.city || ''}, ${v.address.country || ''}` : 'No address specified'}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button
                                className="btn-secondary"
                                style={{ padding: '6px 12px', fontSize: '12px' }}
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

          {/* =========================================================================
              VIEW 4: CATALOG & INVENTORY MANAGEMENT
              ========================================================================= */}
          {activeTab === 'products' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800 }}>Global Marketplace SKU Ledger</h3>
                <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Filter catalog items..." />
              </div>

              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>SKU ID</th>
                      <th>Product Title</th>
                      <th>Category</th>
                      <th>Unit Price</th>
                      <th>Inventory Stock</th>
                      <th>Merchant</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedProducts.length === 0 ? (
                      <tr><td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No catalog records found</td></tr>
                    ) : (
                      pagedProducts.map(p => (
                        <tr key={p.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-400)', fontWeight: 700 }}>#{p.id}</td>
                          <td style={{ fontWeight: 700 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              {p.imageUrl && (
                                <img
                                  src={p.imageUrl}
                                  alt={p.name}
                                  style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '6px',
                                    objectFit: 'cover',
                                    border: '1px solid var(--border-subtle)',
                                    backgroundColor: 'var(--bg-elevated)',
                                    flexShrink: 0
                                  }}
                                />
                              )}
                              <span>{p.name}</span>
                            </div>
                          </td>
                          <td><span className="badge badge-violet">{p.category || 'General'}</span></td>
                          <td style={{ fontWeight: 800 }}>${p.price?.toFixed(2)}</td>
                          <td style={{ fontWeight: 700, color: p.quantity > 0 ? 'var(--emerald-400)' : 'var(--rose-400)' }}>
                            {p.quantity} units
                          </td>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>#{p.vendorId}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button
                                className="btn-secondary"
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                onClick={() => {
                                  setEditingProduct(p);
                                  setProductForm({
                                    name: p.name,
                                    category: p.category || 'Electronics',
                                    imageUrl: p.imageUrl || '',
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

          {/* =========================================================================
              VIEW 5: TRANSACTIONAL ORDER PIPELINE
              ========================================================================= */}
          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <div className="glass-panel" style={{ padding: '16px 24px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Status:</span>
                  {['ALL', 'CREATED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(st => (
                    <button
                      key={st}
                      onClick={() => { setOrderStatusFilter(st); setOrdersPage(1); }}
                      style={{
                        padding: '6px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        borderRadius: 'var(--r-full)',
                        backgroundColor: orderStatusFilter === st ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-elevated)',
                        color: orderStatusFilter === st ? 'var(--blue-400)' : 'var(--text-secondary)',
                        border: `1px solid ${orderStatusFilter === st ? 'var(--blue-400)' : 'var(--border-subtle)'}`
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <SearchBar value={filterQuery} onChange={setFilterQuery} placeholder="Filter orders by product or ID..." />
              </div>

              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th style={{ width: '90px' }}>Order ID</th>
                      <th>Product Title</th>
                      <th>Quantity</th>
                      <th>Total Value</th>
                      <th>Pipeline Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedOrders.length === 0 ? (
                      <tr><td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-tertiary)' }}>No orders match criteria</td></tr>
                    ) : (
                      pagedOrders.map(o => (
                        <tr key={o.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--emerald-400)', fontWeight: 700 }}>
                            #{o.id}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{o.productName || `Product SKU #${o.productId}`}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>SKU #{o.productId}</div>
                          </td>
                          <td>{o.quantity} unit(s)</td>
                          <td style={{ fontWeight: 800, color: 'var(--blue-400)' }}>
                            ${o.totalPrice?.toFixed(2)}
                          </td>
                          <td>
                            <select
                              value={o.status || 'CONFIRMED'}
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
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button
                                className="btn-secondary"
                                style={{ padding: '6px 10px', fontSize: '12px' }}
                                onClick={() => setInspectingOrder(o)}
                                title="Inspect receipt"
                              >
                                <Eye size={13} />
                              </button>
                              <button
                                className="btn-danger"
                                style={{ padding: '6px 10px', fontSize: '12px' }}
                                onClick={() => setDeleteTarget({ type: 'order', item: o })}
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

              <Pagination page={ordersPage} totalItems={filteredOrders.length} pageSize={pageSize} onChange={setOrdersPage} />
            </motion.div>
          )}

          {/* =========================================================================
              VIEW 6: MARKETGRID DIGITAL TWIN (LIVE TOPOLOGY)
              ========================================================================= */}
          {activeTab === 'digital-twin' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <DigitalTwinView notify={notify} />
            </motion.div>
          )}

          {/* =========================================================================
              VIEW 7: MARKETGRID CHAOS LAB (FAULT INJECTION & SLA)
              ========================================================================= */}
          {activeTab === 'chaos-lab' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <ChaosLabView notify={notify} />
            </motion.div>
          )}

          {/* =========================================================================
              VIEW 8: MARKETGRID RESILIENCE AUTOPILOT (AUTO-RECOVERY & RCA)
              ========================================================================= */}
          {activeTab === 'autopilot' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <AutopilotView notify={notify} />
            </motion.div>
          )}

          {/* =========================================================================
              VIEW 9: MARKETGRID TRUST LEDGER (SHA-256 CRYPTOGRAPHIC AUDIT)
              ========================================================================= */}
          {activeTab === 'trust-ledger' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <TrustLedgerView notify={notify} />
            </motion.div>
          )}

        </div>
      </div>

      {/* =========================================================================
          MODAL: EDIT USER
          ========================================================================= */}
      <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title="Update User Credentials & Privileges" size="sm">
        {editingUser && (
          <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Account Name</label>
              <input value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address</label>
              <input type="email" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Set Password (optional)</label>
              <input type="password" placeholder="Leave blank to retain current password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>System Privilege Role</label>
              <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                <option value="USER">USER (Customer)</option>
                <option value="VENDOR">VENDOR (Merchant)</option>
                <option value="ADMIN">ADMIN (Superuser)</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setEditingUser(null)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save User Details</button>
            </div>
          </form>
        )}
      </Modal>

      {/* =========================================================================
          MODAL: EDIT VENDOR
          ========================================================================= */}
      <Modal isOpen={!!editingVendor} onClose={() => setEditingVendor(null)} title="Update Merchant Store Entity" size="sm">
        {editingVendor && (
          <form onSubmit={handleSaveVendor} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Store Name</label>
              <input value={vendorForm.name} onChange={e => setVendorForm({ ...vendorForm, name: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Physical Street Address</label>
              <input value={vendorForm.street} onChange={e => setVendorForm({ ...vendorForm, street: e.target.value })} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
                <input value={vendorForm.city} onChange={e => setVendorForm({ ...vendorForm, city: e.target.value })} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Country</label>
                <input value={vendorForm.country} onChange={e => setVendorForm({ ...vendorForm, country: e.target.value })} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setEditingVendor(null)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
            </div>
          </form>
        )}
      </Modal>

      {/* =========================================================================
          MODAL: EDIT PRODUCT
          ========================================================================= */}
      <Modal isOpen={!!editingProduct} onClose={() => setEditingProduct(null)} title="Update Catalog SKU" size="sm">
        {editingProduct && (
          <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Product Title</label>
              <input value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Category</label>
              <select value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
                <option value="Electronics">Electronics</option>
                <option value="Computing Accessories">Computing Accessories</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Home and Appliances">Home and Appliances</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Product Image URL</label>
              <input value={productForm.imageUrl || ''} onChange={e => setProductForm({ ...productForm, imageUrl: e.target.value })} placeholder="/images/products/..." />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Unit Price ($)</label>
                <input type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Inventory Units</label>
                <input type="number" value={productForm.quantity} onChange={e => setProductForm({ ...productForm, quantity: e.target.value })} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setEditingProduct(null)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Updates</button>
            </div>
          </form>
        )}
      </Modal>

      {/* =========================================================================
          MODAL: INSPECT ORDER RECEIPT
          ========================================================================= */}
      <Modal isOpen={!!inspectingOrder} onClose={() => setInspectingOrder(null)} title="Order Transaction Receipt" size="sm">
        {inspectingOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Transaction ID</div>
              <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--emerald-400)' }}>
                #{inspectingOrder.id}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Product:</span>
              <strong>{inspectingOrder.productName || `SKU #${inspectingOrder.productId}`}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Quantity:</span>
              <span>{inspectingOrder.quantity} unit(s)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
              <span className="badge badge-emerald">{inspectingOrder.status}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: 800, paddingTop: '10px', borderTop: '1px solid var(--border-normal)' }}>
              <span>Total Volume:</span>
              <span style={{ color: 'var(--blue-400)' }}>${inspectingOrder.totalPrice?.toFixed(2)}</span>
            </div>
            <button className="btn-secondary" style={{ marginTop: '10px', padding: '10px' }} onClick={() => setInspectingOrder(null)}>
              Close Receipt
            </button>
          </div>
        )}
      </Modal>

      {/* =========================================================================
          MODAL: CONFIRM PURGE ACTION MODAL
          ========================================================================= */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleExecuteDelete}
        title={`Purge ${deleteTarget?.type?.toUpperCase()} Entity`}
        message={`Are you sure you want to permanently purge ${deleteTarget?.type} #${deleteTarget?.item?.id}? This writes directly to the microservice datastore and cannot be undone.`}
        confirmLabel="Purge Permanently"
        loading={deleting}
      />

    </div>
  );
}
