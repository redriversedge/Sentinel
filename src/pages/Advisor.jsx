import { signal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import { chatHistory, updateState } from '../state/store';
import { sendMessage, addToHistory, clearChat, saveAnalysis } from '../api/chat';
import { ChatMessage } from '../components/ChatMessage';
import { MODES as PROMPT_MODES } from '../prompts/index';

const inputText = signal('');
const sending = signal(false);
const errorMsg = signal('');

// Exported so other pages can pre-select a mode before navigating here
export const activeMode = signal(null);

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

async function handleSend() {
  const text = inputText.value.trim();
  if (!text || sending.value) return;

  const modeId = activeMode.value;
  const modeName = modeId ? MODES.find((m) => m.id === modeId)?.label : null;

  // Add user message to history
  addToHistory('user', text);
  inputText.value = '';
  errorMsg.value = '';
  sending.value = true;

  // Add loading placeholder
  const loadingMsg = { role: 'assistant', content: '', loading: true, mode: modeName };
  updateState({ chatHistory: [...chatHistory.value, loadingMsg] });

  try {
    const response = await sendMessage(text, modeId);

    // Replace loading placeholder with actual response
    const history = chatHistory.value.slice(0, -1);
    const assistantMsg = { role: 'assistant', content: response, timestamp: Date.now(), mode: modeName };
    updateState({ chatHistory: [...history, assistantMsg] });

    // Save to analysis history if a mode was active
    if (modeId) {
      saveAnalysis(modeId, text, response);
    }
  } catch (err) {
    // Remove loading placeholder
    const history = chatHistory.value.slice(0, -1);
    updateState({ chatHistory: history });
    errorMsg.value = err.message || 'Failed to get response. Check your API key in Settings.';
  } finally {
    sending.value = false;
  }
}

export function Advisor() {
  const messages = chatHistory.value;
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  return (
    <div class="chat-container" style={{ height: 'calc(100vh - var(--header-height) - var(--nav-height) - 32px)' }}>
      <div class="flex items-center justify-between mb-sm">
        <h1 class="page-title" style={{ marginBottom: 0 }}>AI Advisor</h1>
        {messages.length > 0 && (
          <button
            class="btn btn-ghost btn-sm"
            onClick={() => {
              clearChat();
              activeMode.value = null;
              errorMsg.value = '';
            }}
          >
            Clear Chat
          </button>
        )}
      </div>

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
          <p class="text-xs text-muted" style={{ marginTop: '4px' }}>
            {PROMPT_MODES.find((m) => m.id === activeMode.value)?.description || ''}
          </p>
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
            <ChatMessage key={i} message={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error */}
      {errorMsg.value && (
        <div class="text-sm loss" style={{ padding: '8px 12px', background: 'rgba(255,71,87,0.1)', borderRadius: '6px', marginBottom: '8px' }}>
          {errorMsg.value}
        </div>
      )}

      {/* Input */}
      <div class="chat-input-row">
        <input
          class="input"
          type="text"
          placeholder={activeMode.value ? `Ask using ${MODES.find((m) => m.id === activeMode.value)?.label} mode...` : 'Ask Sentinel anything...'}
          value={inputText.value}
          onInput={(e) => { inputText.value = e.target.value; }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          disabled={sending.value}
        />
        <button
          class="btn btn-primary"
          onClick={handleSend}
          disabled={sending.value || !inputText.value.trim()}
        >
          {sending.value ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
