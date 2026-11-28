import React, { useState, useEffect } from 'react';
import { Users, Trash2, RefreshCw, Server, Activity, ShieldAlert, Store } from 'lucide-react';
import { api } from '../api';

export default function AdminDashboard({ user, notify, health }) {
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const vRes = await api.getAllVendors(search);
      if (vRes.success) setVendors(vRes.data);

      const pRes = await api.getProducts();
      if (pRes.success) setProducts(pRes.data);
    } catch {
      notify('Failed to load administrative directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDeleteVendor = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove merchant "${name}"?`)) return;
    try {
      const res = await api.deleteVendor(id);
      if (res.success) {
        notify(`Vendor "${name}" deleted successfully`);
        loadAll();
      } else {
        notify(res.message || 'Deletion failed', 'error');
      }
    } catch {
      notify('Administrative action failed', 'error');
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 24px' }}>
      {/* Admin Header */}
      <div className="glass-card" style={{ padding: '28px 32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Platform Administration</h1>
            <span className="badge badge-amber">ROOT / ADMIN PRIVILEGES</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Administrator: <strong style={{ color: '#f8fafc' }}>{user.email}</strong> • Global Merchant & Catalog Supervision
          </p>
        </div>

        <button className="btn-secondary" onClick={loadAll}>
          <RefreshCw size={16} /> Sync Cluster
        </button>
      </div>

      {/* Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Active Vendors</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#38bdf8' }}>{vendors.length}</div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Catalog Products</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#c084fc' }}>{products.length}</div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>API Gateway Health</div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#10b981' }}>{health.status || 'UP'}</div>
        </div>
      </div>

      {/* Vendor Directory Table */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Merchant Accounts Directory</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Enforces platform compliance and authorization</p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Filter by vendor name..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              style={{ width: '240px' }} 
            />
            <button className="btn-secondary" onClick={loadAll}>Search</button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading vendors...</div>
        ) : vendors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No merchants found.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' }}>
            {vendors.map(v => (
              <div key={v.id} style={{
                background: 'rgba(13, 18, 30, 0.6)', border: '1px solid var(--border-subtle)',
                padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700' }}>{v.name}</span>
                    <span className="badge badge-purple">ID #{v.id}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#38bdf8', marginBottom: '10px' }}>{v.email}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Address: {v.address?.street ? `${v.address.street}, ${v.address.city}, ${v.address.country}` : 'Not provided'}
                  </div>
                </div>

                <button 
                  className="btn-danger" 
                  style={{ width: '100%', padding: '10px' }}
                  onClick={() => handleDeleteVendor(v.id, v.name)}
                >
                  <Trash2 size={15} /> Terminate Merchant Account
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
