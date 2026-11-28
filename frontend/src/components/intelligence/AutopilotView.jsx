import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Shield, ShieldCheck, AlertTriangle, Zap, CheckCircle2, 
  RotateCcw, Sliders, Play, Lock, Eye, Check, Clock, ArrowRight, RefreshCw, Layers
} from 'lucide-react';
import { api } from '../../api';

export default function AutopilotView({ notify }) {
  const [autopilotData, setAutopilotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changingMode, setChangingMode] = useState(false);
  const [executingAction, setExecutingAction] = useState(null);

  const fetchStatus = async () => {
    try {
      const res = await api.getAutopilotStatus();
      if (res.success && res.data) {
        setAutopilotData(res.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleModeChange = async (newMode) => {
    setChangingMode(true);
    try {
      const res = await api.setAutopilotMode(newMode);
      if (res.success) {
        notify(`Autopilot operating mode switched to ${newMode}`, 'success');
        fetchStatus();
      }
    } catch {
      notify('Failed to update autopilot mode', 'error');
    } finally {
      setChangingMode(false);
    }
  };

  const handleMitigate = async (actionType, target, title) => {
    setExecutingAction(actionType);
    try {
      const res = await api.executeMitigation({
        actionType,
        target,
        reason: `Manual operator mitigation: ${title}`
      });
      if (res.success) {
        notify(`Mitigation applied: ${res.message}`, 'success');
        fetchStatus();
      }
    } catch {
      notify('Failed to execute mitigation protocol', 'error');
    } finally {
      setExecutingAction(null);
    }
  };

  const mode = autopilotData?.mode || 'RECOMMEND';
  const resilienceScore = autopilotData?.resilienceScore || 98.6;
  const cbState = autopilotData?.circuitBreakerState || 'CLOSED';
  const incidents = autopilotData?.incidents || [];
  const recommendations = autopilotData?.recommendations || [];
  const auditLogs = autopilotData?.recentAuditLogs || [];
  const fallbackActive = autopilotData?.fallbackCacheActive || false;
  const sheddingActive = autopilotData?.trafficSheddingActive || false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Header & Operating Mode Switcher */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16, 28, 48, 0.8) 0%, rgba(9, 14, 26, 0.95) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        borderRadius: 'var(--r-xl)',
        padding: '24px 28px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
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
                <Activity size={13} /> INTELLIGENT RECOVERY & MITIGATION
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
              MarketGrid Resilience Autopilot
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '640px' }}>
              Autonomous monitoring and recovery engine. Correlates circuit breaker degradation, performs root-cause analysis, and applies self-healing mitigations.
            </p>
          </div>

          {/* 3-Mode Segmented Control */}
          <div style={{
            display: 'flex',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            padding: '4px',
            borderRadius: 'var(--r-lg)',
            border: '1px solid var(--border-normal)',
            gap: '4px'
          }}>
            {[
              { id: 'OBSERVE', label: 'OBSERVE', desc: 'Passive Telemetry' },
              { id: 'RECOMMEND', label: 'RECOMMEND', desc: 'Guided Approval' },
              { id: 'APPROVED_AUTOMATION', label: 'APPROVED AUTO', desc: 'Self-Healing' }
            ].map(m => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleModeChange(m.id)}
                  disabled={changingMode}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--r-md)',
                    border: 'none',
                    backgroundColor: active ? 'var(--blue-500)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease'
                  }}
                >
                  <div>{m.label}</div>
                  <div style={{ fontSize: '9px', fontWeight: 500, opacity: active ? 0.9 : 0.6, marginTop: '2px' }}>
                    {m.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Telemetry Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginTop: '24px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Autopilot Health Index</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#34d399', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
              {resilienceScore}%
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Operating Mode</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--blue-400)', marginTop: '4px' }}>
              {mode}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Catalog Cache Fallback</div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: fallbackActive ? '#34d399' : 'var(--text-tertiary)', marginTop: '4px' }}>
              {fallbackActive ? 'ENGAGED (RESILIENT)' : 'STANDBY (INACTIVE)'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Ingress Traffic Shedding</div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: sheddingActive ? '#f59e0b' : 'var(--text-tertiary)', marginTop: '4px' }}>
              {sheddingActive ? 'ACTIVE (SHEDDING NON-CRITICAL)' : 'STANDBY (INACTIVE)'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Quick Mitigation Controls */}
      <div style={{
        backgroundColor: 'var(--bg-base)',
        border: '1px solid var(--border-normal)',
        borderRadius: 'var(--r-xl)',
        padding: '20px 24px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px'
      }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Proactive Resilience Overrides
          </h3>
          <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
            Direct mitigation triggers for immediate cluster stabilization.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            className="btn-secondary"
            onClick={() => handleMitigate(fallbackActive ? 'DISABLE_FALLBACK_CACHE' : 'ENABLE_FALLBACK_CACHE', 'marketgrid-product', 'Toggle Product Cache Fallback')}
            disabled={executingAction !== null}
            style={{ fontSize: '12px', padding: '8px 14px' }}
          >
            <Zap size={14} color="var(--blue-400)" />
            <span>{fallbackActive ? 'Disable Fallback Cache' : 'Engage Fallback Cache'}</span>
          </button>

          <button
            className="btn-secondary"
            onClick={() => handleMitigate('RESET_CIRCUIT_BREAKER', 'productService', 'Reset Circuit Breaker')}
            disabled={executingAction !== null}
            style={{ fontSize: '12px', padding: '8px 14px' }}
          >
            <RotateCcw size={14} color="#34d399" />
            <span>Reset Circuit Breaker</span>
          </button>

          <button
            className="btn-secondary"
            onClick={() => handleMitigate(sheddingActive ? 'DISABLE_TRAFFIC_SHEDDING' : 'SHED_NON_CRITICAL_TRAFFIC', 'gateway', 'Toggle Traffic Shedding')}
            disabled={executingAction !== null}
            style={{ fontSize: '12px', padding: '8px 14px' }}
          >
            <Sliders size={14} color="#f59e0b" />
            <span>{sheddingActive ? 'Restore Capacity' : 'Shed Ingress Traffic'}</span>
          </button>
        </div>
      </div>

      {/* 3. Active Incident Radar & Recommendations */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px'
      }}>
        {/* Incidents & Root Cause Analysis */}
        <div style={{
          backgroundColor: 'var(--bg-base)',
          border: '1px solid var(--border-normal)',
          borderRadius: 'var(--r-xl)',
          padding: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertTriangle size={18} color={incidents.length > 0 ? '#f43f5e' : '#34d399'} />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Incident Diagnostics & Root Cause Analysis
            </h3>
          </div>

          {incidents.length === 0 ? (
            <div style={{
              padding: '36px 20px',
              textAlign: 'center',
              backgroundColor: 'var(--bg-void)',
              borderRadius: 'var(--r-lg)',
              border: '1px solid var(--border-faint)'
            }}>
              <CheckCircle2 size={36} color="#34d399" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Zero Active Incidents
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                All microservice SLAs and circuit breaker error thresholds are within nominal parameters.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {incidents.map((inc) => (
                <div 
                  key={inc.incidentId}
                  style={{
                    backgroundColor: 'rgba(244, 63, 94, 0.08)',
                    border: '1px solid rgba(244, 63, 94, 0.3)',
                    borderRadius: 'var(--r-lg)',
                    padding: '16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontWeight: 800, fontSize: '14px', color: '#fda4af' }}>
                      {inc.title}
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', backgroundColor: '#e11d48', color: '#fff' }}>
                      {inc.severity}
                    </span>
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                    <strong>Root Cause:</strong> {inc.rootCauseAnalysis}
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '6px' }}>
                    Target: <strong>{inc.targetService}</strong> • Detected: {new Date(inc.detectedAt).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Mitigations */}
        <div style={{
          backgroundColor: 'var(--bg-base)',
          border: '1px solid var(--border-normal)',
          borderRadius: 'var(--r-xl)',
          padding: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <ShieldCheck size={18} color="var(--blue-400)" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              AI Mitigation Recommendations
            </h3>
          </div>

          {recommendations.length === 0 ? (
            <div style={{
              padding: '36px 20px',
              textAlign: 'center',
              backgroundColor: 'var(--bg-void)',
              borderRadius: 'var(--r-lg)',
              border: '1px solid var(--border-faint)'
            }}>
              <Shield size={36} color="var(--blue-400)" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                No Mitigations Required
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Resilience Autopilot is continuously evaluating error rates and inter-service telemetry.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {recommendations.map((rec) => (
                <div
                  key={rec.actionId}
                  style={{
                    backgroundColor: 'var(--bg-void)',
                    border: '1px solid var(--border-normal)',
                    borderRadius: 'var(--r-lg)',
                    padding: '16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
                      {rec.title}
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: 'var(--blue-400)' }}>
                      {rec.priority} PRIORITY
                    </span>
                  </div>

                  <p style={{ margin: '8px 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {rec.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                      Risk Level: <strong style={{ color: '#34d399' }}>{rec.riskLevel}</strong>
                    </span>

                    <button
                      className="btn-primary"
                      onClick={() => handleMitigate(rec.actionType, rec.target, rec.title)}
                      disabled={executingAction !== null}
                      style={{ fontSize: '11px', padding: '6px 12px' }}
                    >
                      <Play size={12} />
                      <span>{executingAction === rec.actionType ? 'Applying...' : 'Execute Mitigation'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Autopilot Execution Audit History */}
      <div style={{
        backgroundColor: 'var(--bg-base)',
        border: '1px solid var(--border-normal)',
        borderRadius: 'var(--r-xl)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Autopilot Action Execution Audit Log
          </h3>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            Committed to Trust Ledger
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', fontSize: '13px' }}>
            <thead>
              <tr>
                <th>Action ID</th>
                <th>Action Protocol</th>
                <th>Target</th>
                <th>Mode</th>
                <th>Executed By</th>
                <th>Timestamp</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.actionId}>
                  <td style={{ fontWeight: 700, color: 'var(--blue-400)' }}>{log.actionId}</td>
                  <td><strong>{log.actionType}</strong></td>
                  <td>{log.target}</td>
                  <td>{log.modeAtExecution}</td>
                  <td>{log.executedBy}</td>
                  <td>{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td>
                    <span style={{ color: '#34d399', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={14} /> {log.status}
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
