import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, ShieldCheck, Zap, Server, Database, 
  Activity, Globe, Lock, Layers, ShoppingBag, Terminal, CheckCircle2,
  ChevronRight, Sparkles, RefreshCw, Cpu, GitFork, ArrowUpRight,
  TrendingUp, Boxes, Network, AlertTriangle, Shield, Check, Eye, Store
} from 'lucide-react';
import { api } from '../api';

// Motion transition constants
const transitionSpring = { type: 'spring', damping: 25, stiffness: 200 };
const transitionSmooth = { duration: 0.6, ease: [0.16, 1, 0.3, 1] };

export default function LandingPage({ onExplore, onAuth, health }) {
  const [liveProducts, setLiveProducts] = useState([]);
  const [activeArchStep, setActiveArchStep] = useState(0);
  const [circuitSimState, setCircuitSimState] = useState('CLOSED'); // CLOSED (Normal), OPEN (Tripped)
  const [circuitMetrics, setCircuitMetrics] = useState({ requests: 48, failed: 0, fallbackHits: 0 });
  const [activeHoverNode, setActiveHoverNode] = useState(null);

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

  const discoveryServices = health?.components?.discoveryComposite?.components?.discoveryClient?.details?.services || 
    ['marketgrid-gateway', 'marketgrid-order', 'marketgrid-product', 'marketgrid-user', 'marketgrid-vendor'];
  
  const eurekaStatus = health?.components?.discoveryComposite?.components?.eureka?.status || 'UP';

  const services = [
    { name: 'marketgrid-gateway', port: '8089', role: 'Reactive WebFlux Gateway & JWT Security Filter', status: health?.status === 'UP' ? 'ONLINE' : 'ACTIVE', color: 'var(--blue-400)', latency: '4ms' },
    { name: 'marketgrid-eureka', port: '8761', role: 'Dynamic Registry & Instance Discovery', status: eurekaStatus === 'UP' ? 'ONLINE' : 'ACTIVE', color: 'var(--violet-400)', latency: '2ms' },
    { name: 'marketgrid-user', port: '8081', role: 'Identity Provider, BCrypt Hashes & Role RBAC', status: 'ACTIVE', color: 'var(--emerald-400)', latency: '6ms' },
    { name: 'marketgrid-vendor', port: '8082', role: 'Merchant Entities & Embedded Business Addresses', status: 'ACTIVE', color: 'var(--amber-400)', latency: '8ms' },
    { name: 'marketgrid-product', port: '8083', role: 'Catalog Lifecycle & Atomic Stock Deductions', status: 'ACTIVE', color: 'var(--blue-400)', latency: '7ms' },
    { name: 'marketgrid-order', port: '8084', role: 'Resilience4j Circuit Breakers & Orders Composition', status: 'ACTIVE', color: 'var(--rose-400)', latency: '12ms' },
  ];

  // Circuit breaker simulation toggle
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
          HERO SECTION — CINEMATIC PARALLAX & FLOWING NETWORK LIGHTING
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
        {/* Animated Gradient Lighting Orbs */}
        <motion.div 
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.18, 0.25, 0.18],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: '-140px', left: '50%', transform: 'translateX(-50%)',
            width: '940px', height: '560px',
            background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.24) 0%, rgba(14, 154, 233, 0.08) 50%, transparent 70%)',
            pointerEvents: 'none', zIndex: 0
          }} 
        />
        <motion.div 
          animate={{
            scale: [1, 1.15, 1],
            x: [0, -20, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', bottom: '10%', right: '-8%',
            width: '560px', height: '560px',
            background: 'radial-gradient(circle at center, rgba(167, 139, 250, 0.16) 0%, transparent 65%)',
            pointerEvents: 'none', zIndex: 0
          }} 
        />
        <motion.div 
          animate={{
            scale: [1, 1.12, 1],
            y: [0, 20, 0]
          }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: '25%', left: '-8%',
            width: '480px', height: '480px',
            background: 'radial-gradient(circle at center, rgba(56, 189, 248, 0.14) 0%, transparent 60%)',
            pointerEvents: 'none', zIndex: 0
          }} 
        />

        {/* Matrix Grid */}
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
            
            {/* Left Column: Heading Reveal & Animated CTAs */}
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
                <motion.span 
                  animate={{ scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ 
                    width: 8, height: 8, borderRadius: '50%', 
                    backgroundColor: health?.status === 'UP' ? 'var(--emerald-400)' : 'var(--amber-400)',
                    boxShadow: `0 0 10px ${health?.status === 'UP' ? 'var(--emerald-400)' : 'var(--amber-400)'}`
                  }} 
                />
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--blue-400)', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                  Gateway Active • :8089 ({health?.status || 'OFFLINE'})
                </span>
                <span style={{ color: 'var(--text-tertiary)' }}>|</span>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Eureka Discovery :8761</span>
              </motion.div>

              {/* Staggered Heading Reveal */}
              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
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
                transition={{ duration: 0.6, delay: 0.2 }}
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
                transition={{ duration: 0.6, delay: 0.3 }}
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
                transition={{ duration: 0.6, delay: 0.38 }}
                style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}
              >
                <motion.button 
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary" 
                  style={{ padding: '15px 32px', fontSize: '15px', borderRadius: 'var(--r-md)' }} 
                  onClick={onExplore}
                >
                  Explore Marketplace <ArrowRight size={18} />
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-secondary" 
                  style={{ padding: '15px 28px', fontSize: '15px', borderRadius: 'var(--r-md)' }} 
                  onClick={() => onAuth('login')}
                >
                  Access Workspace
                </motion.button>
              </motion.div>
            </div>

            {/* Right Column: 3D Interactive Floating Topology Mesh */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{ position: 'relative' }}
            >
              {/* Outer Glow Ambient Halo */}
              <div style={{
                position: 'absolute', inset: -15,
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(167, 139, 250, 0.16))',
                filter: 'blur(35px)',
                borderRadius: 'var(--r-2xl)',
                zIndex: 0
              }} />

              {/* Central Command Matrix Panel */}
              <div 
                className="glass-panel float-slow" 
                style={{ 
                  position: 'relative', 
                  zIndex: 1, 
                  padding: '32px', 
                  backgroundColor: 'rgba(10, 22, 40, 0.88)',
                  border: '1px solid var(--border-normal)',
                  boxShadow: 'var(--shadow-xl)'
                }}
              >
                {/* Panel Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-faint)', paddingBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <motion.div 
                      animate={{ scale: [1, 1.4, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--blue-400)', boxShadow: '0 0 12px var(--blue-400)' }} 
                    />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      DISTRIBUTED TOPOLOGY MESH
                    </span>
                  </div>
                  <span className="badge badge-blue">REACTIVE WEBFLUX</span>
                </div>

                {/* Animated Service Nodes in the Orbit */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {services.slice(0, 4).map((svc, i) => (
                    <motion.div 
                      key={svc.name}
                      whileHover={{ x: 6, borderColor: 'var(--border-blue)', backgroundColor: 'var(--bg-overlay)' }}
                      onMouseEnter={() => setActiveHoverNode(svc)}
                      onMouseLeave={() => setActiveHoverNode(null)}
                      style={{
                        padding: '14px 18px',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--r-lg)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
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
                          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Port :{svc.port} • Response: {svc.latency}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--emerald-400)' }}>{svc.status}</span>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--emerald-400)' }} />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Hover Feedback Toast inside matrix */}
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
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {activeHoverNode ? `Inspecting ${activeHoverNode.name}:` : 'Live Catalog Availability:'}
                  </span>
                  <strong style={{ color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>
                    {activeHoverNode ? activeHoverNode.role : `${liveProducts.length > 0 ? liveProducts.length : '1+'} SKUs in Datastore`}
                  </strong>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 1 — THE PROBLEM (STAGGERED PARALLAX REVEAL)
          ========================================================================= */}
      <section style={{ padding: '100px 24px', position: 'relative', borderTop: '1px solid var(--border-faint)' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={transitionSmooth}
            style={{ maxWidth: '780px', marginBottom: '64px' }}
          >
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
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
            {[
              {
                icon: AlertTriangle, color: 'var(--rose-400)', bg: 'rgba(244, 63, 94, 0.12)', border: 'rgba(244, 63, 94, 0.2)',
                title: 'Cascading Service Outages',
                desc: 'When payment or catalog subsystems experience latency spikes, unthrottled thread pools deplete server resources, bringing down browsing and checkout simultaneously.'
              },
              {
                icon: Database, color: 'var(--amber-400)', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.2)',
                title: 'Database Bottlenecks & Race Conditions',
                desc: 'Shared database tables risk lock escalation and overselling when hundreds of concurrent users attempt checkout against the exact same inventory record.'
              },
              {
                icon: ShieldCheck, color: 'var(--blue-400)', bg: 'rgba(56, 189, 248, 0.12)', border: 'rgba(56, 189, 248, 0.2)',
                title: 'The MarketGrid Solution',
                desc: 'A decoupled Service-Oriented Architecture where each domain maintains bounded transactional persistence, guarded by circuit breakers and edge token validation.'
              }
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div 
                  key={card.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.12 }}
                  whileHover={{ y: -6, borderColor: card.border }}
                  className="glass-panel" 
                  style={{ padding: '32px', borderColor: card.border }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 'var(--r-md)', backgroundColor: card.bg, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>{card.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>{card.desc}</p>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 2 — THE ECOSYSTEM
          ========================================================================= */}
      <section style={{ padding: '100px 24px', backgroundColor: 'var(--bg-base)', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <motion.div 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={transitionSmooth}
            style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 64px' }}
          >
            <span className="badge badge-violet" style={{ marginBottom: '12px' }}>UNIFIED COMMERCE MESH</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              Everything connected. Everything coordinated.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Customers, merchants, catalogs, orders, and authentication seamlessly interoperate through an intelligent routing fabric.
            </p>
          </motion.div>

          {/* Interactive Ecosystem Grid with Staggered Entrance */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            {[
              { icon: ShoppingBag, color: 'var(--blue-400)', bg: 'rgba(56, 189, 248, 0.12)', title: 'Customers', tag: 'ROLE: USER', desc: 'Experience lightning-fast catalog search, real-time stock verification, and instant one-click transactional purchases.' },
              { icon: Store, color: 'var(--violet-400)', bg: 'rgba(167, 139, 250, 0.12)', title: 'Merchants & Vendors', tag: 'ROLE: VENDOR', desc: 'Manage full product lifecycles, configure embedded company addresses, and control inventory allocation safely.' },
              { icon: Boxes, color: 'var(--emerald-400)', bg: 'rgba(52, 211, 153, 0.12)', title: 'Catalog & Stock Engine', tag: 'SERVICE: PRODUCT :8083', desc: 'Enforces strict atomic inventory deductions and internal service authentication signatures during order placement.' },
              { icon: Shield, color: 'var(--rose-400)', bg: 'rgba(251, 113, 133, 0.12)', title: 'Master Administration', tag: 'ROLE: ADMIN', desc: 'Root access across all microservices: direct user IAM provisioning, merchant controls, and end-to-end order status mutations.' }
            ].map((node, i) => {
              const Icon = node.icon;
              return (
                <motion.div 
                  key={node.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -5, borderColor: 'var(--border-normal)' }}
                  className="glass-panel" 
                  style={{ padding: '28px', background: 'var(--bg-surface)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: node.bg, color: node.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '17px', fontWeight: 700 }}>{node.title}</h4>
                      <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{node.tag}</span>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6 }}>{node.desc}</p>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 3 — ARCHITECTURE & DATAFLOW ANIMATION
          ========================================================================= */}
      <section style={{ padding: '100px 24px', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <motion.div 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={transitionSmooth}
            style={{ textAlign: 'center', maxWidth: '740px', margin: '0 auto 60px' }}
          >
            <span className="badge badge-blue" style={{ marginBottom: '12px' }}>SYSTEM DEEP DIVE</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              Built on distributed intelligence.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Real-time request choreography across Spring Cloud Gateway, Netflix Eureka discovery, and specialized microservice nodes.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1.5fr', gap: '32px', alignItems: 'center' }}>
            
            {/* Step Selection Tabs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { title: '1. Edge Ingress & Token Validation', desc: 'Incoming requests hit Gateway :8089. JWT filter verifies HMAC signature, checks role permissions, and strips spoofed headers.', port: '8089' },
                { title: '2. Dynamic Registry Dispatch', desc: 'Gateway queries Eureka Server :8761 registry dynamically to resolve live microservice IP and port instances without hardcoding.', port: '8761' },
                { title: '3. Internal Service-to-Service Calls', desc: 'Order service invokes Product stock checks using X-Internal-Service security signatures, guarded by Resilience4j.', port: '8083 / 8084' },
                { title: '4. Isolated Persistence Boundary', desc: 'Independent PostgreSQL datasources commit transaction changes with complete ACID isolation.', port: '5432' }
              ].map((step, idx) => (
                <motion.div
                  key={idx}
                  onClick={() => setActiveArchStep(idx)}
                  whileHover={{ x: 4 }}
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
                </motion.div>
              ))}
            </div>

            {/* Live Diagram Box with Moving Network Connection Animation */}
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

              {/* Data Flow Graphical Visualization with Animated Packets */}
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '28px', background: 'var(--bg-void)', borderRadius: 'var(--r-xl)', border: '1px solid var(--border-subtle)', position: 'relative' }}>
                <motion.div animate={{ scale: activeArchStep === 0 ? [1, 1.1, 1] : 1 }} transition={{ duration: 1.5, repeat: Infinity }} style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--r-lg)', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: 'var(--blue-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                    <Globe size={26} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Client</span>
                </motion.div>

                {/* Flow Wire 1 */}
                <div style={{ height: 2, flex: 1, backgroundColor: 'rgba(56, 189, 248, 0.3)', margin: '0 12px', position: 'relative', overflow: 'hidden' }}>
                  <motion.div 
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                    style={{ width: '40%', height: '100%', background: 'linear-gradient(90deg, transparent, var(--blue-400), transparent)' }} 
                  />
                </div>

                <motion.div animate={{ scale: activeArchStep === 1 ? [1, 1.1, 1] : 1 }} transition={{ duration: 1.5, repeat: Infinity }} style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--r-lg)', backgroundColor: 'rgba(167, 139, 250, 0.15)', color: 'var(--violet-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                    <Network size={26} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Gateway :8089</span>
                </motion.div>

                {/* Flow Wire 2 */}
                <div style={{ height: 2, flex: 1, backgroundColor: 'rgba(167, 139, 250, 0.3)', margin: '0 12px', position: 'relative', overflow: 'hidden' }}>
                  <motion.div 
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear', delay: 0.5 }}
                    style={{ width: '40%', height: '100%', background: 'linear-gradient(90deg, transparent, var(--violet-400), transparent)' }} 
                  />
                </div>

                <motion.div animate={{ scale: activeArchStep >= 2 ? [1, 1.1, 1] : 1 }} transition={{ duration: 1.5, repeat: Infinity }} style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--r-lg)', backgroundColor: 'rgba(52, 211, 153, 0.15)', color: 'var(--emerald-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                    <Server size={26} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Services</span>
                </motion.div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 4 — RESILIENCE & INTERACTIVE SIMULATOR
          ========================================================================= */}
      <section style={{ padding: '100px 24px', backgroundColor: 'var(--bg-base)', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <motion.div 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={transitionSmooth}
            style={{ maxWidth: '780px', marginBottom: '60px' }}
          >
            <span className="badge badge-emerald" style={{ marginBottom: '12px' }}>FAULT TOLERANCE</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              Failure should never define the experience.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Production backends encounter network splits and spikes. MarketGrid employs Resilience4j Circuit Breakers configured on the Order Service to prevent cascade crashes and gracefully fall back.
            </p>
          </motion.div>

          {/* Circuit Breaker Interactive Simulation Panel */}
          <div className="glass-panel" style={{ padding: '36px', background: 'var(--bg-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800 }}>Resilience4j Circuit Breaker Simulator</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Simulate real-time circuit state transitions between Order and Product services</p>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-danger" 
                  onClick={() => triggerCircuitSimulation('fail')}
                  style={{ padding: '10px 18px', fontSize: '13px' }}
                >
                  Simulate Network Failure (Trip Open)
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary" 
                  onClick={() => triggerCircuitSimulation('recover')}
                  style={{ padding: '10px 18px', fontSize: '13px' }}
                >
                  Restore Health (Close Circuit)
                </motion.button>
              </div>
            </div>

            {/* Metrics Display */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <motion.div 
                animate={{ scale: circuitSimState === 'OPEN' ? [1, 1.03, 1] : 1 }}
                style={{ background: 'var(--bg-elevated)', padding: '20px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}
              >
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
              </motion.div>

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
          ========================================================================= */}
      <section style={{ padding: '100px 24px', position: 'relative' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <motion.div 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={transitionSmooth}
            style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 60px' }}
          >
            <span className="badge badge-blue" style={{ marginBottom: '12px' }}>LIVE DISCOVERY</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
              One ecosystem. Endless possibilities.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
              Inspect live catalog records retrieved directly from the Product microservice datastore through the API Gateway.
            </p>
          </motion.div>

          {liveProducts.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '22px' }}>
              {liveProducts.slice(0, 4).map((p, idx) => (
                <motion.div 
                  key={p.id} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  whileHover={{ y: -4, borderColor: 'var(--border-normal)' }}
                  className="glass-panel" 
                  style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                >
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
                </motion.div>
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
          ========================================================================= */}
      <section style={{ padding: '100px 24px 120px', position: 'relative' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={transitionSmooth}
            className="glass-panel" 
            style={{ 
              padding: '64px 36px', 
              textAlign: 'center', 
              background: 'linear-gradient(135deg, rgba(15,30,53,0.92) 0%, rgba(10,22,40,0.92) 100%)',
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
                <motion.button 
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary" 
                  style={{ padding: '16px 36px', fontSize: '16px' }}
                  onClick={() => onAuth('signup')}
                >
                  Create Your Account <ArrowRight size={18} />
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-secondary" 
                  style={{ padding: '16px 32px', fontSize: '16px' }}
                  onClick={() => onAuth('login')}
                >
                  Sign In to Dashboard
                </motion.button>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

    </div>
  );
}
