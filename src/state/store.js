import { signal, computed, effect } from '@preact/signals';

const DEFAULT_STATE = {
  version: '1.0.0',
  initialized: false,
  setupComplete: false,
  currentTab: 0,
  moreSubPage: null,
  lastActivity: new Date().toISOString(),

  api: {
    alphaVantageKey: '',
    polygonKey: '',
    connected: false,
    lastSync: null
  },

  portfolio: {
    holdings: [],
    cashBalance: 0,
    totalInvested: 0,
    valueHistory: []
  },

  watchlists: [],

  blueprint: {
    currentStep: 1,
    steps: {
      1: { complete: false, data: { symbol: '', shares: 0, date: '' } },
      2: { complete: false, data: { symbol: '', shares: 0, date: '' } },
      3: { complete: false, data: { powerStocks: ['', '', ''] } },
      4: { complete: false, data: { monthlyAmount: 0, streak: 0 } },
      5: { complete: false, data: { weeklyTarget: 2, thisWeekCount: 0 } },
      6: { complete: false, data: { weeklyTarget: 1, thisWeekCount: 0 } },
      7: { complete: false, data: { mentees: [] } }
    }
  },

  journal: {
    trades: [],
    stats: { totalTrades: 0, winRate: 0, avgGain: 0, avgLoss: 0 }
  },

  realEstate: {
    properties: [],
    goal421: { target: 10, current: 0 }
  },

  cache: {
    quotes: {},
    fundamentals: {},
    historical: {},
    indices: {},
    sectors: [],
    news: []
  },

  analysisHistory: [],
  chatHistory: [],
  community: { mentees: [] },

  prefs: {
    theme: 'bloomberg-dark',
    defaultChartRange: '1Y',
    chartType: 'candlestick',
    claudeApiKey: '',
    currency: 'USD',
    favoriteAnalysisModes: [],
    userProfile: {
      age: null,
      income: null,
      riskTolerance: '',
      accountType: '',
      taxBracket: '',
      preferredSectors: []
    }
  }
};

function mergeDeep(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = mergeDeep(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

function loadState() {
  try {
    const saved = localStorage.getItem('sentinel_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      return mergeDeep(DEFAULT_STATE, parsed);
    }
  } catch (e) {
    console.warn('Failed to load state:', e);
  }
  return { ...DEFAULT_STATE };
}

export const state = signal(loadState());

export const currentTab = computed(() => state.value.currentTab);
export const moreSubPage = computed(() => state.value.moreSubPage);
export const portfolio = computed(() => state.value.portfolio);
export const prefs = computed(() => state.value.prefs);
export const setupComplete = computed(() => state.value.setupComplete);
export const blueprint = computed(() => state.value.blueprint);
export const watchlists = computed(() => state.value.watchlists);
export const journal = computed(() => state.value.journal);
export const realEstate = computed(() => state.value.realEstate);
export const chatHistory = computed(() => state.value.chatHistory);
export const analysisHistory = computed(() => state.value.analysisHistory);
export const cache = computed(() => state.value.cache);

export function updateState(partial) {
  state.value = mergeDeep(state.value, partial);
}

export function setTab(tab) {
  updateState({ currentTab: tab, moreSubPage: null });
}

export function setMoreSubPage(page) {
  updateState({ moreSubPage: page });
}

export function goBackToMore() {
  updateState({ moreSubPage: null });
}

export function resetState() {
  state.value = { ...DEFAULT_STATE };
  localStorage.removeItem('sentinel_state');
}
