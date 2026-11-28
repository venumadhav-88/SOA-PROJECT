import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, LogIn, LogOut, CheckCircle, AlertTriangle, 
  Activity, ArrowLeft, Shield, Store, Users, UserCheck, Sparkles,
  Menu, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from './api';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import UserDashboard from './components/UserDashboard';
import VendorDashboard from './components/VendorDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('mg_token') || '');
  const [user, setUser] = useState(null);
  const [view, setView] = useState(() => localStorage.getItem('mg_token') ? 'dashboard' : 'landing');
  const [health, setHealth] = useState({ status: 'UP' });
  const [notification, setNotification] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      if (decoded && (view.startsWith('auth') || view === 'landing')) {
        setView('dashboard');
      }
    } else {
      setUser(null);
      if (view === 'dashboard') setView('landing');
    }
  }, [token]);

  // Track scroll position for navbar transparency and glass intensification
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    setMobileMenuOpen(false);
    notify('Logged out successfully');
  };

  const handleAuthSuccess = (newToken) => {
    localStorage.setItem('mg_token', newToken);
    setToken(newToken);
    const decoded = decodeToken(newToken);
    setUser(decoded);
    setView('dashboard');
    setMobileMenuOpen(false);
    notify(`Welcome back, ${decoded?.email}!`);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-void)' }}>
      
      {/* Premium Sticky Responsive Navigation Bar */}
      <header 
        style={{ 
          position: 'sticky', 
          top: 0, 
          zIndex: 500,
          padding: scrolled ? '12px 32px' : '18px 36px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          backgroundColor: scrolled ? 'rgba(6, 13, 26, 0.95)' : 'rgba(10, 22, 40, 0.75)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: `1px solid ${scrolled ? 'var(--border-normal)' : 'var(--border-faint)'}`,
          boxShadow: scrolled ? 'var(--shadow-md)' : 'none',
          transition: 'all 0.25s ease'
        }}
      >
        {/* Brand Logo & Cluster Port Indicator */}
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
          onClick={() => { setView(user ? 'dashboard' : 'landing'); setMobileMenuOpen(false); }}
        >
          <div style={{ 
            background: 'var(--gradient-blue)', 
            padding: '9px', borderRadius: 'var(--r-lg)', display: 'flex',
            boxShadow: '0 4px 16px var(--blue-glow)'
          }}>
            <ShoppingBag size={20} color="#060911" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '21px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Market<span style={{ color: 'var(--blue-400)' }}>Grid</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-tertiary)' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: health.status === 'UP' ? 'var(--emerald-400)' : 'var(--rose-400)' }}></span>
              Gateway :8089 {health.status || 'OFFLINE'}
            </div>
          </div>
        </div>

        {/* Desktop Action Controls */}
        <div className="hide-sm" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {view !== 'landing' && !user && (
            <button className="btn-secondary" onClick={() => setView('landing')}>
              <ArrowLeft size={16} /> Home
            </button>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14px', fontWeight: 700 }}>{user.email}</div>
                <div style={{ fontSize: '11px', color: 'var(--blue-400)', fontWeight: 600, letterSpacing: '0.3px' }}>
                  {user.role === 'ADMIN' ? '⚡ ROOT MASTER ADMIN' : user.role === 'VENDOR' ? '🏢 MERCHANT / VENDOR' : '🛍️ CUSTOMER'}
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

        {/* Mobile Hamburger Button */}
        <div style={{ display: 'none' }} className="mobile-toggle">
          <button 
            className="btn-ghost" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ padding: '8px' }}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: 'fixed',
              top: 68,
              left: 0,
              right: 0,
              zIndex: 490,
              backgroundColor: 'var(--bg-overlay)',
              borderBottom: '1px solid var(--border-normal)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            {user ? (
              <>
                <div style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border-faint)' }}>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>{user.email}</div>
                  <div style={{ fontSize: '12px', color: 'var(--blue-400)' }}>{user.role}</div>
                </div>
                <button className="btn-primary" onClick={() => { setView('dashboard'); setMobileMenuOpen(false); }}>
                  Go to Dashboard
                </button>
                <button className="btn-secondary" onClick={handleLogout}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <button className="btn-secondary" onClick={() => { setView('auth-login'); setMobileMenuOpen(false); }}>
                  Sign In
                </button>
                <button className="btn-primary" onClick={() => { setView('auth-signup'); setMobileMenuOpen(false); }}>
                  Get Started
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{
              position: 'fixed', bottom: '28px', right: '28px', zIndex: 2000,
              background: notification.type === 'error' ? 'rgba(244, 63, 94, 0.95)' : 'rgba(16, 185, 129, 0.95)',
              color: 'white', padding: '14px 24px', borderRadius: 'var(--r-lg)',
              boxShadow: 'var(--shadow-xl)', display: 'flex', alignItems: 'center', gap: '10px',
              backdropFilter: 'blur(12px)'
            }}
          >
            {notification.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
            <span style={{ fontSize: '14px', fontWeight: 600 }}>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Routing with Animated Transitions */}
      <main style={{ flex: 1 }}>
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <LandingPage 
                onExplore={() => {
                  if (user) setView('dashboard');
                  else setView('auth-login');
                }} 
                onAuth={(mode) => setView(mode === 'login' ? 'auth-login' : 'auth-signup')}
                health={health}
              />
            </motion.div>
          )}

          {(view === 'auth-login' || view === 'auth-signup') && (
            <motion.div key="auth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <AuthPage 
                initialMode={view === 'auth-login' ? 'login' : 'signup'} 
                onAuthSuccess={handleAuthSuccess} 
              />
            </motion.div>
          )}

          {view === 'dashboard' && user && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {user.role === 'USER' && <UserDashboard user={user} notify={notify} />}
              {user.role === 'VENDOR' && <VendorDashboard user={user} notify={notify} />}
              {user.role === 'ADMIN' && <AdminDashboard user={user} notify={notify} health={health} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Global Minimal Footer */}
      <footer style={{ borderTop: '1px solid var(--border-faint)', padding: '32px 36px', textAlign: 'center', fontSize: '13px', color: 'var(--text-tertiary)', backgroundColor: 'var(--bg-void)' }}>
        MarketGrid Distributed System • Spring Boot 3 & Spring Cloud Gateway • Netflix Eureka Registry • PostgreSQL 16 • Resilience4j
      </footer>
    </div>
  );
}
