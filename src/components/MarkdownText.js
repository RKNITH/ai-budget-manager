'use client';

// Renders AI markdown text (bold, headers, bullets, numbered lists) as proper HTML
export default function MarkdownText({ content, style = {} }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines but add spacing
    if (line.trim() === '') {
      i++;
      continue;
    }

    // H1: # Heading
    if (/^# /.test(line)) {
      elements.push(
        <h2 key={i} style={{ fontSize: '1rem', fontWeight: '700', color: '#f0f0ff', margin: '12px 0 6px', letterSpacing: '-0.01em' }}>
          {renderInline(line.replace(/^# /, ''))}
        </h2>
      );
      i++;
      continue;
    }

    // H2: ## Heading
    if (/^## /.test(line)) {
      elements.push(
        <h3 key={i} style={{ fontSize: '0.9rem', fontWeight: '700', color: '#d0d0f0', margin: '10px 0 5px', letterSpacing: '-0.01em' }}>
          {renderInline(line.replace(/^## /, ''))}
        </h3>
      );
      i++;
      continue;
    }

    // H3: ### Heading
    if (/^### /.test(line)) {
      elements.push(
        <h4 key={i} style={{ fontSize: '0.85rem', fontWeight: '600', color: '#c0c0e0', margin: '8px 0 4px' }}>
          {renderInline(line.replace(/^### /, ''))}
        </h4>
      );
      i++;
      continue;
    }

    // Bullet list items: * item or - item
    if (/^[\*\-] /.test(line)) {
      const items = [];
      while (i < lines.length && /^[\*\-] /.test(lines[i])) {
        items.push(lines[i].replace(/^[\*\-] /, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} style={{ margin: '6px 0', paddingLeft: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {items.map((item, idx) => (
            <li key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.875rem', color: '#d0d0f0', lineHeight: '1.6' }}>
              <span style={{ color: '#7c6af7', marginTop: '2px', flexShrink: 0 }}>•</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list: 1. item
    if (/^\d+\. /.test(line)) {
      const items = [];
      let num = 1;
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} style={{ margin: '6px 0', paddingLeft: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {items.map((item, idx) => (
            <li key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.875rem', color: '#d0d0f0', lineHeight: '1.6' }}>
              <span style={{ color: '#7c6af7', fontWeight: '700', minWidth: '18px', flexShrink: 0, fontSize: '0.8rem', marginTop: '2px' }}>{idx + 1}.</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={i} style={{ fontSize: '0.875rem', lineHeight: '1.75', color: '#d0d0f0', margin: '4px 0' }}>
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', ...style }}>
      {elements}
    </div>
  );
}

// Renders inline markdown: **bold**, *italic*, `code`
function renderInline(text) {
  if (!text) return null;

  const parts = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // **bold**
    const boldMatch = remaining.match(/^(.*?)\*\*(.+?)\*\*/s);
    if (boldMatch) {
      if (boldMatch[1]) parts.push(<span key={key++}>{boldMatch[1]}</span>);
      parts.push(<strong key={key++} style={{ fontWeight: '700', color: '#f0f0ff' }}>{boldMatch[2]}</strong>);
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    // *italic*
    const italicMatch = remaining.match(/^(.*?)\*(.+?)\*/s);
    if (italicMatch) {
      if (italicMatch[1]) parts.push(<span key={key++}>{italicMatch[1]}</span>);
      parts.push(<em key={key++} style={{ fontStyle: 'italic', color: '#c0c0e0' }}>{italicMatch[2]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    // `code`
    const codeMatch = remaining.match(/^(.*?)`(.+?)`/s);
    if (codeMatch) {
      if (codeMatch[1]) parts.push(<span key={key++}>{codeMatch[1]}</span>);
      parts.push(<code key={key++} style={{ background: 'rgba(124,106,247,0.15)', color: '#a89af0', padding: '1px 5px', borderRadius: '4px', fontSize: '0.82em', fontFamily: 'monospace' }}>{codeMatch[2]}</code>);
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    // No more matches, output remainder
    parts.push(<span key={key++}>{remaining}</span>);
    break;
  }

  return parts.length === 1 ? parts[0] : parts;
}
