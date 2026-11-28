import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...', debounce = 300, onSearch }) {
  const [innerVal, setInnerVal] = useState(value || '');

  useEffect(() => {
    setInnerVal(value || '');
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (onSearch) onSearch(innerVal);
    }, debounce);
    return () => clearTimeout(handler);
  }, [innerVal, debounce, onSearch]);

  const handleChange = (e) => {
    setInnerVal(e.target.value);
    if (onChange) onChange(e.target.value);
  };

  const handleClear = () => {
    setInnerVal('');
    if (onChange) onChange('');
    if (onSearch) onSearch('');
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '340px' }}>
      <input
        type="text"
        placeholder={placeholder}
        value={innerVal}
        onChange={handleChange}
        style={{ paddingLeft: '38px', paddingRight: innerVal ? '34px' : '14px' }}
      />
      <Search
        size={16}
        color="var(--text-tertiary)"
        style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
      />
      {innerVal && (
        <button
          type="button"
          onClick={handleClear}
          style={{
            position: 'absolute',
            right: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            padding: '4px',
            color: 'var(--text-tertiary)'
          }}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
