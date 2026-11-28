import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Mail, Lock, User, Eye, EyeOff, ShoppingBag, Store, CheckCircle, AlertTriangle } from 'lucide-react';
import { api } from '../api';

export default function AuthPage({ initialMode = 'login', onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/\d/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;
    return score; // 0 - 4
  };

  const strength = getPasswordStrength(form.password);
  const strengthColors = ['var(--rose-400)', 'var(--amber-400)', 'var(--blue-400)', 'var(--emerald-400)'];
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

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
          setSuccessMsg('Account registered successfully! Switching to sign in...');
          setTimeout(() => {
            setIsLogin(true);
            setSuccessMsg('');
            setError('');
          }, 2000);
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
        style={{ maxWidth: '480px', width: '100%', padding: '40px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: 'var(--r-xl)',
            background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(167,139,250,0.2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', border: '1px solid var(--border-subtle)'
          }}>
            <ShieldCheck size={28} color="var(--blue-400)" />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '8px' }}>
            {isLogin ? 'Sign In to MarketGrid' : 'Create an Account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {isLogin ? 'Enter your credentials to access your secure portal' : 'Register for verified customer or merchant privileges'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', background: 'var(--bg-elevated)', padding: '4px', borderRadius: 'var(--r-md)', marginBottom: '24px' }}>
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(''); setSuccessMsg(''); }}
            style={{
              flex: 1, padding: '10px', fontSize: '13px',
              backgroundColor: isLogin ? 'var(--bg-overlay)' : 'transparent',
              color: isLogin ? 'var(--text-primary)' : 'var(--text-tertiary)',
              borderRadius: 'var(--r-sm)',
              boxShadow: isLogin ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(''); setSuccessMsg(''); }}
            style={{
              flex: 1, padding: '10px', fontSize: '13px',
              backgroundColor: !isLogin ? 'var(--bg-overlay)' : 'transparent',
              color: !isLogin ? 'var(--text-primary)' : 'var(--text-tertiary)',
              borderRadius: 'var(--r-sm)',
              boxShadow: !isLogin ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)',
              color: 'var(--rose-400)', padding: '12px 16px', borderRadius: 'var(--r-md)', fontSize: '13px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '10px'
            }}
          >
            <AlertTriangle size={16} />
            <span>{error}</span>
          </motion.div>
        )}

        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)',
              color: 'var(--emerald-400)', padding: '12px 16px', borderRadius: 'var(--r-md)', fontSize: '13px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '10px'
            }}
          >
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {!isLogin && (
            <>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. Alex Morgan"
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})}
                    required 
                    style={{ paddingLeft: '40px' }}
                  />
                  <User size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>

              {/* Visual Role Selector */}
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                  Select Account Role
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div 
                    onClick={() => setForm({...form, role: 'USER'})}
                    style={{
                      cursor: 'pointer',
                      padding: '14px',
                      borderRadius: 'var(--r-md)',
                      backgroundColor: form.role === 'USER' ? 'rgba(56, 189, 248, 0.12)' : 'var(--bg-elevated)',
                      border: `1px solid ${form.role === 'USER' ? 'var(--blue-400)' : 'var(--border-subtle)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <ShoppingBag size={20} color={form.role === 'USER' ? 'var(--blue-400)' : 'var(--text-tertiary)'} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: form.role === 'USER' ? 'var(--text-primary)' : 'var(--text-secondary)' }}>Customer</span>
                  </div>

                  <div 
                    onClick={() => setForm({...form, role: 'VENDOR'})}
                    style={{
                      cursor: 'pointer',
                      padding: '14px',
                      borderRadius: 'var(--r-md)',
                      backgroundColor: form.role === 'VENDOR' ? 'rgba(167, 139, 250, 0.12)' : 'var(--bg-elevated)',
                      border: `1px solid ${form.role === 'VENDOR' ? 'var(--violet-400)' : 'var(--border-subtle)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Store size={20} color={form.role === 'VENDOR' ? 'var(--violet-400)' : 'var(--text-tertiary)'} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: form.role === 'VENDOR' ? 'var(--text-primary)' : 'var(--text-secondary)' }}>Merchant</span>
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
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
              <Mail size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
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
              <Lock size={18} color="var(--text-tertiary)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', padding: '6px' }}
              >
                {showPassword ? <EyeOff size={16} color="var(--text-tertiary)" /> : <Eye size={16} color="var(--text-tertiary)" />}
              </button>
            </div>

            {/* Password strength bar */}
            {!isLogin && form.password && (
              <div style={{ marginTop: '8px' }}>
                <div style={{ display: 'flex', gap: '4px', height: '4px', marginBottom: '4px' }}>
                  {[0, 1, 2, 3].map(idx => (
                    <div 
                      key={idx} 
                      style={{ 
                        flex: 1, 
                        height: '100%', 
                        borderRadius: '2px', 
                        backgroundColor: idx < strength ? strengthColors[strength - 1] : 'var(--bg-elevated)',
                        transition: 'background-color 0.25s ease'
                      }} 
                    />
                  ))}
                </div>
                <div style={{ fontSize: '11px', color: strength > 0 ? strengthColors[strength - 1] : 'var(--text-tertiary)', textAlign: 'right' }}>
                  {strength > 0 ? `${strengthLabels[strength - 1]} password` : 'Too short'}
                </div>
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ padding: '14px', marginTop: '6px', fontSize: '15px' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In to Portal' : 'Register Account'}
          </button>
        </form>

        {/* Quick Admin Credential Hint */}
        <div style={{ marginTop: '24px', padding: '12px 14px', borderRadius: 'var(--r-md)', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', textAlign: 'center', fontSize: '12px', color: 'var(--text-tertiary)' }}>
          Super Admin: <code style={{ color: 'var(--blue-400)' }}>admin@marketgrid.com</code> / <code style={{ color: 'var(--blue-400)' }}>admin123</code>
        </div>
      </motion.div>
    </div>
  );
}
