import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, LogIn, LogOut, CheckCircle, AlertTriangle, 
  Activity, ArrowLeft, Shield, Store, Users, UserCheck 
} from 'lucide-react';
import { api } from './api';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import UserDashboard from './components/UserDashboard';
import VendorDashboard from './components/VendorDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('mg_token') || '');
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing'); // 'landing', 'auth-login', 'auth-signup', 'dashboard'
  const [health, setHealth] = useState({ status: 'UP' });
  const [notification, setNotification] = useState(null);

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
      const decoded = decodeToken(token);
      setUser(decoded);
      if (decoded && view.startsWith('auth')) {
        setView('dashboard');
      }
    } else {
      setUser(null);
      if (view === 'dashboard') setView('landing');
    }
  }, [token]);

  // Health poll
  useEffect(() => {
    const check = async () => {
      const h = await api.checkHealth();
      setHealth(h);
    };
    check();
    const interval = setInterval(check, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('mg_token');
    setToken('');
    setUser(null);
    setView('landing');
    notify('Logged out successfully');
  };

  const handleAuthSuccess = (newToken) => {
    localStorage.setItem('mg_token', newToken);
    setToken(newToken);
    const decoded = decodeToken(newToken);
    setUser(decoded);
    setView('dashboard');
    notify(`Welcome back, ${decoded?.email}!`);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Universal Navbar */}
      <header className="glass-header" style={{ padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
          onClick={() => setView(user ? 'dashboard' : 'landing')}
        >
          <div style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)', padding: '8px', borderRadius: '12px', display: 'flex' }}>
            <ShoppingBag size={22} color="#090d16" />
          </div>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.5px' }}>
              Market<span style={{ color: '#38bdf8' }}>Grid</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: health.status === 'UP' ? '#10b981' : '#f43f5e' }}></span>
              Gateway (:8089) {health.status || 'OFFLINE'}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {view !== 'landing' && !user && (
            <button className="btn-secondary" onClick={() => setView('landing')}>
              <ArrowLeft size={16} /> Home
            </button>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: '700' }}>{user.email}</div>
                <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '600' }}>
                  {user.role === 'ADMIN' ? '⚡ ADMINISTRATOR' : user.role === 'VENDOR' ? '🏢 MERCHANT / VENDOR' : '🛍️ VERIFIED CUSTOMER'}
                </div>
              </div>
              <button className="btn-secondary" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-secondary" onClick={() => setView('auth-login')}>
                Sign In
              </button>
              <button className="btn-primary" onClick={() => setView('auth-signup')}>
                Get Started
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Floating Alerts */}
      {notification && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000,
          background: notification.type === 'error' ? 'rgba(244, 63, 94, 0.95)' : 'rgba(16, 185, 129, 0.95)',
          color: 'white', padding: '14px 22px', borderRadius: '12px',
          boxShadow: '0 12px 30px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', gap: '10px',
          backdropFilter: 'blur(10px)', animation: 'fadeIn 0.2s ease-out'
        }}>
          {notification.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
          <span style={{ fontSize: '14px', fontWeight: '600' }}>{notification.message}</span>
        </div>
      )}

      {/* View Routing */}
      <main style={{ flex: 1 }}>
        {view === 'landing' && (
          <LandingPage 
            onExplore={() => {
              if (user) setView('dashboard');
              else setView('auth-login');
            }} 
            onAuth={(mode) => setView(mode === 'login' ? 'auth-login' : 'auth-signup')}
            health={health}
          />
        )}

        {(view === 'auth-login' || view === 'auth-signup') && (
          <AuthPage 
            initialMode={view === 'auth-login' ? 'login' : 'signup'} 
            onAuthSuccess={handleAuthSuccess} 
          />
        )}

        {view === 'dashboard' && user && (
          <>
            {user.role === 'USER' && <UserDashboard user={user} notify={notify} />}
            {user.role === 'VENDOR' && <VendorDashboard user={user} notify={notify} />}
            {user.role === 'ADMIN' && <AdminDashboard user={user} notify={notify} health={health} />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '24px 32px', textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
        MarketGrid Distributed System • Spring Boot 3 & Spring Cloud Gateway • Netflix Eureka Registry • PostgreSQL 16
      </footer>
    </div>
  );
}
