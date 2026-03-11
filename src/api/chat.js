// Claude API Client - handles chat with mode switching
import { state, updateState } from '../state/store';
import { buildPrompt, buildUserMessage, BASE_PROMPT } from '../prompts/index';

const CHAT_URL = '/.netlify/functions/sentinel-chat';

export async function sendMessage(userMessage, modeId = null, modeInputs = {}) {
  const s = state.value;

  // Build context from app state
  const context = {
    portfolio: s.portfolio,
    watchlists: s.watchlists,
    blueprint: s.blueprint,
    prefs: s.prefs,
    cache: {
      quotes: s.cache.quotes
    }
  };

  // Get system prompt (base philosophy or Wall Street mode)
  const systemPrompt = modeId
    ? buildPrompt(modeId, context)
    : BASE_PROMPT.buildSystemPrompt(context);

  // Build the user message (auto-fill mode inputs if applicable)
  let finalUserMessage = userMessage;
  if (modeId && !userMessage) {
    finalUserMessage = buildUserMessage(modeId, modeInputs);
  }

  // Build message history (last 10 messages for context)
  const history = s.chatHistory.slice(-10);
  const messages = [
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: finalUserMessage }
  ];

  // Check for client-side API key first, then fall back to server
  const clientKey = s.prefs.claudeApiKey;

  if (clientKey) {
    // Direct API call with client key
    return callClaudeDirectly(clientKey, systemPrompt, messages);
  } else {
    // Use Netlify Function proxy
    return callViaProxy(systemPrompt, messages);
  }
}

async function callClaudeDirectly(apiKey, systemPrompt, messages) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text || '';
}

async function callViaProxy(systemPrompt, messages) {
  const response = await fetch(CHAT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ systemPrompt, messages })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Chat error: ${response.status}`);
  }

  const data = await response.json();
  return data.content || '';
}

// Add messages to chat history
export function addToHistory(role, content) {
  const history = [...state.value.chatHistory, { role, content, timestamp: Date.now() }];
  updateState({ chatHistory: history });
}

// Save an analysis result
export function saveAnalysis(modeId, input, output) {
  const history = [
    ...state.value.analysisHistory,
    { modeId, input, output, timestamp: Date.now() }
  ];
  updateState({ analysisHistory: history });
}

// Clear chat history
export function clearChat() {
  updateState({ chatHistory: [] });
}
