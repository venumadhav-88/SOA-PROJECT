import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Lock, User, ArrowRight, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { api } from '../api';

export default function AuthPage({ initialMode = 'login', onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const res = await api.login({ email: form.email, password: form.password });
        if (res.success && res.data?.token) {
          onAuthSuccess(res.data.token);
        } else {
          setError(res.message || 'Login failed. Please verify email and password.');
        }
      } else {
        const res = await api.signup(form);
        if (res.success) {
          setIsLogin(true);
          setError('');
          alert('Account registered successfully! You may now sign in.');
        } else {
          setError(res.message || 'Registration rejected. Email may already be in use.');
        }
      }
    } catch {
      setError('Connection failure. Please confirm Gateway (:8089) and User Service (:8081) are running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 180px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="glass-panel" 
        style={{ maxWidth: '460px', width: '100%', padding: '40px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '54px', height: '54px', borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(192,132,252,0.2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <ShieldCheck size={28} color="#38bdf8" />
          </div>
          <h2 style={{ fontSize: '26px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '8px' }}>
            {isLogin ? 'Sign In to MarketGrid' : 'Create an Account'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            {isLogin ? 'Enter your credentials to access your secure portal' : 'Register for access to customer or merchant dashboards'}
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#fb7185', padding: '12px 16px', borderRadius: '12px', fontSize: '13px', marginBottom: '20px'
            }}
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {!isLogin && (
            <>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. John Doe"
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})}
                    required 
                    style={{ paddingLeft: '40px' }}
                  />
                  <User size={18} color="var(--text-dim)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>
                  Select Account Role
                </label>
                <select 
                  value={form.role} 
                  onChange={e => setForm({...form, role: e.target.value})}
                >
                  <option value="USER">Customer (Order Placement & Invoices)</option>
                  <option value="VENDOR">Merchant / Vendor (Catalog Management)</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input 
                type="email" 
                placeholder="you@domain.com"
                value={form.email} 
                onChange={e => setForm({...form, email: e.target.value})}
                required 
                style={{ paddingLeft: '40px' }}
              />
              <Mail size={18} color="var(--text-dim)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••"
                value={form.password} 
                onChange={e => setForm({...form, password: e.target.value})}
                required 
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
              />
              <Lock size={18} color="var(--text-dim)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', padding: '6px' }}
              >
                {showPassword ? <EyeOff size={16} color="var(--text-dim)" /> : <Eye size={16} color="var(--text-dim)" />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ padding: '14px', marginTop: '8px', fontSize: '15px' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In to Portal' : 'Register Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '28px', fontSize: '14px', color: 'var(--text-muted)' }}>
          {isLogin ? "Don't have an account yet? " : "Already registered? "}
          <span 
            style={{ color: '#38bdf8', cursor: 'pointer', fontWeight: '600' }}
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
          >
            {isLogin ? 'Sign up here' : 'Sign in here'}
          </span>
        </div>

        {/* Quick Admin Credential Hint */}
        <div style={{ marginTop: '24px', padding: '12px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', textAlign: 'center', fontSize: '12px', color: 'var(--text-dim)' }}>
          Super Admin: <code style={{ color: '#38bdf8' }}>admin@marketgrid.com</code> / <code style={{ color: '#38bdf8' }}>admin123</code>
        </div>
      </motion.div>
    </div>
  );
}
