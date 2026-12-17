function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Query values can arrive as lists or objects (?q=a&q=b). Always return text.
function toText(value, maxLength = 500) {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' ? first.slice(0, maxLength) : '';
}

// Returns safe HTML: everything is escaped except the highlight tags added here.
function highlight(text, tokens) {
  if (tokens.length === 0) return escapeHtml(text);
  const pattern = tokens.map(token => token.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('|');
  return String(text)
    .split(new RegExp(`\\b(${pattern})\\b`, 'gi'))
    .map((part, i) => (i % 2 ? `<mark class="highlight">${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join('');
}

module.exports = { escapeHtml, toText, highlight };
