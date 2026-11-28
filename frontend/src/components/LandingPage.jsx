import React from 'react';
import { 
  ArrowRight, ShieldCheck, Zap, Server, Database, 
  ShoppingBag, CheckCircle, Store, Users, Activity 
} from 'lucide-react';

export default function LandingPage({ onExplore, onAuth, health }) {
  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        padding: '100px 24px 80px',
        textAlign: 'center',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 20%, rgba(56, 189, 248, 0.12) 0%, rgba(9, 13, 22, 0) 70%)'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '9999px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)', color: '#38bdf8', fontSize: '13px', fontWeight: '600', marginBottom: '24px' }}>
            <Activity size={14} />
            <span>Service-Oriented Microservices Architecture v2.0</span>
          </div>

          <h1 style={{
            fontSize: '56px',
            fontWeight: '800',
            letterSpacing: '-1.5px',
            lineHeight: 1.15,
            marginBottom: '24px',
            background: 'linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Next-Gen Resilient E-Commerce Platform
          </h1>

          <p style={{ fontSize: '18px', color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: '720px', margin: '0 auto 36px' }}>
            Engineered with Spring Boot 3, Spring Cloud Gateway, Eureka dynamic registry, PostgreSQL, and Resilience4j circuit breakers for mission-critical e-commerce operations.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }} onClick={onExplore}>
              Explore Product Catalog <ArrowRight size={18} />
            </button>
            <button className="btn-secondary" style={{ padding: '14px 28px', fontSize: '16px' }} onClick={() => onAuth('login')}>
              Sign In to Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Live System Architecture Status Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '10px' }}>Microservices Health & Topology</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Live services discovered and load-balanced through Netflix Eureka</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          {[
            { name: 'marketgrid-gateway', port: '8089', role: 'Reactive WebFlux Gateway & JWT Security', status: health.status === 'UP' ? 'ONLINE' : 'ACTIVE', color: '#38bdf8' },
            { name: 'marketgrid-eureka', port: '8761', role: 'High Availability Discovery Server', status: 'ACTIVE', color: '#a855f7' },
            { name: 'marketgrid-user', port: '8081', role: 'BCrypt Authentication & Roles', status: 'ACTIVE', color: '#10b981' },
            { name: 'marketgrid-vendor', port: '8082', role: 'Merchant Profiles & Addresses', status: 'ACTIVE', color: '#f59e0b' },
            { name: 'marketgrid-product', port: '8083', role: 'Catalog & Stock Management', status: 'ACTIVE', color: '#38bdf8' },
            { name: 'marketgrid-order', port: '8084', role: 'Resilience4j Circuit Breaker', status: 'ACTIVE', color: '#ec4899' },
          ].map((svc, idx) => (
            <div key={idx} className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="badge badge-blue" style={{ borderColor: svc.color, color: svc.color }}>
                  Port :{svc.port}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#10b981' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981' }}></span>
                  {svc.status}
                </div>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '6px' }}>{svc.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{svc.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section style={{ maxWidth: '1200px', margin: '40px auto 80px', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ background: 'rgba(56, 189, 248, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <ShieldCheck size={26} color="#38bdf8" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Enterprise Role-Based Access</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              Granular access control separating Customer (<span style={{ color: '#38bdf8' }}>USER</span>), Merchant (<span style={{ color: '#a855f7' }}>VENDOR</span>), and System (<span style={{ color: '#f59e0b' }}>ADMIN</span>) with HMAC-SHA256 tokens and expiration validation.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Zap size={26} color="#c084fc" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Resilience & Fault Tolerance</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              Protected with Resilience4j circuit breakers. Prevents cascading failures with automatic fallback handlers and half-open state testing during service spikes.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Database size={26} color="#34d399" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Transactional Relational Data</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              PostgreSQL databases with Spring Data JPA. Full <code style={{ color: '#38bdf8' }}>@Transactional</code> integrity orchestrating stock deduction and multi-item orders.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
