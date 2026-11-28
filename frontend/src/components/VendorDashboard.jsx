import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Store, Package, PlusCircle, Edit3, Trash2, 
  RefreshCw, MapPin, CheckCircle, Tag, DollarSign, Layers,
  BarChart3, TrendingUp, AlertTriangle, Box, Eye, ShoppingCart,
  Calendar, Clock, ShieldCheck, ArrowUpRight, Search, SlidersHorizontal,
  Plus, Check, X, Building, Truck, ArrowRight
} from 'lucide-react';
import { api } from '../api';
import Modal from './ui/Modal';
import ConfirmModal from './ui/ConfirmModal';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';

// Curated high-res imagery corresponding to categories
const CATEGORY_IMAGES = {
  Electronics: [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80'
  ],
  Clothing: [
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80'
  ],
  Home: [
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80'
  ],
  Books: [
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80'
  ],
  Default: [
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80'
  ]
};

const getProductImage = (product) => {
  if (product?.imageUrl && product.imageUrl.trim().length > 0) {
    return product.imageUrl;
  }
  const cat = product?.category || 'Default';
  const pool = CATEGORY_IMAGES[cat] || CATEGORY_IMAGES.Default;
  const idx = Math.abs(Number(product?.id) || 0) % pool.length;
  return pool[idx];
};

export default function VendorDashboard({ user, notify }) {
  // Navigation Studio Tabs: 'overview' | 'products' | 'orders' | 'profile'
  const [activeTab, setActiveTab] = useState('overview');

  // Core Data States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Search & Filtering
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Add/Edit Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    imageUrl: '',
    price: '',
    quantity: ''
  });

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: '',
    street: '',
    city: '',
    country: ''
  });

  // Confirmation Delete Modal
  const [deleteProductTarget, setDeleteProductTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load Vendor Profile, Products & Relevant Orders
  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Vendor Entity
      let currentVendor = null;
      const vRes = await api.getVendorByEmail(user.email);
      if (vRes.success && vRes.data) {
        currentVendor = vRes.data;
        setVendorProfile(vRes.data);
        if (vRes.data.address) {
          setProfileForm({
            name: vRes.data.name || '',
            street: vRes.data.address.street || '',
            city: vRes.data.address.city || '',
            country: vRes.data.address.country || ''
          });
        }
      }

      // 2. Fetch Catalog Products
      const pRes = await api.getProducts();
      let vendorProducts = [];
      if (pRes.success && Array.isArray(pRes.data)) {
        if (currentVendor?.id) {
          vendorProducts = pRes.data.filter(p => p.vendorId === currentVendor.id);
        } else {
          vendorProducts = pRes.data;
        }
        setProducts(vendorProducts);
      }

      // 3. Fetch Orders (Filter orders associated with this merchant's SKUs)
      const oRes = await api.getMyOrders().catch(() => ({ success: false, data: [] }));
      if (oRes.success && Array.isArray(oRes.data)) {
        if (vendorProducts.length > 0) {
          const productIds = new Set(vendorProducts.map(p => p.id));
          const relevant = oRes.data.filter(o => productIds.has(o.productId));
          setOrders(relevant.length > 0 ? relevant : oRes.data);
        } else {
          setOrders(oRes.data);
        }
      }
    } catch {
      notify('Failed to load merchant studio data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Save or Update Product
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const res = await api.updateProduct(editingProduct.id, {
          name: productForm.name,
          description: productForm.description,
          category: productForm.category,
          imageUrl: productForm.imageUrl,
          price: parseFloat(productForm.price),
          quantity: parseInt(productForm.quantity)
        });
        if (res.success) {
          notify(`Updated listing "${productForm.name}" successfully!`);
          setIsProductModalOpen(false);
          setEditingProduct(null);
          loadData();
        } else {
          notify(res.message || 'Product update failed', 'error');
        }
      } else {
        const res = await api.createProduct({
          name: productForm.name,
          description: productForm.description,
          category: productForm.category,
          imageUrl: productForm.imageUrl,
          price: parseFloat(productForm.price),
          quantity: parseInt(productForm.quantity)
        });
        if (res.success) {
          notify(`Published "${productForm.name}" to the marketplace catalog!`);
          setIsProductModalOpen(false);
          setProductForm({ name: '', description: '', category: 'Electronics', imageUrl: '', price: '', quantity: '' });
          loadData();
        } else {
          notify(res.message || 'Failed to publish. Ensure merchant profile is configured.', 'error');
        }
      }
    } catch {
      notify('Catalog service error occurred', 'error');
    }
  };

  // Open Modal in Create Mode
  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setProductForm({ name: '', description: '', category: 'Electronics', imageUrl: '', price: '', quantity: '' });
    setIsProductModalOpen(true);
  };

  // Open Modal in Edit Mode
  const handleOpenEditModal = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name || '',
      description: p.description || '',
      category: p.category || 'Electronics',
      imageUrl: p.imageUrl || '',
      price: p.price ?? '',
      quantity: p.quantity ?? ''
    });
    setIsProductModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!deleteProductTarget) return;
    setDeleting(true);
    try {
      const res = await api.deleteProduct(deleteProductTarget.id);
      if (res.success) {
        notify(`Removed "${deleteProductTarget.name}" from catalog`);
        setDeleteProductTarget(null);
        loadData();
      } else {
        notify(res.message || 'Delete operation rejected', 'error');
      }
    } catch {
      notify('Failed to delete product record', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Save or Update Merchant Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (vendorProfile?.id) {
        res = await api.updateVendor(vendorProfile.id, {
          name: profileForm.name,
          address: {
            street: profileForm.street,
            city: profileForm.city,
            country: profileForm.country
          }
        });
      } else {
        res = await api.createVendorProfile({
          name: profileForm.name,
          address: {
            street: profileForm.street,
            city: profileForm.city,
            country: profileForm.country
          }
        });
      }

      if (res.success) {
        notify('Merchant business profile synchronized!');
        loadData();
      } else {
        notify(res.message || 'Profile update failed', 'error');
      }
    } catch {
      notify('Vendor service connection error', 'error');
    }
  };

  // Metrics Calculations
  const totalStockUnits = products.reduce((acc, p) => acc + (p.quantity || 0), 0);
  const totalCatalogValue = products.reduce((acc, p) => acc + ((p.price || 0) * (p.quantity || 0)), 0);
  const outOfStockCount = products.filter(p => p.quantity <= 0).length;
  const merchantRevenue = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);

  // Category distribution calculation
  const categoryCounts = products.reduce((acc, p) => {
    const c = p.category || 'General';
    acc[c] = (acc[c] || 0) + 1;
    return acc;
  }, {});

  // Filtered Products
  const categoriesList = useMemo(() => {
    const cats = new Set(['Electronics', 'Computing Accessories', 'Lifestyle', 'Home and Appliances']);
    products.forEach(p => { if (p.category) cats.add(p.category); });
    return ['All', ...Array.from(cats)];
  }, [products]);
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
                          p.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const pagedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div style={{ maxWidth: '1400px', margin: '24px auto', padding: '0 24px 80px' }}>
      
      {/* =========================================================================
          MERCHANT STUDIO COMMAND BAR & REAL-TIME SUMMARY
          ========================================================================= */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '24px 32px', 
          marginBottom: '28px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '20px' 
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
            <span style={{ 
              width: 10, height: 10, borderRadius: '50%', 
              backgroundColor: 'var(--violet-400)', 
              boxShadow: '0 0 10px var(--violet-400)' 
            }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Merchant Studio & Operations
            </h1>
            <span className="badge badge-violet">VERIFIED MERCHANT</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Store: <strong style={{ color: 'var(--text-primary)' }}>{vendorProfile?.name || user?.email}</strong>
            {vendorProfile && (
              <span style={{ marginLeft: '10px', color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>
                (Merchant ID #{vendorProfile.id})
              </span>
            )}
          </p>
        </div>

        {/* Studio Primary Actions */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn-secondary" onClick={loadData} title="Sync with Microservices">
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Sync
          </button>
          <button className="btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={16} /> New Product Listing
          </button>
        </div>
      </div>

      {/* =========================================================================
          STUDIO SIDEBAR & DOCKED WORKSPACE LAYOUT
          ========================================================================= */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '28px', alignItems: 'start' }}>
        
        {/* Left Navigation Dock */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[
            { id: 'overview', label: 'Studio Overview', icon: BarChart3, count: null },
            { id: 'products', label: 'Product Inventory', icon: Package, count: products.length },
            { id: 'orders', label: 'Merchant Orders', icon: ShoppingCart, count: orders.length },
            { id: 'profile', label: 'Business Profile', icon: Building, count: null }
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 'var(--r-md)',
                  backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? 'var(--border-normal)' : 'transparent'}`,
                  boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  transition: 'all 0.18s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={16} color={isActive ? 'var(--blue-400)' : 'var(--text-tertiary)'} />
                  <span>{item.label}</span>
                </div>
                {item.count !== null && (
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

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-faint)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '8px', padding: '0 8px' }}>
              Microservice Topology
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '0 8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Vendor Node</span>
                <span style={{ color: 'var(--emerald-400)', fontFamily: 'var(--font-mono)' }}>:8082</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Product Node</span>
                <span style={{ color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>:8083</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Main Content Panel */}
        <div style={{ minWidth: 0 }}>
          
          {/* =========================================================================
              TAB 1: STUDIO OVERVIEW & ANALYTICS
              ========================================================================= */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              
              {/* Analytics Metric Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px', marginBottom: '28px' }}>
                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Active Catalog SKUs</span>
                    <Package size={16} color="var(--blue-400)" />
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {products.length}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    Published across MarketGrid
                  </span>
                </div>

                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Total Units in Stock</span>
                    <Layers size={16} color="var(--emerald-400)" />
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: 'var(--emerald-400)' }}>
                    {totalStockUnits}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    {outOfStockCount > 0 ? `${outOfStockCount} SKUs Depleted` : 'Healthy Inventory Buffer'}
                  </span>
                </div>

                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Catalog Asset Value</span>
                    <DollarSign size={16} color="var(--violet-400)" />
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: 'var(--blue-400)' }}>
                    ${totalCatalogValue.toFixed(2)}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    Calculated from current stock
                  </span>
                </div>

                <div className="stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Fulfillment Orders</span>
                    <Truck size={16} color="var(--amber-400)" />
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: 'var(--amber-400)' }}>
                    {orders.length}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    ${merchantRevenue.toFixed(2)} Total Volume
                  </span>
                </div>
              </div>

              {/* Category Breakdown & Activity Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.6fr', gap: '24px', marginBottom: '28px' }}>
                
                {/* Category Inventory Spread */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, marginBottom: '16px' }}>
                    Catalog Distribution
                  </h3>

                  {Object.keys(categoryCounts).length === 0 ? (
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '13px', padding: '20px 0' }}>No products classified yet.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {Object.entries(categoryCounts).map(([cat, count]) => {
                        const pct = Math.round((count / products.length) * 100);
                        return (
                          <div key={cat}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                              <span style={{ fontWeight: 600 }}>{cat}</span>
                              <span style={{ color: 'var(--text-secondary)' }}>{count} SKU ({pct}%)</span>
                            </div>
                            <div style={{ height: 6, background: 'var(--bg-elevated)', borderRadius: 3, overflow: 'hidden' }}>
                              <div style={{ width: `${pct}%`, height: '100%', background: 'var(--gradient-blue)' }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Operations & Microservice Audit Log */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800 }}>
                      Recent Merchant Activity
                    </h3>
                    <span className="badge badge-blue">ACID AUDITED</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--emerald-400)', marginTop: 5 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>Catalog Database Synchronized</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                          Verified {products.length} records with Product Service at :8083
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue-400)', marginTop: 5 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>Vendor Entity Profile Active</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                          Embedded Address: {vendorProfile?.address ? `${vendorProfile.address.city}, ${vendorProfile.address.country}` : 'Profile in setup'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--violet-400)', marginTop: 5 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>Order Stream Monitored</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                          {orders.length} orders recorded through Resilience4j circuit pipeline
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* =========================================================================
              TAB 2: PRODUCT MANAGEMENT & INVENTORY TABLE
              ========================================================================= */}
          {activeTab === 'products' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              
              {/* Table Toolbar */}
              <div 
                className="glass-panel" 
                style={{ 
                  padding: '18px 24px', 
                  marginBottom: '20px', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  flexWrap: 'wrap', 
                  gap: '14px' 
                }}
              >
                {/* Category Pills */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {categoriesList.map(cat => (
                    <button
                      key={cat}
                      onClick={() => { setSelectedCategory(cat); setPage(1); }}
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        borderRadius: 'var(--r-full)',
                        backgroundColor: selectedCategory === cat ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-elevated)',
                        color: selectedCategory === cat ? 'var(--blue-400)' : 'var(--text-secondary)',
                        border: `1px solid ${selectedCategory === cat ? 'var(--blue-400)' : 'var(--border-subtle)'}`
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <SearchBar 
                    value={search} 
                    onChange={setSearch} 
                    onSearch={() => setPage(1)} 
                    placeholder="Search your inventory listings..." 
                  />
                  <button className="btn-primary" onClick={handleOpenCreateModal} style={{ padding: '9px 16px' }}>
                    <Plus size={15} /> Add Product
                  </button>
                </div>
              </div>

              {/* Data Table Container */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>Item</th>
                      <th>Product Details</th>
                      <th>Category</th>
                      <th>Unit Price</th>
                      <th>Inventory Units</th>
                      <th>Catalog Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedProducts.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-secondary)' }}>
                          <Package size={36} color="var(--text-tertiary)" style={{ margin: '0 auto 12px' }} />
                          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>No inventory listings found</div>
                          <div style={{ fontSize: '13px', marginTop: 4 }}>Click "Add Product" to publish a new item.</div>
                        </td>
                      </tr>
                    ) : (
                      pagedProducts.map(p => {
                        const imgUrl = getProductImage(p);
                        const isAvailable = p.quantity > 0;
                        return (
                          <tr key={p.id}>
                            <td>
                              <img 
                                src={imgUrl} 
                                alt={p.name} 
                                style={{ width: 48, height: 48, borderRadius: 'var(--r-md)', objectFit: 'cover' }} 
                              />
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, fontSize: '14px' }}>{p.name}</div>
                              <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                                SKU #{p.id}
                              </div>
                            </td>
                            <td>
                              <span className="badge badge-violet">{p.category || 'General'}</span>
                            </td>
                            <td style={{ fontWeight: 700, fontSize: '15px' }}>
                              ${p.price?.toFixed(2)}
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, color: isAvailable ? 'var(--emerald-400)' : 'var(--rose-400)' }}>
                                {p.quantity} units
                              </div>
                            </td>
                            <td>
                              <span className={`badge ${isAvailable ? 'badge-emerald' : 'badge-rose'}`}>
                                {isAvailable ? 'ACTIVE LISTING' : 'OUT OF STOCK'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '6px' }}>
                                <button
                                  className="btn-secondary"
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                  onClick={() => handleOpenEditModal(p)}
                                >
                                  <Edit3 size={13} /> Edit
                                </button>
                                <button
                                  className="btn-danger"
                                  style={{ padding: '6px 10px', fontSize: '12px' }}
                                  onClick={() => setDeleteProductTarget(p)}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <Pagination 
                page={page} 
                totalItems={filteredProducts.length} 
                pageSize={pageSize} 
                onChange={setPage} 
              />

            </motion.div>
          )}

          {/* =========================================================================
              TAB 3: MERCHANT ORDERS PIPELINE
              ========================================================================= */}
          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800 }}>Customer Orders Pipeline</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                    Purchases registered for merchant inventory records
                  </p>
                </div>
                <button className="btn-secondary" onClick={loadData}>
                  <RefreshCw size={14} /> Refresh Orders
                </button>
              </div>

              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Product SKU</th>
                      <th>Quantity</th>
                      <th>Revenue Amount</th>
                      <th>Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-secondary)' }}>
                          No customer orders placed yet for your products.
                        </td>
                      </tr>
                    ) : (
                      orders.map(order => (
                        <tr key={order.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--emerald-400)', fontWeight: 700 }}>
                            #{order.id}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{order.productName || `Product #${order.productId}`}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>SKU #{order.productId}</div>
                          </td>
                          <td>{order.quantity} unit(s)</td>
                          <td style={{ fontWeight: 700, color: 'var(--blue-400)' }}>
                            ${order.totalPrice?.toFixed(2)}
                          </td>
                          <td>
                            <span className="badge badge-emerald">{order.status || 'CONFIRMED'}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              TAB 4: BUSINESS PROFILE & ADDRESS SETTINGS
              ========================================================================= */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <div className="glass-panel" style={{ padding: '36px', maxWidth: '720px' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, marginBottom: '6px' }}>
                  Merchant Store Configuration
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
                  Business credentials and embedded postal address persisted to the Vendor Microservice (:8082).
                </p>

                <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                      Registered Store / Brand Name
                    </label>
                    <input 
                      placeholder="e.g. Apex Core Systems Ltd" 
                      value={profileForm.name} 
                      onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} 
                      required 
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                      Street Address
                    </label>
                    <input 
                      placeholder="400 Innovation Way" 
                      value={profileForm.street} 
                      onChange={e => setProfileForm({ ...profileForm, street: e.target.value })} 
                      required 
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                        City
                      </label>
                      <input 
                        placeholder="Austin" 
                        value={profileForm.city} 
                        onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} 
                        required 
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                        Country
                      </label>
                      <input 
                        placeholder="United States" 
                        value={profileForm.country} 
                        onChange={e => setProfileForm({ ...profileForm, country: e.target.value })} 
                        required 
                      />
                    </div>
                  </div>

                  <div style={{ paddingTop: '10px' }}>
                    <button type="submit" className="btn-primary" style={{ padding: '13px 28px', fontSize: '14px' }}>
                      Save Business Settings
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

        </div>

      </div>

      {/* =========================================================================
          MODAL: ADD / EDIT PRODUCT MODAL
          ========================================================================= */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title={editingProduct ? 'Modify Product Listing' : 'Publish New Product'}
        subtitle={editingProduct ? `Editing SKU #${editingProduct.id}` : 'List an item in the MarketGrid marketplace'}
        size="md"
      >
        <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
              Product Title
            </label>
            <input 
              placeholder="e.g. Wireless Noise-Cancelling Headphones" 
              value={productForm.name} 
              onChange={e => setProductForm({ ...productForm, name: e.target.value })} 
              required 
            />
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
              Product Category
            </label>
            <select 
              value={productForm.category} 
              onChange={e => setProductForm({ ...productForm, category: e.target.value })}
            >
              <option value="Electronics">Electronics</option>
              <option value="Computing Accessories">Computing Accessories</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Home and Appliances">Home and Appliances</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
              Product Image URL
            </label>
            <input 
              placeholder="/images/products/example.jpg or https://..." 
              value={productForm.imageUrl || ''} 
              onChange={e => setProductForm({ ...productForm, imageUrl: e.target.value })} 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Price ($ USD)
              </label>
              <input 
                type="number" 
                step="0.01" 
                placeholder="149.99" 
                value={productForm.price} 
                onChange={e => setProductForm({ ...productForm, price: e.target.value })} 
                required 
              />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Stock Units Available
              </label>
              <input 
                type="number" 
                placeholder="50" 
                value={productForm.quantity} 
                onChange={e => setProductForm({ ...productForm, quantity: e.target.value })} 
                required 
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
              Description & Specifications
            </label>
            <textarea 
              rows={3} 
              placeholder="Provide key features and highlights for buyers..." 
              value={productForm.description} 
              onChange={e => setProductForm({ ...productForm, description: e.target.value })} 
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button 
              type="button" 
              className="btn-secondary" 
              style={{ flex: 1, padding: '12px' }}
              onClick={() => setIsProductModalOpen(false)}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              style={{ flex: 2, padding: '12px' }}
            >
              {editingProduct ? 'Save Updates' : 'Publish Product Listing'}
            </button>
          </div>
        </form>
      </Modal>

      {/* =========================================================================
          MODAL: CONFIRM DELETE MODAL
          ========================================================================= */}
      <ConfirmModal
        isOpen={!!deleteProductTarget}
        onClose={() => setDeleteProductTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product Listing"
        message={`Are you sure you want to permanently remove "${deleteProductTarget?.name}"? It will immediately disappear from the public marketplace catalog.`}
        confirmLabel="Confirm Delete"
        loading={deleting}
      />

    </div>
  );
}
