import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, ShieldCheck, Zap, Server, Database, 
  Activity, Globe, Lock, Layers, ShoppingBag, Terminal, CheckCircle2
} from 'lucide-react';

export default function LandingPage({ onExplore, onAuth, health }) {
  const [activeTab, setActiveTab] = useState('architecture');

  const services = [
    { name: 'marketgrid-gateway', port: '8089', role: 'Reactive WebFlux Gateway & JWT Security Filter', status: health?.status === 'UP' ? 'ONLINE' : 'ACTIVE', color: 'var(--blue-400)' },
    { name: 'marketgrid-eureka', port: '8761', role: 'High-Availability Service Discovery & Dynamic Registry', status: 'ACTIVE', color: 'var(--violet-400)' },
    { name: 'marketgrid-user', port: '8081', role: 'BCrypt Identity & Role-Based Token Generation', status: 'ACTIVE', color: 'var(--emerald-400)' },
    { name: 'marketgrid-vendor', port: '8082', role: 'Merchant Entity Management & Embedded Addresses', status: 'ACTIVE', color: 'var(--amber-400)' },
    { name: 'marketgrid-product', port: '8083', role: 'Catalog Lifecycle & Atomic Stock Deductions', status: 'ACTIVE', color: 'var(--blue-400)' },
    { name: 'marketgrid-order', port: '8084', role: 'Resilience4j Circuit Breakers & Orders Composition', status: 'ACTIVE', color: 'var(--rose-400)' },
  ];

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Background Lighting Orbs */}
      <div style={{
        position: 'absolute', top: '-180px', left: '50%', transform: 'translateX(-50%)',
        width: '840px', height: '480px',
        background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.18), transparent 70%)',
        pointerEvents: 'none', zIndex: 0
      }} />
      <div style={{
        position: 'absolute', top: '350px', right: '-120px',
        width: '500px', height: '500px',
        background: 'radial-gradient(circle at center, rgba(167, 139, 250, 0.12), transparent 70%)',
        pointerEvents: 'none', zIndex: 0
      }} />

      {/* Hero Section */}
      <section style={{ position: 'relative', zIndex: 1, paddingTop: '100px', paddingBottom: '90px', textAlign: 'center' }}>
        <div style={{ maxWidth: '980px', margin: '0 auto', padding: '0 24px' }}>
          
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '8px', 
              padding: '6px 18px', borderRadius: 'var(--r-full)', 
              background: 'rgba(56, 189, 248, 0.08)', border: '1px solid var(--border-blue)', 
              marginBottom: '32px' 
            }}
          >
            <Activity size={15} color="var(--blue-400)" />
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--blue-400)' }}>
              Futuristic Commerce Infrastructure v2.0
            </span>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--blue-400)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Spring Cloud & Netflix Eureka</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{ 
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(44px, 6.5vw, 76px)', 
              fontWeight: 800, lineHeight: 1.08, 
              letterSpacing: '-1.5px', marginBottom: '26px' 
            }}
          >
            Commerce Without Limits. <br />
            <span className="gradient-text-blue">Built for Resilience.</span>
          </motion.h1>

          {/* Description */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ fontSize: '18px', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '720px', margin: '0 auto 44px' }}
          >
            Engineered with Spring Boot 3, Spring Cloud Gateway, distributed PostgreSQL clusters, and Resilience4j circuit breakers for zero-downtime transactional commerce.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <button className="btn-primary" style={{ padding: '14px 30px', fontSize: '15px' }} onClick={onExplore}>
              Explore Product Catalog <ArrowRight size={18} />
            </button>
            <button className="btn-secondary" style={{ padding: '14px 30px', fontSize: '15px' }} onClick={() => onAuth('login')}>
              Sign In to Dashboard
            </button>
          </motion.div>
        </div>
      </section>

      {/* Live Cluster Topology Status Grid */}
      <section style={{ position: 'relative', zIndex: 1, maxWidth: '1240px', margin: '0 auto', padding: '20px 24px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '10px' }}>
            Live Microservices Cluster
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Dynamic service discovery via Netflix Eureka (:8761) and reactive routing through API Gateway (:8089)
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '22px' }}>
          {services.map((svc, idx) => (
            <motion.div 
              key={idx} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="glass-panel" 
              style={{ padding: '26px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span className="badge" style={{ background: `${svc.color}15`, color: svc.color, borderColor: `${svc.color}35` }}>
                  Port :{svc.port}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--emerald-400)', fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--emerald-400)', boxShadow: '0 0 10px var(--emerald-400)' }} />
                  {svc.status}
                </div>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>{svc.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{svc.role}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Asymmetric Architecture Workflow */}
      <section style={{ maxWidth: '1240px', margin: '0 auto 80px', padding: '0 24px' }}>
        <div className="glass-panel" style={{ padding: '44px', background: 'var(--bg-surface)' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span className="badge badge-violet" style={{ marginBottom: '12px' }}>Enterprise Topology</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800 }}>End-to-End Transaction Flow</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Decoupled service interaction with zero single points of failure</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '22px' }}>
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-xl)', padding: '24px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: 'var(--r-md)', background: 'rgba(56, 189, 248, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Globe size={22} color="var(--blue-400)" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>1. API Gateway Filtering</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Entry at port 8089. Validates JWT, extracts roles, rate limits, and strips unverified internal service headers.
              </p>
            </div>

            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-xl)', padding: '24px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: 'var(--r-md)', background: 'rgba(167, 139, 250, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Server size={22} color="var(--violet-400)" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>2. Dynamic Eureka Dispatch</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Gateway load-balances requests across live service replicas discovered dynamically via Netflix Eureka server (:8761).
              </p>
            </div>

            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-xl)', padding: '24px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: 'var(--r-md)', background: 'rgba(251, 113, 133, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Zap size={22} color="var(--rose-400)" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>3. Resilient Inter-Service Call</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Order service calls Product service with internal signature guarded by Resilience4j circuit breakers and fallbacks.
              </p>
            </div>

            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-xl)', padding: '24px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: 'var(--r-md)', background: 'rgba(52, 211, 153, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Database size={22} color="var(--emerald-400)" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>4. ACID State Persistence</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Independent PostgreSQL datasources commit records transactionally with full foreign-key consistency and audit logging.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Production-Ready Capabilities Grid (Asymmetric) */}
      <section style={{ maxWidth: '1240px', margin: '0 auto 100px', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '10px' }}>
            Production Capabilities
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Engineered from ground up to fulfill enterprise microservice standards
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--r-md)', background: 'rgba(56, 189, 248, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <ShieldCheck size={26} color="var(--blue-400)" />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>HMAC-SHA256 JWT Security</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Role-Based Access Control enforced at Gateway and Service layers. Automatically blocks expired tokens, handles unauthenticated requests, and prevents identity spoofing.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--r-md)', background: 'rgba(167, 139, 250, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Zap size={26} color="var(--violet-400)" />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>Resilience4j Circuit Breaking</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Configured with failure rate threshold (50%), sliding window size (10 calls), and fallback methods to gracefully degrade order processing under load spikes.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--r-md)', background: 'rgba(52, 211, 153, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Layers size={26} color="var(--emerald-400)" />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>Role-Separated Portals</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Dedicated consoles for Customers (instant checkout & orders), Merchants (inventory management & addresses), and Master Admins (root oversight).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
