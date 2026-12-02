import React, { useRef, useState, useEffect } from 'react';
import { Bold, Italic, Underline, Code } from 'lucide-react';

/**
 * Input / Textarea with an inline rich-text formatting toolbar (**bold**, *italic*, __underline__, `code`)
 * Toolbar appears only when the text block is focused/active.
 * Buffers exact keystrokes while focused so parent normalizations never jump the cursor to the end.
 */
export default function FormattedTextArea({
  value = '',
  onChange,
  rows = 3,
  placeholder = '',
  style = {},
  compact = false,
  singleLine = false,
  label = null
}) {
  const inputRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  const [localValue, setLocalValue] = useState(value || '');

  useEffect(() => {
    if (!isFocused) {
      setLocalValue(value || '');
    }
  }, [value, isFocused]);

  const activeValue = isFocused ? localValue : (value || '');

  const handleChange = (nextVal) => {
    setLocalValue(nextVal);
    onChange(nextVal);
  };

  const applyWrap = (prefix, suffix = prefix) => {
    const el = inputRef.current;
    if (!el) return;

    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const current = activeValue || '';
    const selected = current.slice(start, end);

    let nextValue;
    let nextStart;
    let nextEnd;

    if (selected) {
      // Toggle off if already wrapped
      if (selected.startsWith(prefix) && selected.endsWith(suffix) && selected.length >= prefix.length + suffix.length) {
        const unwrapped = selected.slice(prefix.length, selected.length - suffix.length);
        nextValue = current.slice(0, start) + unwrapped + current.slice(end);
        nextStart = start;
        nextEnd = start + unwrapped.length;
      } else {
        nextValue = current.slice(0, start) + prefix + selected + suffix + current.slice(end);
        nextStart = start + prefix.length;
        nextEnd = end + prefix.length;
      }
    } else {
      const placeholderText = 'text';
      nextValue = current.slice(0, start) + prefix + placeholderText + suffix + current.slice(end);
      nextStart = start + prefix.length;
      nextEnd = nextStart + placeholderText.length;
    }

    setLocalValue(nextValue);
    onChange(nextValue);

    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(nextStart, nextEnd);
      }
    });
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      applyWrap('**');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      applyWrap('*');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      applyWrap('__');
    }
  };

  const btnStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: compact || singleLine ? '2px 5px' : '3px 6px',
    borderRadius: '3px',
    background: 'rgba(30, 41, 59, 0.85)',
    border: '1px solid rgba(56, 189, 248, 0.35)',
    color: '#e2e8f0',
    cursor: 'pointer',
    fontSize: '10px',
    lineHeight: 1
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1, width: '100%' }}>
      {(label || isFocused) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', flexWrap: 'wrap', minHeight: '18px' }}>
          {label ? (
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
              {label}
            </label>
          ) : (
            <span style={{ fontSize: '9.5px', color: '#38bdf8' }}>
              Format selected text
            </span>
          )}

          {isFocused && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => applyWrap('**')}
                style={btnStyle}
                title="Bold (**text**) — Ctrl+B"
              >
                <Bold className="w-3 h-3" />
              </button>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => applyWrap('*')}
                style={btnStyle}
                title="Italic (*text*) — Ctrl+I"
              >
                <Italic className="w-3 h-3" />
              </button>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => applyWrap('__')}
                style={btnStyle}
                title="Underline (__text__) — Ctrl+U"
              >
                <Underline className="w-3 h-3" />
              </button>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => applyWrap('`')}
                style={btnStyle}
                title="Inline Code (`text`)"
              >
                <Code className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {singleLine ? (
        <input
          ref={inputRef}
          type="text"
          value={activeValue}
          onFocus={() => {
            setLocalValue(value || '');
            setIsFocused(true);
          }}
          onBlur={() => setIsFocused(false)}
          onChange={e => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            width: '100%',
            fontSize: '12.5px',
            ...style
          }}
        />
      ) : (
        <textarea
          ref={inputRef}
          rows={rows}
          value={activeValue}
          onFocus={() => {
            setLocalValue(value || '');
            setIsFocused(true);
          }}
          onBlur={() => setIsFocused(false)}
          onChange={e => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            width: '100%',
            fontSize: '13px',
            lineHeight: 1.45,
            padding: '8px 11px',
            minHeight: compact ? '68px' : '96px',
            resize: 'vertical',
            ...style
          }}
        />
      )}
    </div>
  );
}
