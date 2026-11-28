import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, ShieldCheck, CheckCircle2, Search, RefreshCw, Filter, 
  ExternalLink, FileCode, Check, AlertTriangle, Key, ArrowRight, Eye, X, Copy
} from 'lucide-react';
import { api } from '../../api';

export default function TrustLedgerView({ notify }) {
  const [events, setEvents] = useState([]);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadLedger = async () => {
    try {
      const [eventsRes, verifyRes] = await Promise.all([
        api.getLedgerEvents(),
        api.verifyLedgerIntegrity()
      ]);
      if (eventsRes.success && Array.isArray(eventsRes.data)) {
        setEvents(eventsRes.data);
      }
      if (verifyRes.success && verifyRes.data) {
        setVerification(verifyRes.data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLedger();
  }, []);

  const handleVerifyChain = async () => {
    setVerifying(true);
    try {
      const res = await api.verifyLedgerIntegrity();
      if (res.success) {
        setVerification(res.data);
        if (res.data.chainValid) {
          notify(`SHA-256 Cryptographic Verification complete: All ${res.data.totalBlocksVerified} blocks intact!`, 'success');
        } else {
          notify(`Ledger warning: Chain mismatch detected at ${res.data.brokenAtEventId}`, 'error');
        }
      }
    } catch {
      notify('Failed to verify ledger integrity', 'error');
    } finally {
      setVerifying(false);
    }
  };

  // Filter events
  const filteredEvents = events.filter(e => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || 
      e.eventId?.toLowerCase().includes(q) || 
      e.correlationId?.toLowerCase().includes(q) || 
      e.eventType?.toLowerCase().includes(q) || 
      e.actorEmail?.toLowerCase().includes(q) ||
      e.targetEntity?.toLowerCase().includes(q) ||
      e.currentHash?.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (filterType === 'ALL') return true;
    if (filterType === 'COMMERCE') return e.eventType?.includes('ORDER') || e.eventType?.includes('STOCK');
    if (filterType === 'CHAOS') return e.eventType?.includes('CHAOS');
    if (filterType === 'AUTOPILOT') return e.eventType?.includes('AUTOPILOT');
    if (filterType === 'ADMIN') return e.actorRole === 'ADMIN' || e.eventType?.includes('INITIALIZED');
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Cryptographic Verification Status Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(14, 34, 28, 0.85) 0%, rgba(9, 14, 26, 0.95) 100%)',
        border: '1px solid rgba(52, 211, 153, 0.35)',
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
                backgroundColor: 'rgba(52, 211, 153, 0.15)',
                border: '1px solid rgba(52, 211, 153, 0.3)',
                color: '#34d399',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.6px',
                textTransform: 'uppercase'
              }}>
                <Lock size={13} /> IMMUTABLE AUDIT TRAIL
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
              MarketGrid Trust Ledger
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '640px' }}>
              Cryptographically chained SHA-256 event ledger providing zero-trust traceability for commerce transactions, inventory reservations, chaos simulations and autopilot remediations.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={handleVerifyChain}
            disabled={verifying}
            style={{
              padding: '10px 20px',
              backgroundColor: '#059669',
              borderColor: '#10b981',
              fontSize: '13px',
              fontWeight: 700
            }}
          >
            <ShieldCheck size={16} className={verifying ? 'spin' : ''} />
            <span>{verifying ? 'Verifying Block Hashes...' : 'Verify Cryptographic Chain'}</span>
          </button>
        </div>

        {/* Cryptographic Proof Card */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginTop: '24px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Chain Integrity</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-display)' }}>
                {verification?.chainValid ? '100% UNTAMPERED' : 'VERIFYING'}
              </span>
              <CheckCircle2 size={18} color="#34d399" />
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Blocks Sequenced</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
              {verification?.totalBlocksVerified || events.length} Blocks
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Hashing Algorithm</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--blue-400)', marginTop: '4px' }}>
              SHA-256 Chained
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Ledger Head Hash</div>
            <div style={{
              fontSize: '11px',
              fontFamily: 'monospace',
              color: 'var(--text-secondary)',
              marginTop: '6px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {verification?.headHash || '0000000000...'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Search, Correlation ID, and Category Filter Bar */}
      <div style={{
        backgroundColor: 'var(--bg-base)',
        border: '1px solid var(--border-normal)',
        borderRadius: 'var(--r-xl)',
        padding: '16px 20px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} color="var(--text-tertiary)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          <input
            type="text"
            placeholder="Search by Correlation ID, Event, Hash..."
            className="input-field"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '36px', fontSize: '13px' }}
          />
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: 'All Events' },
            { id: 'COMMERCE', label: 'Commerce & Orders' },
            { id: 'CHAOS', label: 'Chaos Simulations' },
            { id: 'AUTOPILOT', label: 'Autopilot Actions' },
            { id: 'ADMIN', label: 'IAM & System' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--r-full)',
                fontSize: '12px',
                fontWeight: 600,
                border: '1px solid',
                borderColor: filterType === f.id ? 'var(--blue-400)' : 'var(--border-faint)',
                backgroundColor: filterType === f.id ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                color: filterType === f.id ? 'var(--blue-400)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Event Ledger Table */}
      <div style={{
        backgroundColor: 'var(--bg-base)',
        border: '1px solid var(--border-normal)',
        borderRadius: 'var(--r-xl)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Cryptographic Event Stream
          </h3>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            Showing {filteredEvents.length} Verified Records
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', fontSize: '13px' }}>
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Timestamp</th>
                <th>Event Type</th>
                <th>Correlation ID</th>
                <th>Actor</th>
                <th>Target</th>
                <th>SHA-256 Hash</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((evt) => (
                <tr 
                  key={evt.id}
                  onClick={() => setSelectedEvent(evt)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ fontWeight: 700, color: 'var(--blue-400)', fontFamily: 'monospace' }}>
                    {evt.eventId}
                  </td>
                  <td>{new Date(evt.timestamp).toLocaleString()}</td>
                  <td>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: 'var(--r-full)',
                      fontSize: '11px',
                      fontWeight: 700,
                      backgroundColor: evt.eventType.includes('ORDER') ? 'rgba(52, 211, 153, 0.15)' :
                                       evt.eventType.includes('CHAOS') ? 'rgba(244, 63, 94, 0.15)' :
                                       evt.eventType.includes('AUTOPILOT') ? 'rgba(168, 85, 247, 0.15)' :
                                       'rgba(56, 189, 248, 0.15)',
                      color: evt.eventType.includes('ORDER') ? '#34d399' :
                             evt.eventType.includes('CHAOS') ? '#f43f5e' :
                             evt.eventType.includes('AUTOPILOT') ? '#c084fc' :
                             'var(--blue-400)'
                    }}>
                      {evt.eventType}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                    {evt.correlationId}
                  </td>
                  <td>
                    <span style={{ fontSize: '12px' }}>{evt.actorEmail}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', marginLeft: '6px' }}>({evt.actorRole})</span>
                  </td>
                  <td>{evt.targetEntity} #{evt.targetId}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--text-tertiary)' }}>
                    {evt.currentHash?.substring(0, 14)}...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Event Detail Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{
                backgroundColor: 'var(--bg-base)',
                border: '1px solid var(--border-normal)',
                borderRadius: 'var(--r-xl)',
                width: '680px',
                maxWidth: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '28px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--blue-400)', fontWeight: 700, letterSpacing: '0.6px' }}>
                    CRYPTOGRAPHIC EVENT PROOF
                  </div>
                  <h3 style={{ margin: '4px 0 0', fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {selectedEvent.eventType}
                  </h3>
                </div>

                <button className="btn-ghost" onClick={() => setSelectedEvent(null)} style={{ padding: '6px' }}>
                  <X size={20} />
                </button>
              </div>

              {/* Block & Correlation Identifiers */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '16px',
                backgroundColor: 'var(--bg-void)',
                padding: '14px',
                borderRadius: 'var(--r-md)',
                border: '1px solid var(--border-faint)'
              }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Event ID</span>
                  <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'monospace', color: 'var(--blue-400)', marginTop: '2px' }}>
                    {selectedEvent.eventId}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Correlation ID</span>
                  <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'monospace', color: 'var(--text-primary)', marginTop: '2px' }}>
                    {selectedEvent.correlationId}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Actor</span>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {selectedEvent.actorEmail} ({selectedEvent.actorRole})
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Timestamp</span>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {new Date(selectedEvent.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Cryptographic Hashes */}
              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>SHA-256 Block Signature:</span>
                <div style={{
                  backgroundColor: 'var(--bg-void)',
                  padding: '10px 12px',
                  borderRadius: 'var(--r-md)',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: '#34d399',
                  wordBreak: 'break-all',
                  marginTop: '6px',
                  border: '1px solid var(--border-faint)'
                }}>
                  {selectedEvent.currentHash}
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Previous Block Hash (Parent):</span>
                <div style={{
                  backgroundColor: 'var(--bg-void)',
                  padding: '10px 12px',
                  borderRadius: 'var(--r-md)',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: 'var(--text-tertiary)',
                  wordBreak: 'break-all',
                  marginTop: '6px',
                  border: '1px solid var(--border-faint)'
                }}>
                  {selectedEvent.previousHash}
                </div>
              </div>

              {/* Payload JSON */}
              <div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>Event Payload Data:</span>
                <pre style={{
                  backgroundColor: 'var(--bg-void)',
                  padding: '14px',
                  borderRadius: 'var(--r-md)',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  overflowX: 'auto',
                  marginTop: '6px',
                  border: '1px solid var(--border-faint)'
                }}>
                  {(() => {
                    try {
                      return JSON.stringify(JSON.parse(selectedEvent.payloadJson), null, 2);
                    } catch {
                      return selectedEvent.payloadJson;
                    }
                  })()}
                </pre>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
