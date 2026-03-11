// Rich chat message rendering with markdown-like formatting

function formatText(text) {
  if (!text) return '';

  // Convert markdown-like formatting to HTML
  let html = text
    // Headers
    .replace(/^### (.+)$/gm, '<h4 style="margin: 12px 0 6px; color: var(--text-primary); font-size: var(--font-md);">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 style="margin: 16px 0 8px; color: var(--text-primary); font-size: var(--font-lg);">$1</h3>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color: var(--text-primary);">$1</strong>')
    // Lists
    .replace(/^- (.+)$/gm, '<li style="margin: 2px 0; padding-left: 4px;">$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li style="margin: 2px 0; padding-left: 4px;">$2</li>')
    // Horizontal rules
    .replace(/^---$/gm, '<hr style="border: none; border-top: 1px solid var(--border); margin: 12px 0;" />')
    // Line breaks
    .replace(/\n/g, '<br />');

  // Wrap consecutive li items in ul
  html = html.replace(/(<li.*?<\/li>\s*<br \/>\s*)+/g, (match) => {
    const items = match.replace(/<br \/>/g, '');
    return `<ul style="list-style: none; padding-left: 8px; margin: 8px 0;">${items}</ul>`;
  });

  return html;
}

export function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const isLoading = message.loading;

  return (
    <div class={`chat-message ${isUser ? 'user' : 'assistant'}`}>
      {message.mode && (
        <div class="badge badge-blue mb-sm" style={{ fontSize: '10px' }}>
          {message.mode}
        </div>
      )}
      {isLoading ? (
        <div class="flex items-center gap-sm">
          <div class="spinner" />
          <span class="text-sm text-muted">Analyzing...</span>
        </div>
      ) : (
        <div
          class="text-sm"
          style={{ lineHeight: '1.7' }}
          dangerouslySetInnerHTML={{ __html: formatText(message.content) }}
        />
      )}
    </div>
  );
}
