import React, { useState, useEffect } from 'react';
import { Store, PlusCircle, Edit3, Trash2, Package, RefreshCw, MapPin } from 'lucide-react';
import { api } from '../api';

export default function VendorDashboard({ user, notify }) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [products, setProducts] = useState([]);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [productForm, setProductForm] = useState({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
  const [editingId, setEditingId] = useState(null);

  const [profileForm, setProfileForm] = useState({ name: '', street: '', city: '', country: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch vendor profile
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

      // 2. Fetch catalog
      const pRes = await api.getProducts();
      if (pRes.success) {
        // Filter to products belonging to this vendor if profile is loaded
        if (vRes.success && vRes.data?.id) {
          setProducts(pRes.data.filter(p => p.vendorId === vRes.data.id));
        } else {
          setProducts(pRes.data);
        }
      }
    } catch {
      notify('Failed to connect to Vendor or Product services', 'error');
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
          notify('New product published to catalog!');
          setProductForm({ name: '', description: '', category: 'Electronics', price: '', quantity: '' });
          loadData();
        } else {
          notify(res.message || 'Creation failed. Ensure your vendor profile is active.', 'error');
        }
      }
    } catch {
      notify('Product service request error', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        notify('Product removed');
        loadData();
      } else {
        notify(res.message || 'Delete failed', 'error');
      }
    } catch {
      notify('Failed to delete product', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createVendorProfile({
        name: profileForm.name,
        address: {
          street: profileForm.street,
          city: profileForm.city,
          country: profileForm.country
        }
      });
      if (res.success) {
        notify('Vendor profile updated successfully!');
        loadData();
      } else {
        notify(res.message || 'Profile update failed', 'error');
      }
    } catch {
      notify('Failed to save vendor profile', 'error');
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 24px' }}>
      {/* Banner */}
      <div className="glass-card" style={{ padding: '28px 32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Vendor Portal</h1>
            <span className="badge badge-purple">MERCHANT CONSOLE</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Merchant: <strong style={{ color: '#f8fafc' }}>{vendorProfile?.name || user.email}</strong>
            {vendorProfile && <span style={{ marginLeft: '10px', color: '#38bdf8' }}>(Vendor ID #{vendorProfile.id})</span>}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={activeTab === 'inventory' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('inventory')}
          >
            <Package size={16} /> Manage Inventory
          </button>
          <button 
            className={activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('profile')}
          >
            <Store size={16} /> Store Profile
          </button>
        </div>
      </div>

      {/* VIEW 1: INVENTORY MANAGEMENT */}
      {activeTab === 'inventory' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '28px', alignItems: 'start' }}>
          {/* Create / Edit Form */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PlusCircle size={20} color="#38bdf8" />
              {editingId ? 'Edit Product Listing' : 'Publish New Product'}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
              Changes will be synchronized with API Gateway & catalog search.
            </p>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Product Name</label>
                <input 
                  placeholder="e.g. Mechanical Gaming Keyboard" 
                  value={productForm.name} 
                  onChange={e => setProductForm({...productForm, name: e.target.value})} 
                  required 
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Category</label>
                <select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Home">Home & Kitchen</option>
                  <option value="Books">Books</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Price ($)</label>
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
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Stock Count</label>
                  <input 
                    type="number" 
                    placeholder="100" 
                    value={productForm.quantity} 
                    onChange={e => setProductForm({...productForm, quantity: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Description</label>
                <textarea 
                  rows={3} 
                  placeholder="Features, specifications and details..." 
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
                  {editingId ? 'Save Changes' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>

          {/* Current Inventory Table */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Live Product Listings</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Your active items in the MarketGrid marketplace</p>
              </div>
              <button className="btn-secondary" onClick={loadData}>
                <RefreshCw size={15} />
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading items...</div>
            ) : products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                No products published yet. Use the form on the left to add your first item.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {products.map(p => (
                  <div key={p.id} style={{
                    background: 'rgba(13, 18, 30, 0.6)', border: '1px solid var(--border-subtle)',
                    padding: '16px 20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '700' }}>{p.name}</span>
                        <span className="badge badge-blue">{p.category || 'General'}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Price: <strong style={{ color: '#f8fafc' }}>${p.price.toFixed(2)}</strong> • In Stock: <span style={{ color: p.quantity > 0 ? '#10b981' : '#f43f5e', fontWeight: '600' }}>{p.quantity} units</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '8px 12px' }}
                        onClick={() => {
                          setEditingId(p.id);
                          setProductForm({ name: p.name, description: p.description || '', category: p.category || 'Electronics', price: p.price, quantity: p.quantity });
                        }}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button 
                        className="btn-danger" 
                        style={{ padding: '8px 12px' }}
                        onClick={() => handleDeleteProduct(p.id)}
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
        <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto', padding: '36px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Merchant Company Details</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
            Store details are mapped to an embedded <code style={{ color: '#38bdf8' }}>BusinessAddress</code> inside the PostgreSQL Vendor Service.
          </p>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Store / Brand Name</label>
              <input 
                placeholder="Apex Retail Corp" 
                value={profileForm.name} 
                onChange={e => setProfileForm({...profileForm, name: e.target.value})} 
                required 
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Street Address</label>
              <input 
                placeholder="500 Innovation Parkway" 
                value={profileForm.street} 
                onChange={e => setProfileForm({...profileForm, street: e.target.value})} 
                required 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>City</label>
                <input 
                  placeholder="Austin" 
                  value={profileForm.city} 
                  onChange={e => setProfileForm({...profileForm, city: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Country</label>
                <input 
                  placeholder="United States" 
                  value={profileForm.country} 
                  onChange={e => setProfileForm({...profileForm, country: e.target.value})} 
                  required 
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ padding: '12px', marginTop: '10px' }}>
              Save Vendor Profile
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
