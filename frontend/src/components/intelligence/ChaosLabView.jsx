import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, Terminal, AlertTriangle, Play, Square, RefreshCw, 
  CheckCircle2, Clock, Activity, Zap, Cpu, Flame, Check, Shield, FileText, ArrowRight
} from 'lucide-react';
import { api } from '../../api';

export default function ChaosLabView({ notify }) {
  const [activeExp, setActiveExp] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [aborting, setAborting] = useState(false);
  const [selectedHistorical, setSelectedHistorical] = useState(null);

  // Experiment Configuration Form
  const [form, setForm] = useState({
    name: 'Product Service Latency Surge',
    targetService: 'marketgrid-product',
    experimentType: 'LATENCY_INJECTION',
    intensityPercent: 65,
    latencyMs: 3200,
    durationSeconds: 20
  });

  const loadChaosData = async () => {
    try {
      const [activeRes, histRes] = await Promise.all([
        api.getActiveChaosExperiment(),
        api.getChaosHistory()
      ]);
      if (activeRes.success && activeRes.data) {
        setActiveExp(activeRes.data.isRunning ? activeRes.data : null);
      }
      if (histRes.success && Array.isArray(histRes.data)) {
        setHistory(histRes.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChaosData();
    const interval = setInterval(loadChaosData, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleLaunch = async (e) => {
    e.preventDefault();
    setLaunching(true);
    try {
      const res = await api.startChaosExperiment(form);
      if (res.success) {
        notify('Chaos experiment safely launched with automated 60s ceiling', 'success');
        loadChaosData();
      } else {
        notify(res.message || 'Failed to start chaos experiment', 'error');
      }
    } catch {
      notify('Chaos Lab execution error', 'error');
    } finally {
      setLaunching(false);
    }
  };

  const handleAbort = async () => {
    setAborting(true);
    try {
      const res = await api.abortChaosExperiment();
      if (res.success) {
        notify('EMERGENCY STOP executed. Chaos experiment aborted immediately.', 'success');
        loadChaosData();
      }
    } catch {
      notify('Failed to abort experiment', 'error');
    } finally {
      setAborting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(29, 14, 27, 0.8) 0%, rgba(9, 14, 26, 0.95) 100%)',
        border: '1px solid rgba(244, 63, 94, 0.3)',
        borderRadius: 'var(--r-xl)',
        padding: '24px 28px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: 'var(--r-full)',
                backgroundColor: 'rgba(244, 63, 94, 0.15)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#fb7185',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.6px',
                textTransform: 'uppercase'
              }}>
                <Flame size={13} /> CONTROLLED RESILIENCE VERIFICATION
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
              MarketGrid Chaos Lab
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '640px' }}>
              Fault-injection and chaos-testing environment to verify circuit breaker trip boundaries, graceful degradation, and automatic traffic shedding.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              padding: '6px 12px',
              borderRadius: 'var(--r-md)',
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid var(--border-faint)',
              fontSize: '12px',
              color: 'var(--text-secondary)'
            }}>
              Safety Timeout: <strong>Max 60s Auto-Expiry</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Active Running Experiment Card (if running) */}
      <AnimatePresence>
        {activeExp && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            style={{
              backgroundColor: 'rgba(30, 10, 15, 0.9)',
              border: '2px solid #f43f5e',
              borderRadius: 'var(--r-xl)',
              padding: '24px',
              boxShadow: '0 0 30px rgba(244, 63, 94, 0.3)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f43f5e', boxShadow: '0 0 10px #f43f5e' }} className="pulse" />
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#fda4af' }}>
                    EXPERIMENT RUNNING: {activeExp.experiment?.name}
                  </h3>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Target: <strong style={{ color: 'var(--text-primary)' }}>{activeExp.experiment?.targetService}</strong> • Type: <strong>{activeExp.experiment?.experimentType}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Auto-Expiry In</div>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#f43f5e', fontFamily: 'var(--font-display)' }}>
                    {activeExp.remainingSeconds}s
                  </div>
                </div>

                <button 
                  onClick={handleAbort}
                  disabled={aborting}
                  style={{
                    backgroundColor: '#e11d48',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: 'var(--r-md)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Square size={16} fill="white" />
                  <span>{aborting ? 'Stopping...' : 'EMERGENCY ABORT'}</span>
                </button>
              </div>
            </div>

            {/* Live Metrics Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px',
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid rgba(244, 63, 94, 0.2)'
            }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Requests Injected</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {activeExp.liveInjected}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Successful Passes</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#34d399' }}>
                  {activeExp.liveSuccessful}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Simulated Drops</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#f43f5e' }}>
                  {activeExp.liveFailed}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Circuit Breaker</div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: activeExp.circuitBreakerTripped ? '#f59e0b' : '#34d399', marginTop: '4px' }}>
                  {activeExp.circuitBreakerTripped ? 'TRIPPED (SHEDDING LOAD)' : 'CLOSED (NORMAL)'}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Experiment Configuration Wizard & Launcher */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px'
      }}>
        {/* Launcher Form */}
        <div style={{
          backgroundColor: 'var(--bg-base)',
          border: '1px solid var(--border-normal)',
          borderRadius: 'var(--r-xl)',
          padding: '24px',
          boxShadow: 'var(--shadow-md)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Terminal size={18} color="var(--blue-400)" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Configure Chaos Experiment
            </h3>
          </div>

          <form onSubmit={handleLaunch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Experiment Name
              </label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Target Microservice
                </label>
                <select
                  className="input-field"
                  value={form.targetService}
                  onChange={(e) => setForm({ ...form, targetService: e.target.value })}
                >
                  <option value="marketgrid-product">marketgrid-product (:8083)</option>
                  <option value="marketgrid-order">marketgrid-order (:8084)</option>
                  <option value="marketgrid-vendor">marketgrid-vendor (:8082)</option>
                  <option value="marketgrid-user">marketgrid-user (:8081)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Failure Type
                </label>
                <select
                  className="input-field"
                  value={form.experimentType}
                  onChange={(e) => setForm({ ...form, experimentType: e.target.value })}
                >
                  <option value="LATENCY_INJECTION">Latency Injection</option>
                  <option value="SERVICE_DOWN_SIMULATION">Service Down (503)</option>
                  <option value="TRAFFIC_SPIKE">Traffic Spike Load</option>
                  <option value="CIRCUIT_TRIP_TEST">Circuit Trip Test</option>
                </select>
              </div>
            </div>

            {/* Sliders */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Latency Injection:</span>
                <strong style={{ color: 'var(--blue-400)' }}>{form.latencyMs} ms</strong>
              </div>
              <input 
                type="range"
                min="500"
                max="8000"
                step="100"
                value={form.latencyMs}
                onChange={(e) => setForm({ ...form, latencyMs: Number(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--blue-400)' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Failure Intensity:</span>
                <strong style={{ color: '#fb7185' }}>{form.intensityPercent}%</strong>
              </div>
              <input 
                type="range"
                min="10"
                max="100"
                step="5"
                value={form.intensityPercent}
                onChange={(e) => setForm({ ...form, intensityPercent: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#fb7185' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Duration (Safety Cap 60s):</span>
                <strong style={{ color: 'var(--text-primary)' }}>{form.durationSeconds} seconds</strong>
              </div>
              <input 
                type="range"
                min="10"
                max="60"
                step="5"
                value={form.durationSeconds}
                onChange={(e) => setForm({ ...form, durationSeconds: Number(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--blue-400)' }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={launching || !!activeExp}
              style={{
                marginTop: '8px',
                padding: '12px',
                backgroundColor: activeExp ? 'var(--border-normal)' : '#e11d48',
                borderColor: activeExp ? 'transparent' : '#f43f5e',
                color: '#fff',
                fontWeight: 700
              }}
            >
              <Play size={16} />
              <span>{launching ? 'Deploying Chaos...' : activeExp ? 'Experiment In Progress' : 'Launch Chaos Experiment'}</span>
            </button>
          </form>
        </div>

        {/* Blast Radius & Safety Preview */}
        <div style={{
          backgroundColor: 'var(--bg-base)',
          border: '1px solid var(--border-normal)',
          borderRadius: 'var(--r-xl)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Shield size={18} color="#34d399" />
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Safety Boundaries & Blast Radius
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ padding: '12px', borderRadius: 'var(--r-md)', backgroundColor: 'var(--bg-void)', border: '1px solid var(--border-faint)' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Target Isolation Boundary
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                  Impact is isolated to <strong>{form.targetService}</strong>. Gateway protects ingress using JWT validation, and Resilience4j protects Order Service thread pools.
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: 'var(--r-md)', backgroundColor: 'var(--bg-void)', border: '1px solid var(--border-faint)' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Automatic Safe Expiry
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                  Safety timer guarantees unconditional restoration after {form.durationSeconds} seconds even if administrator disconnects.
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: 'var(--r-md)', backgroundColor: 'var(--bg-void)', border: '1px solid var(--border-faint)' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Trust Ledger Cryptographic Audit
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                  Every experiment initiation, metrics snapshot, and abort is committed to the SHA-256 Trust Ledger.
                </div>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: '20px',
            padding: '12px 16px',
            borderRadius: 'var(--r-md)',
            backgroundColor: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Calculated Blast Radius:</span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--blue-400)' }}>
              LOW — Non-Destructive In-Memory
            </span>
          </div>
        </div>
      </div>

      {/* 4. Historical Experiments Table */}
      <div style={{
        backgroundColor: 'var(--bg-base)',
        border: '1px solid var(--border-normal)',
        borderRadius: 'var(--r-xl)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} color="var(--blue-400)" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Chaos Experiment History & Telemetry Reports
            </h3>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            {history.length} Experiments Recorded
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', fontSize: '13px' }}>
            <thead>
              <tr>
                <th>Experiment ID</th>
                <th>Target Service</th>
                <th>Type</th>
                <th>Duration</th>
                <th>Requests (Inj / Pass / Fail)</th>
                <th>Resilience Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((exp) => (
                <tr key={exp.id} onClick={() => setSelectedHistorical(exp)} style={{ cursor: 'pointer' }}>
                  <td style={{ fontWeight: 700, color: 'var(--blue-400)' }}>
                    {exp.experimentId}
                  </td>
                  <td>
                    <strong>{exp.targetService}</strong>
                  </td>
                  <td>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {exp.experimentType}
                    </span>
                  </td>
                  <td>{exp.durationSeconds}s</td>
                  <td>
                    {exp.requestsInjected} total • <span style={{ color: '#34d399' }}>{exp.requestsSuccessful} pass</span> • <span style={{ color: '#f43f5e' }}>{exp.requestsFailed} fail</span>
                  </td>
                  <td>
                    <span style={{
                      fontWeight: 800,
                      color: exp.resilienceScore >= 90 ? '#34d399' : '#f59e0b'
                    }}>
                      {exp.resilienceScore}%
                    </span>
                  </td>
                  <td>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: 'var(--r-full)',
                      fontSize: '11px',
                      fontWeight: 700,
                      backgroundColor: exp.status === 'COMPLETED' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                      color: exp.status === 'COMPLETED' ? '#34d399' : '#f43f5e'
                    }}>
                      {exp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
