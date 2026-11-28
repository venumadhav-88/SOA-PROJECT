import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Network, Cpu, Activity, RefreshCw, Server, Database, ShieldCheck, 
  AlertTriangle, Layers, ArrowUpRight, Zap, Play, Terminal, Eye, CheckCircle2,
  Lock, X, Clock, HardDrive, Wifi, Radio
} from 'lucide-react';
import { api } from '../../api';

export default function DigitalTwinView({ notify }) {
  const [topology, setTopology] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(10); // seconds, 0 = off

  const fetchTopology = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      const res = await api.getDigitalTwinTopology();
      if (res.success && res.data) {
        setTopology(res.data);
        if (showToast && notify) notify('Digital Twin topology refreshed with live microservice telemetry');
      }
    } catch (err) {
      if (notify) notify('Failed to fetch Digital Twin telemetry', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTopology();
  }, []);

  useEffect(() => {
    if (autoRefreshInterval <= 0) return;
    const timer = setInterval(() => {
      fetchTopology(false);
    }, autoRefreshInterval * 1000);
    return () => clearInterval(timer);
  }, [autoRefreshInterval]);

  const nodes = topology?.nodes || [];
  const edges = topology?.edges || [];
  const jvm = topology?.jvmStats || {};
  const circuit = topology?.circuitBreaker || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header Banner & Live Controls */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(14, 27, 49, 0.8) 0%, rgba(9, 14, 26, 0.95) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        borderRadius: 'var(--r-xl)',
        padding: '24px 28px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle background glow */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '240px',
          height: '240px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: 'var(--r-full)',
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: 'var(--blue-400)',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.6px',
                textTransform: 'uppercase'
              }}>
                <Radio size={13} className="spin-slow" /> LIVE TOPOLOGY
              </span>
              <span style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>
                Cluster: <strong style={{ color: 'var(--text-secondary)' }}>marketgrid-mesh-primary</strong>
              </span>
            </div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.5px',
              color: 'var(--text-primary)',
              margin: '0 0 6px 0'
            }}>
              MarketGrid Digital Twin
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '640px' }}>
              Real-time interactive digital topology of microservices, Eureka registration, database clusters, live ping latencies and Resilience4j circuit breakers.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(0, 0, 0, 0.3)',
              padding: '6px 12px',
              borderRadius: 'var(--r-md)',
              border: '1px solid var(--border-faint)',
              fontSize: '12px',
              color: 'var(--text-secondary)'
            }}>
              <span>Auto-refresh:</span>
              <select 
                value={autoRefreshInterval}
                onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--blue-400)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value={0} style={{ background: '#0a0f1d' }}>Off</option>
                <option value={5} style={{ background: '#0a0f1d' }}>5s</option>
                <option value={10} style={{ background: '#0a0f1d' }}>10s</option>
                <option value={30} style={{ background: '#0a0f1d' }}>30s</option>
              </select>
            </div>

            <button 
              className="btn-primary"
              onClick={() => fetchTopology(true)}
              disabled={refreshing}
              style={{ padding: '9px 18px', fontSize: '13px' }}
            >
              <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
              <span>{refreshing ? 'Probing Cluster...' : 'Sync Telemetry'}</span>
            </button>
          </div>
        </div>

        {/* Telemetry quick metrics bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginTop: '24px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Cluster Health</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-display)' }}>
                {topology?.clusterHealthScore || 98.4}%
              </span>
              <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700, backgroundColor: 'rgba(52, 211, 153, 0.15)', color: '#34d399' }}>
                OPTIMAL
              </span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Active Nodes</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
              {nodes.length} / {nodes.length}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Resilience4j Circuit</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span style={{
                fontSize: '14px',
                fontWeight: 700,
                color: circuit.state === 'CLOSED' ? '#34d399' : '#f59e0b',
                background: circuit.state === 'CLOSED' ? 'rgba(52, 211, 153, 0.12)' : 'rgba(245, 158, 11, 0.15)',
                padding: '4px 10px',
                borderRadius: 'var(--r-sm)',
                border: `1px solid ${circuit.state === 'CLOSED' ? 'rgba(52, 211, 153, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
              }}>
                {circuit.state || 'CLOSED'}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>productService</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Active Edge Routes</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--blue-400)', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
              {edges.length} Active
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>JVM Memory Free</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
              {jvm.freeMemoryMB || 240} MB / {jvm.totalMemoryMB || 512} MB
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Topology Canvas Container */}
      <div style={{
        backgroundColor: 'var(--bg-base)',
        border: '1px solid var(--border-normal)',
        borderRadius: 'var(--r-xl)',
        padding: '24px',
        position: 'relative',
        minHeight: '520px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)'
      }}>
        {/* Subtle grid backdrop */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: 'radial-gradient(rgba(56, 189, 248, 0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          opacity: 0.6,
          pointerEvents: 'none'
        }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={18} color="var(--blue-400)" />
            <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Interactive Service Mesh Graph
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
              (Click any node to inspect live microservice metrics)
            </span>
          </div>

          <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#34d399' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Nominal (UP)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Degraded / Testing</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--blue-400)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Gateway / Mesh</span>
            </div>
          </div>
        </div>

        {/* SVG / HTML Visual Graph */}
        <div style={{ position: 'relative', width: '100%', height: '460px', overflow: 'hidden' }}>
          
          {/* SVG Connection Lines */}
          <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
            <defs>
              <linearGradient id="edgeGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(56, 189, 248, 0.6)" />
                <stop offset="100%" stopColor="rgba(168, 85, 247, 0.6)" />
              </linearGradient>
            </defs>

            {/* Connecting lines between node coordinates */}
            {/* Gateway (100, 200) to Eureka (350, 80) */}
            <path d="M 190 225 C 270 225, 270 105, 350 105" fill="none" stroke="url(#edgeGlow)" strokeWidth="2" strokeDasharray="6 4" />
            
            {/* Gateway (100, 200) to User (350, 200) */}
            <path d="M 190 225 L 350 225" fill="none" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="2" />

            {/* Gateway (100, 200) to Vendor (350, 320) */}
            <path d="M 190 225 C 270 225, 270 345, 350 345" fill="none" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="2" />

            {/* User (350, 200) to Postgres (850, 210) */}
            <path d="M 450 225 C 650 225, 650 235, 850 235" fill="none" stroke="rgba(52, 211, 153, 0.3)" strokeWidth="1.5" />

            {/* Vendor (350, 320) to Product (600, 140) */}
            <path d="M 450 345 C 520 345, 520 165, 600 165" fill="none" stroke="rgba(168, 85, 247, 0.3)" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Gateway (100, 200) to Product (600, 140) */}
            <path d="M 190 225 C 380 140, 450 165, 600 165" fill="none" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="2" />

            {/* Gateway (100, 200) to Order (600, 280) */}
            <path d="M 190 225 C 380 300, 480 305, 600 305" fill="none" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="2" />

            {/* Order (600, 280) to Product (600, 140) -- Resilient Circuit Breaker edge */}
            <path d="M 650 280 L 650 190" fill="none" stroke={circuit.state === 'CLOSED' ? '#34d399' : '#f59e0b'} strokeWidth="2.5" strokeDasharray="5 3" />

            {/* Order (600, 280) to Postgres (850, 210) */}
            <path d="M 700 305 C 770 305, 770 235, 850 235" fill="none" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="2" />

            {/* Product (600, 140) to Postgres (850, 210) */}
            <path d="M 700 165 C 770 165, 770 235, 850 235" fill="none" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="2" />
          </svg>

          {/* Render Nodes as Interactive Futuristic Cards */}
          {nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isGateway = node.type === 'GATEWAY';
            const isDb = node.type === 'DATABASE';
            const isDiscovery = node.type === 'DISCOVERY';

            return (
              <motion.div
                key={node.id}
                onClick={() => setSelectedNode(node)}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  position: 'absolute',
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  width: '180px',
                  backgroundColor: isSelected ? 'rgba(15, 30, 56, 0.95)' : 'var(--bg-elevated)',
                  border: `1.5px solid ${isSelected ? 'var(--blue-400)' : isGateway ? 'rgba(56, 189, 248, 0.4)' : isDb ? 'rgba(52, 211, 153, 0.4)' : 'var(--border-normal)'}`,
                  borderRadius: 'var(--r-lg)',
                  padding: '12px 14px',
                  cursor: 'pointer',
                  zIndex: 20,
                  boxShadow: isSelected 
                    ? '0 0 20px rgba(56, 189, 248, 0.35)' 
                    : '0 4px 16px rgba(0, 0, 0, 0.3)',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {isGateway && <Wifi size={14} color="var(--blue-400)" />}
                    {isDb && <Database size={14} color="#34d399" />}
                    {isDiscovery && <Radio size={14} color="#a855f7" />}
                    {!isGateway && !isDb && !isDiscovery && <Server size={14} color="var(--blue-300)" />}
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.4px' }}>
                      :{node.port}
                    </span>
                  </div>

                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: node.status === 'UP' ? '#34d399' : '#f59e0b',
                    boxShadow: node.status === 'UP' ? '0 0 8px #34d399' : '0 0 8px #f59e0b'
                  }} />
                </div>

                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {node.label}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--text-secondary)' }}>
                  <span>{node.type}</span>
                  <span style={{ fontWeight: 600, color: 'var(--blue-400)' }}>
                    {node.latencyMs}ms
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 3. Node Detail Slide-out / Modal Drawer */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            style={{
              backgroundColor: 'var(--bg-base)',
              border: '1px solid var(--blue-400)',
              borderRadius: 'var(--r-xl)',
              padding: '24px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: 'var(--r-md)',
                  backgroundColor: 'rgba(56, 189, 248, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--blue-400)'
                }}>
                  <Server size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {selectedNode.label} ({selectedNode.id})
                  </h3>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                    Type: <strong style={{ color: 'var(--text-secondary)' }}>{selectedNode.type}</strong> • Port: <strong>{selectedNode.port}</strong> • Live Latency: <strong style={{ color: 'var(--blue-400)' }}>{selectedNode.latencyMs} ms</strong>
                  </div>
                </div>
              </div>

              <button 
                className="btn-ghost" 
                onClick={() => setSelectedNode(null)}
                style={{ padding: '6px' }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {selectedNode.description}
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '12px',
              backgroundColor: 'var(--bg-void)',
              borderRadius: 'var(--r-md)',
              padding: '14px',
              border: '1px solid var(--border-faint)'
            }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Operational Health</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <CheckCircle2 size={14} color="#34d399" />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#34d399' }}>{selectedNode.status}</span>
                </div>
              </div>

              {Object.entries(selectedNode.metadata || {}).map(([key, val]) => (
                <div key={key}>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>{key}</span>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>
                    {Array.isArray(val) ? val.join(', ') : String(val)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
