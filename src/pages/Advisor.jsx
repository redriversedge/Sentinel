import { signal } from '@preact/signals';
import { chatHistory, updateState } from '../state/store';

const inputText = signal('');
const activeMode = signal(null);

const MODES = [
  { id: 'goldman-screener', label: 'Stock Screener', short: 'GS' },
  { id: 'morgan-dcf', label: 'DCF Valuation', short: 'MS' },
  { id: 'bridgewater-risk', label: 'Risk Analysis', short: 'BW' },
  { id: 'jpmorgan-earnings', label: 'Earnings Preview', short: 'JPM' },
  { id: 'blackrock-portfolio', label: 'Portfolio Build', short: 'BLK' },
  { id: 'citadel-technical', label: 'Technical Analysis', short: 'CIT' },
  { id: 'harvard-dividend', label: 'Dividend Strategy', short: 'HVD' },
  { id: 'bain-competitive', label: 'Competitive Analysis', short: 'BAIN' },
  { id: 'rentech-patterns', label: 'Pattern Finder', short: 'RT' },
  { id: 'mckinsey-macro', label: 'Macro Impact', short: 'MCK' }
];

export function Advisor() {
  const messages = chatHistory.value;

  return (
    <div class="chat-container" style={{ height: 'calc(100vh - var(--header-height) - var(--nav-height) - 32px)' }}>
      <h1 class="page-title mb-sm">AI Advisor</h1>

      {/* Mode buttons */}
      <div class="mode-grid">
        {MODES.map((m) => (
          <button
            key={m.id}
            class={`mode-btn ${activeMode.value === m.id ? 'active' : ''}`}
            onClick={() => { activeMode.value = activeMode.value === m.id ? null : m.id; }}
          >
            <span style={{ fontWeight: 700 }}>{m.short}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {activeMode.value && (
        <div class="card" style={{ marginBottom: '12px', padding: '10px 14px' }}>
          <div class="flex items-center justify-between">
            <span class="text-sm">
              Mode: <strong>{MODES.find((m) => m.id === activeMode.value)?.label}</strong>
            </span>
            <button class="btn btn-ghost btn-sm" onClick={() => { activeMode.value = null; }}>Clear</button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div class="chat-messages">
        {messages.length === 0 ? (
          <div class="empty-state" style={{ minHeight: '300px' }}>
            <p>
              Ask me anything about investing, or tap a mode above for Wall Street-grade analysis.
              Powered by Ian Dunlap and Earn Your Leisure philosophy.
            </p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} class={`chat-message ${msg.role}`}>
              {msg.content}
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div class="chat-input-row">
        <input
          class="input"
          type="text"
          placeholder={activeMode.value ? `Ask using ${MODES.find((m) => m.id === activeMode.value)?.label} mode...` : 'Ask Sentinel anything...'}
          value={inputText.value}
          onInput={(e) => { inputText.value = e.target.value; }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && inputText.value.trim()) {
              const newMessages = [
                ...messages,
                { role: 'user', content: inputText.value.trim() },
                { role: 'assistant', content: 'AI Advisor coming in Phase 4. This will connect to Claude with your portfolio context and the selected Wall Street analysis mode.' }
              ];
              updateState({ chatHistory: newMessages });
              inputText.value = '';
            }
          }}
        />
        <button class="btn btn-primary">Send</button>
      </div>
    </div>
  );
}
