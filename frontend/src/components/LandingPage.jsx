import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  ArrowRight, ShieldCheck, Zap, Server, Database, 
  Activity, Globe, Lock, Layers, ShoppingBag, Terminal, CheckCircle2,
  ChevronRight, Sparkles, RefreshCw, Cpu, GitFork, ArrowUpRight,
  TrendingUp, Boxes, Network, AlertTriangle, Shield, Check
} from 'lucide-react';
import { api } from '../api';

export default function LandingPage({ onExplore, onAuth, health }) {
  const [liveProducts, setLiveProducts] = useState([]);
  const [activeArchStep, setActiveArchStep] = useState(0);
  const [circuitSimState, setCircuitSimState] = useState('CLOSED'); // CLOSED (Normal), OPEN (Tripped), HALF_OPEN
  const [circuitMetrics, setCircuitMetrics] = useState({ requests: 48, failed: 0, fallbackHits: 0 });

  // Fetch real catalog items to display real data
  useEffect(() => {
    let isMounted = true;
    api.getProducts().then(res => {
      if (isMounted) {
        if (res.success && Array.isArray(res.data)) {
          setLiveProducts(res.data);
        } else if (Array.isArray(res)) {
          setLiveProducts(res);
        }
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  // Live Discovery details extracted from actual actuator payload
  const discoveryServices = health?.components?.discoveryComposite?.components?.discoveryClient?.details?.services || 
    ['marketgrid-gateway', 'marketgrid-order', 'marketgrid-product', 'marketgrid-user', 'marketgrid-vendor'];
  
  const eurekaStatus = health?.components?.discoveryComposite?.components?.eureka?.status || 'UP';

  const services = [
    { name: 'marketgrid-gateway', port: '8089', role: 'Reactive WebFlux Gateway & JWT Security Filter', status: health?.status === 'UP' ? 'ONLINE' : 'ACTIVE', color: 'var(--blue-400)' },
    { name: 'marketgrid-eureka', port: '8761', role: 'Dynamic Registry & Instance Discovery', status: eurekaStatus === 'UP' ? 'ONLINE' : 'ACTIVE', color: 'var(--violet-400)' },
    { name: 'marketgrid-user', port: '8081', role: 'Identity Provider, BCrypt Hashes & Role RBAC', status: 'ACTIVE', color: 'var(--emerald-400)' },
    { name: 'marketgrid-vendor', port: '8082', role: 'Merchant Entities & Embedded Business Addresses', status: 'ACTIVE', color: 'var(--amber-400)' },
    { name: 'marketgrid-product', port: '8083', role: 'Catalog Lifecycle & Atomic Stock Deductions', status: 'ACTIVE', color: 'var(--blue-400)' },
    { name: 'marketgrid-order', port: '8084', role: 'Resilience4j Circuit Breaker & @OneToMany Items', status: 'ACTIVE', color: 'var(--rose-400)' },
  ];

  // Circuit breaker simulation interactive toggle
  const triggerCircuitSimulation = (type) => {
    if (type === 'fail') {
      setCircuitSimState('OPEN');
      setCircuitMetrics(prev => ({
        requests: prev.requests + 5,
        failed: prev.failed + 5,
        fallbackHits: prev.fallbackHits + 5
      }));
    } else {
      setCircuitSimState('CLOSED');
      setCircuitMetrics(prev => ({
        requests: prev.requests + 8,
        failed: prev.failed,
        fallbackHits: prev.fallbackHits
      }));
    }
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', backgroundColor: 'var(--bg-void)' }}>
      
      {/* =========================================================================
          HERO SECTION — IMMERSIVE 3D-INSPIRED COMMERCE NETWORK
          ========================================================================= */}
      <section style={{ 
        position: 'relative', 
        minHeight: 'calc(100vh - 75px)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '60px 24px 80px',
        overflow: 'hidden'
      }}>
        {/* Dynamic Canvas Background & Radial Glow Orbs */}
        <div style={{
          position: 'absolute', top: '-140px', left: '50%', transform: 'translateX(-50%)',
          width: '900px', height: '540px',
          background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.22) 0%, rgba(14, 154, 233, 0.08) 45%, transparent 70%)',
          pointerEvents: 'none', zIndex: 0
        }} />
        <div style={{
          position: 'absolute', bottom: '10%', right: '-8%',
          width: '560px', height: '560px',
          background: 'radial-gradient(circle at center, rgba(167, 139, 250, 0.14) 0%, transparent 65%)',
          pointerEvents: 'none', zIndex: 0
        }} />
        <div style={{
          position: 'absolute', top: '25%', left: '-8%',
          width: '480px', height: '480px',
          background: 'radial-gradient(circle at center, rgba(56, 189, 248, 0.12) 0%, transparent 60%)',
          pointerEvents: 'none', zIndex: 0
        }} />

        {/* Subtle Cyber Grid Background Matrix */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
          pointerEvents: 'none', zIndex: 0
        }} />

        <div style={{ maxWidth: '1280px', width: '100%', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'center' }}>
            
            {/* Left Column: Dramatic Copy & Live Actions */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                style={{ 
                  display: 'inline-flex', alignItems: 'center', gap: '10px', 
                  padding: '6px 16px', borderRadius: 'var(--r-full)', 
                  background: 'rgba(56, 189, 248, 0.08)', border: '1px solid var(--border-blue)',
                  marginBottom: '28px'
                }}
              >
                <span style={{ 
                  width: 8, height: 8, borderRadius: '50%', 
                  backgroundColor: health?.status === 'UP' ? 'var(--emerald-400)' : 'var(--amber-400)',
                  boxShadow: `0 0 10px ${health?.status === 'UP' ? 'var(--emerald-400)' : 'var(--amber-400)'}`
                }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--blue-400)', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                  Gateway Active • :8089 ({health?.status || 'OFFLINE'})
                </span>
                <span style={{ color: 'var(--text-tertiary)' }}>|</span>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Eureka Discovery :8761</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(46px, 6.2vw, 76px)',
                  fontWeight: 800,
                  lineHeight: 1.05,
                  letterSpacing: '-2px',
                  marginBottom: '18px'
                }}
              >
                COMMERCE<br />
                <span className="gradient-text-blue">WITHOUT LIMITS.</span>
              </motion.h1>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(20px, 2.5vw, 26px)',
                  fontWeight: 600,
                  color: 'var(--violet-400)',
                  marginBottom: '20px',
                  letterSpacing: '-0.5px'
                }}
              >
                Engineered to stay resilient.
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                style={{
                  fontSize: '16px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.65,
                  maxWidth: '540px',
                  marginBottom: '38px'
                }}
              >
                Experience a new generation of digital commerce powered by intelligent microservices, dynamic discovery, and resilient infrastructure.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.32 }}
                style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}
              >
                <button 
                  className="btn-primary" 
                  style={{ padding: '15px 32px', fontSize: '15px', borderRadius: 'var(--r-md)' }} 
                  onClick={onExplore}
                >
                  Explore Marketplace <ArrowRight size={18} />
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '15px 28px', fontSize: '15px', borderRadius: 'var(--r-md)' }} 
                  onClick={() => onAuth('login')}
                >
                  Access Workspace
                </button>
              </motion.div>
            </div>

            {/* Right Column: Interactive 3D Floating Topology & Real Services Hub */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              style={{ position: 'relative' }}
            >
              {/* Outer Glow Halo */}
              <div style={{
                position: 'absolute', inset: -15,
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(167, 139, 250, 0.15))',
                filter: 'blur(35px)',
                borderRadius: 'var(--r-2xl)',
                zIndex: 0
              }} />

              {/* Central Command Matrix Panel */}
              <div 
                className="glass-panel" 
                style={{ 
                  position: 'relative', 
                  zIndex: 1, 
                  padding: '32px', 
                  backgroundColor: 'rgba(10, 22, 40, 0.85)',
                  border: '1px solid var(--border-normal)',
                  boxShadow: 'var(--shadow-xl)'
                }}
              >
                {/* Panel Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-faint)', paddingBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--blue-400)', boxShadow: '0 0 12px var(--blue-400)' }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      DISTRIBUTED TOPOLOGY MESH
                    </span>
                  </div>
                  <span className="badge badge-blue">REACTIVE WEBFLUX</span>
                </div>

                {/* Microservice Node Orbit Visualization */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {services.slice(0, 4).map((svc, i) => (
                    <motion.div 
                      key={svc.name}
                      whileHover={{ x: 6, borderColor: 'var(--border-blue)' }}
                      style={{
                        padding: '14px 18px',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--r-lg)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ 
                          width: 32, height: 32, borderRadius: 'var(--r-md)', 
                          backgroundColor: 'rgba(255,255,255,0.04)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: svc.color 
                        }}>
                          <Cpu size={16} />
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{svc.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Port :{svc.port}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--emerald-400)' }}>{svc.status}</span>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--emerald-400)' }} />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Floating Real Telemetry Banner */}
                <div style={{
                  marginTop: '20px',
                  padding: '12px 16px',
                  borderRadius: 'var(--r-md)',
                  background: 'rgba(56, 189, 248, 0.06)',
                  border: '1px solid var(--border-blue)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px'
                }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>Live Catalog Availability:</span>
                  <strong style={{ color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>
                    {liveProducts.length > 0 ? `${liveProducts.length} Verified SKUs in Datastore` : 'Connected to Catalog Service'}
                  </strong>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>


      {/* =========================================================================
          SECTION 1 — THE PROBLEM
          "Modern commerce demands more than ordinary infrastructure."
          ========================================================================= */}
      <section style={{ padding: '100px 24px', position: 'relative', borderTop: '1px solid var(--border-faint)' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <div style={{ maxWidth: '780px', marginBottom: '64px' }}>
            <span className="badge badge-rose" style={{ marginBottom: '14px' }}>ARCHITECTURAL CHALLENGE</span>
            <h2 style={{ 
              fontFamily: 'var(--font-display)', 
              fontSize: 'clamp(32px, 4.5vw, 52px)', 
              fontWeight: 800, 
              lineHeight: 1.15,
              letterSpacing: '-1px',
              marginBottom: '18px' 
            }}>
              Modern commerce demands more than ordinary infrastructure.
            </h2>
            <p style={{ fontSize: '17px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Monolithic commerce stacks cascade into total site downtime during sudden inventory spikes, lock databases into single points of failure, and fail to isolate tenant transactions.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
            <motion.div 
              whileHover={{ y: -4 }}
              className="glass-panel" 
              style={{ padding: '32px', borderColor: 'rgba(244, 63, 94, 0.2)' }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 'var(--r-md)', backgroundColor: 'rgba(244, 63, 94, 0.12)', color: 'var(--rose-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <AlertTriangle size={22} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>Cascading Service Outages</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                When payment or catalog subsystems experience latency spikes, unthrottled thread pools deplete server resources, bringing down browsing and checkout simultaneously.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -4 }}
              className="glass-panel" 
              style={{ padding: '32px', borderColor: 'rgba(245, 158, 11, 0.2)' }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 'var(--r-md)', backgroundColor: 'rgba(245, 158, 11, 0.12)', color: 'var(--amber-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Database size={22} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>Database Bottlenecks & Race Conditions</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                Shared database tables risk lock escalation and overselling when hundreds of concurrent users attempt checkout against the exact same inventory record.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -4 }}
              className="glass-panel" 
              style={{ padding: '32px', borderColor: 'rgba(56, 189, 248, 0.2)' }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 'var(--r-md)', backgroundColor: 'rgba(56, 189, 248, 0.12)', color: 'var(--blue-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>The MarketGrid Solution</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                A decoupled Service-Oriented Architecture where each domain maintains bounded transactional persistence, guarded by circuit breakers and edge token validation.
              </p>
            </motion.div>
          </div>

        </div>
      </section>


      {/* =========================================================================
          SECTION 2 — THE ECOSYSTEM
          "Everything connected. Everything coordinated."
          ========================================================================= */}
      <section style={{ padding: '100px 24px', backgroundColor: 'var(--bg-base)', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 64px' }}>
            <span className="badge badge-violet" style={{ marginBottom: '12px' }}>UNIFIED COMMERCE MESH</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              Everything connected. Everything coordinated.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Customers, merchants, catalogs, orders, and authentication seamlessly interoperate through an intelligent routing fabric.
            </p>
          </div>

          {/* Interactive Ecosystem Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            
            <div className="glass-panel" style={{ padding: '28px', background: 'var(--bg-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: 'rgba(56, 189, 248, 0.12)', color: 'var(--blue-400)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '17px', fontWeight: 700 }}>Customers</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>ROLE: USER</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6 }}>
                Experience lightning-fast catalog search, real-time stock verification, and instant one-click transactional purchases.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '28px', background: 'var(--bg-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: 'rgba(167, 139, 250, 0.12)', color: 'var(--violet-400)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Store size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '17px', fontWeight: 700 }}>Merchants & Vendors</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>ROLE: VENDOR</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6 }}>
                Manage full product lifecycles, configure embedded company addresses, and control inventory allocation safely.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '28px', background: 'var(--bg-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: 'rgba(52, 211, 153, 0.12)', color: 'var(--emerald-400)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Boxes size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '17px', fontWeight: 700 }}>Catalog & Stock Engine</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>SERVICE: PRODUCT (:8083)</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6 }}>
                Enforces strict atomic inventory deductions and internal service authentication signatures during order placement.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '28px', background: 'var(--bg-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: 'rgba(251, 113, 133, 0.12)', color: 'var(--rose-400)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Shield size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: '17px', fontWeight: 700 }}>Master Administration</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>ROLE: ADMIN</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6 }}>
                Root access across all microservices: direct user IAM provisioning, merchant controls, and end-to-end order status mutations.
              </p>
            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECTION 3 — ARCHITECTURE
          "Built on distributed intelligence."
          ========================================================================= */}
      <section style={{ padding: '100px 24px', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', maxWidth: '740px', margin: '0 auto 60px' }}>
            <span className="badge badge-blue" style={{ marginBottom: '12px' }}>SYSTEM DEEP DIVE</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              Built on distributed intelligence.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Real-time request choreography across Spring Cloud Gateway, Netflix Eureka discovery, and specialized microservice nodes.
            </p>
          </div>

          {/* Interactive Topology Stepper */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1.5fr', gap: '32px', alignItems: 'center' }}>
            
            {/* Step Selection Tabs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { title: '1. Edge Ingress & Token Validation', desc: 'Incoming requests hit Gateway :8089. JWT filter verifies HMAC signature, checks role permissions, and strips spoofed headers.', port: '8089' },
                { title: '2. Dynamic Registry Dispatch', desc: 'Gateway queries Eureka Server :8761 registry dynamically to resolve live microservice IP and port instances without hardcoding.', port: '8761' },
                { title: '3. Internal Service-to-Service Calls', desc: 'Order service invokes Product stock checks using X-Internal-Service security signatures, guarded by Resilience4j.', port: '8083 / 8084' },
                { title: '4. Isolated Persistence Boundary', desc: 'Independent PostgreSQL datasources commit transaction changes with complete ACID isolation.', port: '5432' }
              ].map((step, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveArchStep(idx)}
                  style={{
                    cursor: 'pointer',
                    padding: '20px 24px',
                    borderRadius: 'var(--r-lg)',
                    background: activeArchStep === idx ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                    border: `1px solid ${activeArchStep === idx ? 'var(--blue-400)' : 'var(--border-subtle)'}`,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: activeArchStep === idx ? 'var(--blue-400)' : 'var(--text-primary)' }}>
                      {step.title}
                    </span>
                    <span className="badge" style={{ fontSize: '10px' }}>:{step.port}</span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Live Diagram Box */}
            <div className="glass-panel" style={{ padding: '36px', minHeight: '380px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-tertiary)' }}>ACTIVE EXECUTION STAGE</span>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--blue-400)', marginTop: '4px' }}>
                  {activeArchStep === 0 && 'Gateway WebFlux Filter Flow'}
                  {activeArchStep === 1 && 'Eureka Discovery Dynamic Resolution'}
                  {activeArchStep === 2 && 'Internal Inter-Service Call (Resilience4j)'}
                  {activeArchStep === 3 && 'ACID Datastore Commit'}
                </h4>
              </div>

              {/* Graphical Representation */}
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '24px', background: 'var(--bg-void)', borderRadius: 'var(--r-xl)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--r-lg)', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: 'var(--blue-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                    <Globe size={26} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Client</span>
                </div>

                <div style={{ height: 2, flex: 1, backgroundColor: 'var(--blue-400)', margin: '0 12px', position: 'relative' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--blue-400)', position: 'absolute', top: -3, right: 0 }} />
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--r-lg)', backgroundColor: 'rgba(167, 139, 250, 0.15)', color: 'var(--violet-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                    <Network size={26} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Gateway :8089</span>
                </div>

                <div style={{ height: 2, flex: 1, backgroundColor: 'var(--violet-400)', margin: '0 12px', position: 'relative' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--violet-400)', position: 'absolute', top: -3, right: 0 }} />
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--r-lg)', backgroundColor: 'rgba(52, 211, 153, 0.15)', color: 'var(--emerald-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                    <Server size={26} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Microservices</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>


      {/* =========================================================================
          SECTION 4 — RESILIENCE
          "Failure should never define the experience."
          ========================================================================= */}
      <section style={{ padding: '100px 24px', backgroundColor: 'var(--bg-base)', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <div style={{ maxWidth: '780px', marginBottom: '60px' }}>
            <span className="badge badge-emerald" style={{ marginBottom: '12px' }}>FAULT TOLERANCE</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              Failure should never define the experience.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Production backends encounter network splits and spikes. MarketGrid employs Resilience4j Circuit Breakers configured on the Order Service to prevent cascade crashes and gracefully fall back.
            </p>
          </div>

          {/* Circuit Breaker Interactive Simulation Panel */}
          <div className="glass-panel" style={{ padding: '36px', background: 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800 }}>Resilience4j Circuit Breaker Simulator</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Simulate real-time circuit state transitions between Order and Product services</p>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  className="btn-danger" 
                  onClick={() => triggerCircuitSimulation('fail')}
                  style={{ padding: '10px 18px', fontSize: '13px' }}
                >
                  Simulate Network Failure (Trip Open)
                </button>
                <button 
                  className="btn-primary" 
                  onClick={() => triggerCircuitSimulation('recover')}
                  style={{ padding: '10px 18px', fontSize: '13px' }}
                >
                  Restore Health (Close Circuit)
                </button>
              </div>
            </div>

            {/* Metrics Display */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <div style={{ background: 'var(--bg-elevated)', padding: '20px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Circuit State</div>
                <div style={{ 
                  fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800, 
                  color: circuitSimState === 'CLOSED' ? 'var(--emerald-400)' : 'var(--rose-400)' 
                }}>
                  {circuitSimState}
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {circuitSimState === 'CLOSED' ? 'Normal Inter-service execution' : 'Fallback method active, requests shielded'}
                </span>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '20px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Failure Threshold</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  50%
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>10-call sliding window configured</span>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '20px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Fallback Hits</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800, color: 'var(--amber-400)' }}>
                  {circuitMetrics.fallbackHits}
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Graceful fallback responses returned</span>
              </div>
            </div>
          </div>

        </div>
      </section>


      {/* =========================================================================
          SECTION 5 — COMMERCE
          "One ecosystem. Endless possibilities."
          ========================================================================= */}
      <section style={{ padding: '100px 24px', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 60px' }}>
            <span className="badge badge-blue" style={{ marginBottom: '12px' }}>LIVE DISCOVERY</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              One ecosystem. Endless possibilities.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Inspect live catalog records retrieved directly from the Product microservice datastore through the API Gateway.
            </p>
          </div>

          {liveProducts.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '22px' }}>
              {liveProducts.slice(0, 4).map(p => (
                <div key={p.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span className="badge badge-violet">{p.category || 'General'}</span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--emerald-400)' }}>
                        {p.quantity} In Stock
                      </span>
                    </div>
                    <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>{p.name}</h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
                      {p.description || 'Verified merchant item verified across MarketGrid.'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-faint)' }}>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ${p.price?.toFixed(2)}
                    </div>
                    <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={onExplore}>
                      Buy in Portal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '48px', textAlign: 'center' }}>
              <ShoppingBag size={42} color="var(--blue-400)" style={{ margin: '0 auto 16px' }} />
              <h4 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>Marketplace Gateway Online</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>Sign in to start publishing merchant inventory or placing transactional orders.</p>
              <button className="btn-primary" onClick={onExplore}>Launch Marketplace</button>
            </div>
          )}

        </div>
      </section>


      {/* =========================================================================
          SECTION 6 — FINAL CTA
          "Build your next commerce experience with MarketGrid."
          ========================================================================= */}
      <section style={{ padding: '100px 24px 120px', position: 'relative' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          
          <div 
            className="glass-panel" 
            style={{ 
              padding: '64px 36px', 
              textAlign: 'center', 
              background: 'linear-gradient(135deg, rgba(15,30,53,0.9) 0%, rgba(10,22,40,0.9) 100%)',
              border: '1px solid var(--border-normal)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* Background Glow */}
            <div style={{
              position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%)',
              width: '500px', height: '240px',
              background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.25), transparent 70%)',
              pointerEvents: 'none', zIndex: 0
            }} />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: 'clamp(32px, 5vw, 54px)', 
                fontWeight: 800, 
                letterSpacing: '-1.5px',
                marginBottom: '18px' 
              }}>
                Build your next commerce experience with MarketGrid.
              </h2>
              <p style={{ fontSize: '17px', color: 'var(--text-secondary)', maxWidth: '620px', margin: '0 auto 36px', lineHeight: 1.6 }}>
                Join the platform engineered for zero-downtime, reactive microservice scaling, and resilient transactions.
              </p>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button 
                  className="btn-primary" 
                  style={{ padding: '16px 36px', fontSize: '16px' }}
                  onClick={() => onAuth('signup')}
                >
                  Create Your Account <ArrowRight size={18} />
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '16px 32px', fontSize: '16px' }}
                  onClick={() => onAuth('login')}
                >
                  Sign In to Dashboard
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
