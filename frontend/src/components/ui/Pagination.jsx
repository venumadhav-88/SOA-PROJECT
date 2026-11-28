import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, totalItems = 0, pageSize = 10, onChange }) {
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  if (totalPages <= 1) return null;

  const startIdx = (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, totalItems);

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 8px', flexWrap: 'wrap', gap: '12px' }}>
      <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
        Showing <strong style={{ color: 'var(--text-primary)' }}>{startIdx}-{endIdx}</strong> of {totalItems} entries
      </span>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <button
          className="btn-secondary"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          style={{ padding: '6px 10px', fontSize: '12px' }}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', padding: '0 8px' }}>
          Page {page} of {totalPages}
        </span>
        <button
          className="btn-secondary"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          style={{ padding: '6px 10px', fontSize: '12px' }}
          aria-label="Next page"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
