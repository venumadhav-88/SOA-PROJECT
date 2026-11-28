import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Search, ShoppingBag, ShoppingCart, CheckCircle2, 
  Tag, ArrowRight, ShieldCheck, Check, AlertCircle, SlidersHorizontal, Eye, Star, Layers, Cpu, Zap
} from 'lucide-react';
import { api } from '../../api';

const SAMPLE_PROMPTS = [
  "Best developer laptop under 2000 with 32GB RAM",
  "Tactile mechanical keyboard with RGB for programming",
  "Studio noise cancelling headphones for office under 350",
  "Curved OLED monitor for high refresh rate productivity",
  "Lightweight portable laptop with long battery life under 1000",
  "Ergonomic mesh chair with lumbar support under 500"
];

export default function IntentSearchView({ onAddToCart, notify }) {
  const [query, setQuery] = useState('Best developer laptop under 2000 with 32GB RAM');
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [expandedMatchId, setExpandedMatchId] = useState(null);

  const handleSearch = async (promptQuery) => {
    const q = promptQuery || query;
    if (!q || !q.trim()) return;

    setLoading(true);
    try {
      const res = await api.searchByIntent(q);
      if (res.success && res.data) {
        setResultData(res.data);
      }
    } catch {
      if (notify) notify('Intent search failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch(query);
  }, []);

  const analysis = resultData?.analysis || {};
  const matches = resultData?.matches || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Futuristic Intent Search Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(20, 24, 48, 0.85) 0%, rgba(9, 14, 26, 0.95) 100%)',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        borderRadius: 'var(--r-xl)',
        padding: '28px 32px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.2) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ maxWidth: '800px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: 'var(--r-full)',
              backgroundColor: 'rgba(168, 85, 247, 0.15)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              color: '#c084fc',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.6px',
              textTransform: 'uppercase'
            }}>
              <Sparkles size={13} /> AI NATURAL INTENT ENGINE
            </span>
          </div>

          <h1 style={{
            fontSize: '30px',
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.5px',
            color: 'var(--text-primary)',
            margin: '0 0 8px 0'
          }}>
            Describe What You Need in Plain English
          </h1>

          <p style={{ margin: '0 0 20px 0', color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>
            Our deterministic intent parser extracts your budget, target category, technical specifications, and workload requirements, scoring every catalog item with transparent match rationales.
          </p>

          {/* Search Input Bar */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSearch(query); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-void)',
              borderRadius: 'var(--r-lg)',
              border: '1.5px solid rgba(168, 85, 247, 0.4)',
              padding: '6px 8px 6px 16px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)'
            }}
          >
            <Sparkles size={18} color="#c084fc" style={{ marginRight: '10px', flexShrink: 0 }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Ergonomic wireless keyboard with RGB for programming under $200"
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '15px',
                fontWeight: 500,
                outline: 'none'
              }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{
                padding: '10px 22px',
                fontSize: '14px',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
                borderColor: '#a855f7'
              }}
            >
              <span>{loading ? 'Analyzing...' : 'Search Intent'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Sample Prompts */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>
              Try asking:
            </span>
            {SAMPLE_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => { setQuery(prompt); handleSearch(prompt); }}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  padding: '4px 10px',
                  borderRadius: 'var(--r-full)',
                  color: 'var(--text-secondary)',
                  fontSize: '11px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#c084fc'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Parsed Intent Breakdown Pills */}
      {resultData && (
        <div style={{
          backgroundColor: 'var(--bg-base)',
          border: '1px solid var(--border-normal)',
          borderRadius: 'var(--r-xl)',
          padding: '18px 24px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.6px', marginBottom: '10px' }}>
            Intent Criteria Extracted from Prompt
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            {analysis.extractedCategory && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: 'var(--r-md)',
                backgroundColor: 'rgba(56, 189, 248, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                fontSize: '12px',
                color: 'var(--blue-400)',
                fontWeight: 600
              }}>
                <Tag size={13} />
                <span>Category: <strong>{analysis.extractedCategory}</strong></span>
              </div>
            )}

            {analysis.extractedBudgetMax && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: 'var(--r-md)',
                backgroundColor: 'rgba(52, 211, 153, 0.12)',
                border: '1px solid rgba(52, 211, 153, 0.3)',
                fontSize: '12px',
                color: '#34d399',
                fontWeight: 600
              }}>
                <Check size={13} />
                <span>Budget Cap: <strong>${analysis.extractedBudgetMax.toFixed(2)}</strong></span>
              </div>
            )}

            {analysis.targetUseCase && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: 'var(--r-md)',
                backgroundColor: 'rgba(168, 85, 247, 0.12)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                fontSize: '12px',
                color: '#c084fc',
                fontWeight: 600
              }}>
                <Zap size={13} />
                <span>Use-Case: <strong>{analysis.targetUseCase}</strong></span>
              </div>
            )}

            {analysis.extractedSpecs?.map((spec, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--r-md)',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-normal)',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  fontWeight: 600
                }}
              >
                <Cpu size={13} color="var(--blue-400)" />
                <span>{spec}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Ranked Intent Matches Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-display)' }}>
            Ranked Recommendations ({matches.length} Matches Found)
          </h2>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
            Sorted by Weighted Intent Score
          </span>
        </div>

        {matches.map((item, index) => {
          const product = item.product;
          const isExpanded = expandedMatchId === product.id;

          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              style={{
                backgroundColor: 'var(--bg-base)',
                border: `1.5px solid ${item.matchScore >= 90 ? 'rgba(56, 189, 248, 0.35)' : 'var(--border-normal)'}`,
                borderRadius: 'var(--r-xl)',
                padding: '24px',
                boxShadow: item.matchScore >= 90 ? '0 8px 30px rgba(56, 189, 248, 0.08)' : 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '16px', flex: 1, minWidth: '280px', alignItems: 'flex-start' }}>
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{
                        width: '88px',
                        height: '88px',
                        borderRadius: 'var(--r-lg)',
                        objectFit: 'cover',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-elevated)',
                        flexShrink: 0
                      }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 10px',
                      borderRadius: 'var(--r-full)',
                      backgroundColor: item.matchScore >= 90 ? 'rgba(52, 211, 153, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                      color: item.matchScore >= 90 ? '#34d399' : 'var(--blue-400)',
                      fontWeight: 800,
                      fontSize: '12px'
                    }}>
                      <Sparkles size={12} /> {item.matchScore}% INTENT MATCH
                    </span>

                    <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                      #{index + 1} Best Fit
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {product.name}
                  </h3>

                  <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {product.description || 'Premium high-performance product from verified merchant.'}
                  </p>

                  {/* AI Rationale Quote */}
                  <div style={{
                    backgroundColor: 'rgba(56, 189, 248, 0.06)',
                    borderLeft: '3px solid var(--blue-400)',
                    padding: '8px 12px',
                    borderRadius: '0 var(--r-sm) var(--r-sm) 0',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    fontStyle: 'italic'
                  }}>
                    "{item.rationale}"
                  </div>
                </div>
              </div>

                {/* Right Column: Price & Add to Cart */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: '12px',
                  minWidth: '180px'
                }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Price</div>
                    <div style={{ fontSize: '26px', fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-display)' }}>
                      ${product.price?.toFixed(2)}
                    </div>
                    <div style={{ fontSize: '11px', color: product.quantity > 0 ? 'var(--text-tertiary)' : '#f43f5e' }}>
                      {product.quantity > 0 ? `${product.quantity} in stock` : 'Out of stock'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn-secondary"
                      onClick={() => setExpandedMatchId(isExpanded ? null : product.id)}
                      style={{ fontSize: '12px', padding: '8px 12px' }}
                    >
                      {isExpanded ? 'Hide Specs' : 'Why it matches'}
                    </button>

                    <button
                      className="btn-primary"
                      onClick={() => {
                        if (onAddToCart) onAddToCart(product);
                        if (notify) notify(`Added ${product.name} to cart!`);
                      }}
                      disabled={product.quantity <= 0}
                      style={{ fontSize: '12px', padding: '8px 14px' }}
                    >
                      <ShoppingCart size={14} />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Expandable Criteria Satisfaction Breakdown */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      marginTop: '8px',
                      paddingTop: '16px',
                      borderTop: '1px solid var(--border-faint)',
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
                      Constraint Satisfaction Checklist:
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
                      {item.satisfactionChecks?.map((chk, cIdx) => (
                        <div
                          key={cIdx}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            backgroundColor: 'var(--bg-void)',
                            padding: '8px 12px',
                            borderRadius: 'var(--r-md)',
                            border: '1px solid var(--border-faint)',
                            fontSize: '12px'
                          }}
                        >
                          {chk.satisfied ? (
                            <CheckCircle2 size={15} color="#34d399" style={{ flexShrink: 0, marginTop: '2px' }} />
                          ) : (
                            <AlertCircle size={15} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                          )}
                          <div>
                            <strong style={{ color: chk.satisfied ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                              {chk.criterion}:
                            </strong>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '11px', marginTop: '2px' }}>
                              {chk.detail}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {item.tradeoffs && (
                      <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        <strong>Tradeoff Note:</strong> {item.tradeoffs}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

    </div>
  );
}
