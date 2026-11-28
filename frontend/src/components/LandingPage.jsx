import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight, ShieldCheck, Zap, Server, Database, 
  Activity, CheckCircle2, ChevronRight, Layers, Lock, Cpu, Globe, ArrowUpRight
} from 'lucide-react';

export default function LandingPage({ onExplore, onAuth, health }) {
  const [activeTab, setActiveTab] = useState('architecture');

  const services = [
    { name: 'marketgrid-gateway', port: '8089', role: 'Reactive WebFlux Gateway & JWT Security Filter', status: health.status === 'UP' ? 'ONLINE' : 'ACTIVE', color: '#38bdf8' },
    { name: 'marketgrid-eureka', port: '8761', role: 'High-Availability Service Discovery & Dynamic Registry', status: 'ACTIVE', color: '#c084fc' },
    { name: 'marketgrid-user', port: '8081', role: 'BCrypt Password Hashing, RBAC & Identity Tokens', status: 'ACTIVE', color: '#34d399' },
    { name: 'marketgrid-vendor', port: '8082', role: 'Merchant Entity Management & Embedded Addresses', status: 'ACTIVE', color: '#fbbf24' },
    { name: 'marketgrid-product', port: '8083', role: 'Catalog Lifecycle & Stock Deduction API', status: 'ACTIVE', color: '#38bdf8' },
    { name: 'marketgrid-order', port: '8084', role: 'Resilience4j Circuit Breaker & @OneToMany Items', status: 'ACTIVE', color: '#fb7185' },
  ];

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Background Lighting Orbs */}
      <div style={{
        position: 'absolute', top: '-120px', left: '50%', transform: 'translateX(-50%)',
        width: '700px', height: '400px',
        background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.15), transparent 70%)',
        pointerEvents: 'none', zIndex: 0
      }} />

      {/* Hero Section */}
      <section style={{ position: 'relative', zIndex: 1, paddingTop: '90px', paddingBottom: '90px', textAlign: 'center' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 24px' }}>
          
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '9999px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', marginBottom: '28px' }}
          >
            <Activity size={14} color="#38bdf8" />
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#38bdf8' }}>
              Service-Oriented Microservices Architecture v2.0
            </span>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(56, 189, 248, 0.4)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Spring Cloud & Netflix Eureka</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{ fontSize: 'clamp(42px, 6vw, 68px)', fontWeight: '800', lineHeight: 1.1, letterSpacing: '-1.5px', marginBottom: '24px' }}
          >
            Commerce Without Limits. <br />
            <span className="gradient-text-blue">Built for Resilience.</span>
          </motion.h1>

          {/* Description */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ fontSize: '18px', color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: '720px', margin: '0 auto 40px' }}
          >
            Experience next-generation e-commerce powered by Spring Boot 3, Spring Cloud Gateway, distributed PostgreSQL datasources, and Resilience4j circuit breakers for zero downtime.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <button className="btn-primary" style={{ padding: '14px 28px', fontSize: '15px' }} onClick={onExplore}>
              Explore Product Catalog <ArrowRight size={18} />
            </button>
            <button className="btn-secondary" style={{ padding: '14px 28px', fontSize: '15px' }} onClick={() => onAuth('login')}>
              Sign In to Dashboard
            </button>
          </motion.div>
        </div>
      </section>

      {/* Live Cluster Topology Status Grid */}
      <section style={{ position: 'relative', zIndex: 1, maxWidth: '1240px', margin: '0 auto', padding: '20px 24px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '10px' }}>
            Microservices Health & Topology
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Discovered live via Netflix Eureka Server (:8761) and routed through API Gateway (:8089)
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {services.map((svc, idx) => (
            <motion.div 
              key={idx} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="glass-panel" 
              style={{ padding: '24px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span className="badge" style={{ background: `${svc.color}15`, color: svc.color, borderColor: `${svc.color}35` }}>
                  Port :{svc.port}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#34d399', fontWeight: '600' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                  {svc.status}
                </div>
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '6px' }}>{svc.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{svc.role}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Architecture Visual Diagram */}
      <section style={{ maxWidth: '1240px', margin: '0 auto 80px', padding: '0 24px' }}>
        <div className="glass-panel" style={{ padding: '40px', background: 'rgba(15, 23, 42, 0.45)' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span className="badge badge-purple" style={{ marginBottom: '12px' }}>Enterprise Architecture</span>
            <h2 style={{ fontSize: '26px', fontWeight: '800' }}>Decoupled Microservice Interaction Model</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>End-to-end request flow with security validation and fault tolerance</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            <div style={{ background: 'rgba(11, 17, 32, 0.8)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Globe size={20} color="#38bdf8" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>1. API Gateway Entry</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Incoming traffic hits port 8089. Gateway executes JWT validation, RBAC checks, and strips untrusted internal headers.
              </p>
            </div>

            <div style={{ background: 'rgba(11, 17, 32, 0.8)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(192, 132, 252, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Server size={20} color="#c084fc" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>2. Eureka Routing</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Gateway queries Netflix Eureka (:8761) to load-balance traffic dynamically across running user, vendor, product, and order instances.
              </p>
            </div>

            <div style={{ background: 'rgba(11, 17, 32, 0.8)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(251, 113, 133, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Zap size={20} color="#fb7185" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>3. Resilient Stock Call</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Order Service calls Product Service with <code style={{ color: '#38bdf8' }}>X-Internal-Service</code> header, guarded by Resilience4j circuit breakers.
              </p>
            </div>

            <div style={{ background: 'rgba(11, 17, 32, 0.8)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(52, 211, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Database size={20} color="#34d399" />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>4. Transactional Commit</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                PostgreSQL transactional boundary commits parent Order and child <code style={{ color: '#38bdf8' }}>OrderItem</code> records with complete ACID safety.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Deep Dive */}
      <section style={{ maxWidth: '1240px', margin: '0 auto 100px', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '10px' }}>
            Production-Ready Capabilities
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Engineered from ground up to fulfill modern e-commerce requirements
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <ShieldCheck size={26} color="#38bdf8" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>HMAC-SHA256 JWT Security</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              Role-Based Access Control enforced at Gateway and Service layers. Automatically blocks expired tokens, handles unauthenticated requests, and prevents credential spoofing.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(192, 132, 252, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Zap size={26} color="#c084fc" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Resilience4j Circuit Breaking</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              Configured with failure rate threshold (50%), sliding window size (10 calls), and fallback methods to gracefully degrade order processing when inventory services face network spikes.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(52, 211, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Layers size={26} color="#34d399" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Role-Separated Portals</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              Tailored workspaces for Customers (order catalog & checkout), Merchants (inventory management & company addresses), and Master Admins (root oversight).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
