// Market Data Client - Fetches from Netlify Functions proxy with caching and failover
import { state, updateState } from '../state/store';

const BASE = '/.netlify/functions/market-proxy';
const CACHE_TTL = { quotes: 60000, fundamentals: 86400000, historical: 3600000, indices: 60000, sectors: 300000 };

function cacheKey(action, params) {
  return `${action}:${Object.values(params).join(':')}`;
}

function getCached(type, key) {
  const cached = state.value.cache[type]?.[key];
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL[type]) return null;
  return cached;
}

function setCache(type, key, data) {
  const cache = { ...state.value.cache };
  if (type === 'indices' || type === 'sectors' || type === 'news') {
    cache[type] = data;
  } else {
    cache[type] = { ...cache[type], [key]: { ...data, timestamp: Date.now() } };
  }
  updateState({ cache });
}

async function proxyFetch(params) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}?${qs}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// --- Public API ---

export async function fetchQuote(symbol) {
  const cached = getCached('quotes', symbol);
  if (cached) return cached;

  const data = await proxyFetch({ action: 'quote', symbol });
  setCache('quotes', symbol, data);
  return data;
}

export async function fetchQuotes(symbols) {
  const data = await proxyFetch({ action: 'quotes', symbol: symbols.join(',') });
  data.forEach((q) => {
    if (q && !q.error) setCache('quotes', q.symbol, q);
  });
  return data;
}

export async function fetchHistorical(symbol, range = '1y') {
  const key = `${symbol}-${range}`;
  const cached = getCached('historical', key);
  if (cached) return cached;

  const data = await proxyFetch({ action: 'historical', symbol, range });
  setCache('historical', key, data);
  return data;
}

export async function fetchFundamentals(symbol) {
  const cached = getCached('fundamentals', symbol);
  if (cached) return cached;

  const data = await proxyFetch({ action: 'fundamentals', symbol });
  setCache('fundamentals', symbol, data);
  return data;
}

export async function fetchIndices() {
  const data = await proxyFetch({ action: 'indices' });
  const mapped = {};
  const indexMap = { '^GSPC': 'SPY', '^IXIC': 'QQQ', '^DJI': 'DIA', '^RUT': 'IWM' };
  data.forEach((q) => {
    const label = indexMap[q.symbol] || q.symbol;
    mapped[label] = { ...q, timestamp: Date.now() };
  });
  setCache('indices', null, mapped);
  return mapped;
}

export async function fetchSectors() {
  const data = await proxyFetch({ action: 'sectors' });
  setCache('sectors', null, data);
  return data;
}

export async function searchSymbol(query) {
  if (!query || query.length < 1) return [];
  return proxyFetch({ action: 'search', query });
}

export async function fetchNews(symbolOrCategory) {
  const params = symbolOrCategory?.match(/^[A-Z]{1,5}$/)
    ? { action: 'news', symbol: symbolOrCategory }
    : { action: 'news', category: symbolOrCategory || 'stock market' };

  // News proxy is separate
  const qs = new URLSearchParams(params.symbol ? { symbol: params.symbol } : { category: params.category }).toString();
  const res = await fetch(`/.netlify/functions/news-proxy?${qs}`);
  if (!res.ok) throw new Error(`News API error: ${res.status}`);
  const data = await res.json();
  setCache('news', null, data);
  return data;
}

export async function syncWatchlistQuotes() {
  const lists = state.value.watchlists;
  const allSymbols = [...new Set(lists.flatMap((l) => l.symbols.map((s) => s.symbol)))];
  if (allSymbols.length === 0) return;
  await fetchQuotes(allSymbols);
}

export async function syncPortfolioQuotes() {
  const holdings = state.value.portfolio.holdings;
  const symbols = [...new Set(holdings.map((h) => h.symbol))];
  if (symbols.length === 0) return;
  await fetchQuotes(symbols);
}
