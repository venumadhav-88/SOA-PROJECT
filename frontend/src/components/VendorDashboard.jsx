import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Store, Package, PlusCircle, Edit3, Trash2, 
  RefreshCw, MapPin, CheckCircle, Tag, DollarSign, Layers 
} from 'lucide-react';
import { api } from '../api';
import ConfirmModal from './ui/ConfirmModal';

export default function VendorDashboard({ user, notify }) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [products, setProducts] = useState([]);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Forms
  const [productForm, setProductForm] = useState({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
  const [editingId, setEditingId] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: '', street: '', city: '', country: '' });

  // Delete modal state
  const [deleteProductTarget, setDeleteProductTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const vRes = await api.getVendorByEmail(user.email);
      if (vRes.success && vRes.data) {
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

      const pRes = await api.getProducts();
      if (pRes.success) {
        if (vRes.success && vRes.data?.id) {
          setProducts(pRes.data.filter(p => p.vendorId === vRes.data.id));
        } else {
          setProducts(pRes.data);
        }
      }
    } catch {
      notify('Failed to load merchant data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await api.updateProduct(editingId, {
          name: productForm.name,
          description: productForm.description,
          category: productForm.category,
          price: parseFloat(productForm.price),
          quantity: parseInt(productForm.quantity)
        });
        if (res.success) {
          notify('Product updated successfully!');
          setEditingId(null);
          setProductForm({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
          loadData();
        } else {
          notify(res.message || 'Update failed', 'error');
        }
      } else {
        const res = await api.createProduct({
          name: productForm.name,
          description: productForm.description,
          category: productForm.category,
          price: parseFloat(productForm.price),
          quantity: parseInt(productForm.quantity)
        });
        if (res.success) {
          notify('Product published to catalog!');
          setProductForm({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
          loadData();
        } else {
          notify(res.message || 'Failed to publish. Ensure vendor profile is configured.', 'error');
        }
      }
    } catch {
      notify('Catalog service error', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteProductTarget) return;
    setDeleting(true);
    try {
      const res = await api.deleteProduct(deleteProductTarget.id);
      if (res.success) {
        notify('Product removed successfully');
        setDeleteProductTarget(null);
        loadData();
      } else {
        notify(res.message || 'Delete failed', 'error');
      }
    } catch {
      notify('Failed to delete product', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (vendorProfile && vendorProfile.id) {
        // Update existing vendor
        res = await api.updateVendor(vendorProfile.id, {
          name: profileForm.name,
          address: {
            street: profileForm.street,
            city: profileForm.city,
            country: profileForm.country
          }
        });
      } else {
        // Create new vendor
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
        notify('Merchant profile updated successfully!');
        loadData();
      } else {
        notify(res.message || 'Profile update failed', 'error');
      }
    } catch {
      notify('Vendor profile save error', 'error');
    }
  };

  const totalStockUnits = products.reduce((acc, p) => acc + (p.quantity || 0), 0);
  const totalStockValue = products.reduce((acc, p) => acc + ((p.price || 0) * (p.quantity || 0)), 0);

  return (
    <div style={{ maxWidth: '1280px', margin: '36px auto', padding: '0 24px' }}>
      
      {/* Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel" 
        style={{ padding: '30px 36px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>Merchant Portal</h1>
            <span className="badge badge-violet">MERCHANT CONSOLE</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Merchant: <strong style={{ color: 'var(--text-primary)' }}>{vendorProfile?.name || user.email}</strong>
            {vendorProfile && <span style={{ marginLeft: '10px', color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>(Vendor ID #{vendorProfile.id})</span>}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={activeTab === 'inventory' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('inventory')}
          >
            <Package size={16} /> Inventory ({products.length})
          </button>
          <button 
            className={activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('profile')}
          >
            <Store size={16} /> Merchant Profile
          </button>
        </div>
      </motion.div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div className="stat-card">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Published Listings</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>{products.length}</span>
        </div>
        <div className="stat-card">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Total Units In Stock</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--emerald-400)' }}>{totalStockUnits}</span>
        </div>
        <div className="stat-card">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Catalog Inventory Value</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--blue-400)' }}>${totalStockValue.toFixed(2)}</span>
        </div>
      </div>

      {/* VIEW 1: INVENTORY MANAGEMENT */}
      {activeTab === 'inventory' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) 1.6fr', gap: '28px', alignItems: 'start' }}>
          
          {/* Create/Edit Form */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PlusCircle size={20} color="var(--blue-400)" />
              {editingId ? 'Modify Product Listing' : 'Publish New Item'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Changes will be synchronized via API Gateway and validated in real time.
            </p>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                  Product Name
                </label>
                <input 
                  placeholder="e.g. Wireless Pro Earbuds" 
                  value={productForm.name} 
                  onChange={e => setProductForm({...productForm, name: e.target.value})} 
                  required 
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                  Category
                </label>
                <select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Home">Home & Kitchen</option>
                  <option value="Books">Books</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                    Price ($)
                  </label>
                  <input 
                    type="number" 
                    step="0.01" 
                    placeholder="99.99" 
                    value={productForm.price} 
                    onChange={e => setProductForm({...productForm, price: e.target.value})} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                    Stock Units
                  </label>
                  <input 
                    type="number" 
                    placeholder="50" 
                    value={productForm.quantity} 
                    onChange={e => setProductForm({...productForm, quantity: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                  Description
                </label>
                <textarea 
                  rows={3} 
                  placeholder="Key features and specifications..." 
                  value={productForm.description} 
                  onChange={e => setProductForm({...productForm, description: e.target.value})} 
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                {editingId && (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ flex: 1 }}
                    onClick={() => { setEditingId(null); setProductForm({ name: '', description: '', category: 'Electronics', price: '', quantity: '' }); }}
                  >
                    Cancel
                  </button>
                )}
                <button type="submit" className="btn-primary" style={{ flex: 2 }}>
                  {editingId ? 'Save Updates' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>

          {/* Listings Table */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800 }}>Your Active Listings ({products.length})</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Enforces vendor ownership at microservice layer</p>
              </div>
              <button className="btn-secondary" onClick={loadData}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>Loading items...</div>
            ) : products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                No listings created yet. Use the form to publish your first item.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {products.map(p => (
                  <div key={p.id} style={{
                    background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                    padding: '18px 22px', borderRadius: 'var(--r-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '16px', fontWeight: 700 }}>{p.name}</span>
                        <span className="badge badge-blue">{p.category || 'General'}</span>
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        Price: <strong style={{ color: 'var(--text-primary)' }}>${p.price?.toFixed(2)}</strong> • Inventory: <span style={{ color: p.quantity > 0 ? 'var(--emerald-400)' : 'var(--rose-400)', fontWeight: 600 }}>{p.quantity} units</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '8px 14px' }}
                        onClick={() => {
                          setEditingId(p.id);
                          setProductForm({ name: p.name, description: p.description || '', category: p.category || 'Electronics', price: p.price, quantity: p.quantity });
                        }}
                      >
                        <Edit3 size={15} /> Edit
                      </button>
                      <button 
                        className="btn-danger" 
                        style={{ padding: '8px 14px' }}
                        onClick={() => setDeleteProductTarget(p)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: STORE PROFILE */}
      {activeTab === 'profile' && (
        <div className="glass-panel" style={{ maxWidth: '640px', margin: '0 auto', padding: '36px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, marginBottom: '8px' }}>Merchant Store Details</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
            Store address is saved as an embedded <code style={{ color: 'var(--blue-400)' }}>BusinessAddress</code> inside PostgreSQL Vendor Service.
          </p>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Store / Brand Name
              </label>
              <input 
                placeholder="e.g. Apex Electronics Ltd" 
                value={profileForm.name} 
                onChange={e => setProfileForm({...profileForm, name: e.target.value})} 
                required 
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Street Address
              </label>
              <input 
                placeholder="400 Silicon Way" 
                value={profileForm.street} 
                onChange={e => setProfileForm({...profileForm, street: e.target.value})} 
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
                  onChange={e => setProfileForm({...profileForm, city: e.target.value})} 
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
                  onChange={e => setProfileForm({...profileForm, country: e.target.value})} 
                  required 
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ padding: '14px', marginTop: '12px' }}>
              Save Merchant Profile
            </button>
          </form>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={!!deleteProductTarget}
        onClose={() => setDeleteProductTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Listing"
        message={`Are you sure you want to permanently remove "${deleteProductTarget?.name}"? This action cannot be reversed.`}
        confirmLabel="Delete Product"
        loading={deleting}
      />
    </div>
  );
}
