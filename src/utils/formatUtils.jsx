import React from 'react';

/**
 * Renders inline formatted text supporting:
 *   **bold**
 *   *italic*
 *   __underline__
 *   `code`
 * Safe against non-string values and nested/partial markers.
 */
export function renderFormattedText(text, options = {}) {
  if (!text) return null;
  if (typeof text !== 'string') return text;

  const { boldColor, codeBg = '#f1f5f9', codeColor = '#0f172a' } = options;

  // Quick bailout if no formatting tokens exist
  if (!/(\*\*|\*|__|`).+?\1/.test(text)) {
    return text;
  }

  // Tokenize **bold**, __underline__, `code`, *italic*
  const tokenRegex = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} style={{ fontWeight: 700, ...(boldColor ? { color: boldColor } : {}) }}>
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
      return (
        <u key={idx} style={{ textDecoration: 'underline', textUnderlineOffset: '2px' }}>
          {part.slice(2, -2)}
        </u>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          style={{
            fontFamily: "'Fira Code', 'JetBrains Mono', ui-monospace, monospace",
            backgroundColor: codeBg,
            color: codeColor,
            padding: '0.5px 3.5px',
            borderRadius: '3px',
            fontSize: '0.88em',
            fontWeight: 600
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} style={{ fontStyle: 'italic' }}>
          {part.slice(1, -1)}
        </em>
      );
    }

    return part;
  });
}

/**
 * Resolves a section's display title with custom override support.
 */
export function resolveSectionTitle(resumeData, sectionKey, defaultTitle) {
  const custom = resumeData?.sectionTitles?.[sectionKey];
  if (custom && typeof custom === 'string' && custom.trim()) {
    return custom.trim();
  }
  if (sectionKey === 'certifications' && resumeData?.certificationsTitle?.trim()) {
    return resumeData.certificationsTitle.trim();
  }
  return defaultTitle;
}

/**
 * Normalizes a date or date range so Unicode dashes (– / —) become ASCII hyphens (-)
 * and missing separators between two dates (e.g. "2020 2024" or "Aug 2020 May 2024")
 * are restored as " - ".
 */
export function normalizeDateRange(startDate, endDate) {
  const cleanPart = (val) => {
    if (!val) return '';
    return String(val)
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  };

  let s = cleanPart(startDate);
  let e = cleanPart(endDate);

  // If a single field holds two dates separated only by spaces (e.g. "2020 2024" or "Aug 2020 May 2024")
  const restoreMissingHyphen = (str) => {
    if (!str || str.includes(' - ') || /\d\s*-\s*\d/.test(str)) return str;
    // Match two year-based tokens separated by whitespace: e.g. "Aug 2020 May 2024" or "2020 2024" or "2020 Present"
    return str.replace(
      /^((?:[A-Za-z]{3,9}\s+)?\d{4}(?:-\d{2})?)\s+((?:(?:[A-Za-z]{3,9}\s+)?\d{4}(?:-\d{2})?)|Present|Current|NOW)$/i,
      '$1 - $2'
    );
  };

  if (s && e) {
    return `${s} - ${e}`;
  }
  if (e) {
    return restoreMissingHyphen(e);
  }
  if (s) {
    return restoreMissingHyphen(s);
  }
  return '';
}
