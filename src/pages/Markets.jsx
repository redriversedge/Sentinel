import { signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import { cache, setTab, watchlists, updateState } from '../state/store';
import { searchSymbol, fetchQuote, fetchHistorical, fetchFundamentals } from '../api/market';
import { StockCard } from '../components/StockCard';
import { ChartContainer } from '../components/ChartContainer';
import { BarChart } from '../components/BarChart';
import { activeMode } from './Advisor';

// Search signals
const searchQuery = signal('');
const searchResults = signal([]);
const searching = signal(false);
const selectedStock = signal(null);
const stockData = signal(null);
const chartData = signal(null);
const chartRange = signal('1y');
const loadingStock = signal(false);

// Watchlist signals
const showNewList = signal(false);
const newListName = signal('');
const addingToList = signal(null);
const symbolForm = signal({ symbol: '', quickEntry: '', swingEntry: '', loadTheBoat: '' });

let searchTimer = null;

async function doSearch(q) {
  if (!q || q.length < 1) { searchResults.value = []; return; }
  searching.value = true;
  try {
    const results = await searchSymbol(q);
    searchResults.value = results.filter((r) => r.type === 'EQUITY' || r.type === 'ETF').slice(0, 8);
  } catch (e) {
    searchResults.value = [];
  } finally {
    searching.value = false;
  }
}

async function selectStock(symbol) {
  selectedStock.value = symbol;
  loadingStock.value = true;
  try {
    const [quote, historical, fundamentals] = await Promise.allSettled([
      fetchQuote(symbol),
      fetchHistorical(symbol, chartRange.value),
      fetchFundamentals(symbol)
    ]);
    stockData.value = {
      quote: quote.status === 'fulfilled' ? quote.value : null,
      fundamentals: fundamentals.status === 'fulfilled' ? fundamentals.value : null
    };
    chartData.value = historical.status === 'fulfilled' ? historical.value?.data : null;
  } catch (e) {
    console.error('Error loading stock:', e);
  } finally {
    loadingStock.value = false;
  }
}

async function changeRange(range) {
  chartRange.value = range;
  if (selectedStock.value) {
    try {
      const historical = await fetchHistorical(selectedStock.value, range);
      chartData.value = historical?.data || null;
    } catch (e) {}
  }
}

// Watchlist CRUD
function createList() {
  const name = newListName.value.trim();
  if (!name) return;

  const lists = [...watchlists.value, { id: Date.now().toString(), name, symbols: [] }];
  updateState({ watchlists: lists });
  newListName.value = '';
  showNewList.value = false;
}

function deleteList(id) {
  updateState({ watchlists: watchlists.value.filter((l) => l.id !== id) });
}

function addSymbol(listId) {
  const d = symbolForm.value;
  if (!d.symbol) return;

  const lists = watchlists.value.map((l) => {
    if (l.id !== listId) return l;
    if (l.symbols.some((s) => s.symbol === d.symbol.toUpperCase().trim())) return l;
    return {
      ...l,
      symbols: [...l.symbols, {
        symbol: d.symbol.toUpperCase().trim(),
        quickEntry: d.quickEntry ? parseFloat(d.quickEntry) : null,
        swingEntry: d.swingEntry ? parseFloat(d.swingEntry) : null,
        loadTheBoat: d.loadTheBoat ? parseFloat(d.loadTheBoat) : null
      }]
    };
  });

  updateState({ watchlists: lists });
  symbolForm.value = { symbol: '', quickEntry: '', swingEntry: '', loadTheBoat: '' };
  addingToList.value = null;
}

function removeSymbol(listId, symbol) {
  const lists = watchlists.value.map((l) => {
    if (l.id !== listId) return l;
    return { ...l, symbols: l.symbols.filter((s) => s.symbol !== symbol) };
  });
  updateState({ watchlists: lists });
}

export function Markets() {
  // Stock detail view
  if (selectedStock.value) {
    const sd = stockData.value;
    const q = sd?.quote;
    const f = sd?.fundamentals;

    return (
      <div>
        <button class="btn btn-ghost btn-sm mb-md" onClick={() => { selectedStock.value = null; stockData.value = null; chartData.value = null; }}>
          Back to Research
        </button>

        {loadingStock.value ? (
          <div class="flex items-center gap-sm"><div class="spinner" /> <span class="text-sm text-muted">Loading...</span></div>
        ) : (
          <>
            <div class="flex items-center justify-between mb-md">
              <div>
                <h1 class="page-title">{selectedStock.value}</h1>
                {q && <p class="page-subtitle" style={{ marginBottom: 0 }}>{q.exchange} - {q.currency}</p>}
              </div>
              {q && (
                <div class="text-right">
                  <div class="value-large">${q.price?.toFixed(2)}</div>
                  <div class={q.change >= 0 ? 'gain' : 'loss'}>
                    {q.change >= 0 ? '+' : ''}{q.change?.toFixed(2)} ({q.pctChange?.toFixed(2)}%)
                  </div>
                </div>
              )}
            </div>

            {/* Chart */}
            <div class="card">
              <div class="card-header">
                <span class="card-title">Price Chart</span>
                <div class="flex gap-xs">
                  {['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y'].map((r) => (
                    <button
                      key={r}
                      class={`btn btn-sm ${chartRange.value === r ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ padding: '4px 8px', minHeight: '28px' }}
                      onClick={() => changeRange(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              {chartData.value && chartData.value.length > 0 ? (
                <ChartContainer data={chartData.value} type="candlestick" height={350} />
              ) : (
                <div class="empty-state" style={{ minHeight: '200px' }}><p>No chart data available</p></div>
              )}
            </div>

            {/* Analysis modes */}
            <div class="card">
              <div class="card-header">
                <span class="card-title">Run Analysis</span>
              </div>
              <div class="mode-grid">
                {[
                  { label: 'DCF Valuation', id: 'morgan-dcf' },
                  { label: 'Earnings Preview', id: 'jpmorgan-earnings' },
                  { label: 'Technical Analysis', id: 'citadel-technical' },
                  { label: 'Competitive Edge', id: 'bain-competitive' },
                  { label: 'Pattern Finder', id: 'rentech-patterns' }
                ].map((mode) => (
                  <button key={mode.id} class="mode-btn" onClick={() => { activeMode.value = mode.id; setTab(3); }}>
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fundamentals */}
            {f && (
              <div class="card">
                <div class="card-header">
                  <span class="card-title">Fundamentals</span>
                </div>
                <div class="flex gap-md" style={{ flexWrap: 'wrap' }}>
                  {[
                    { label: 'P/E Ratio', value: f.pe?.toFixed(1) },
                    { label: 'PEG Ratio', value: f.pegRatio?.toFixed(2) },
                    { label: 'Profit Margin', value: f.profitMargin != null ? `${(f.profitMargin * 100).toFixed(1)}%` : null },
                    { label: 'Operating Margin', value: f.operatingMargin != null ? `${(f.operatingMargin * 100).toFixed(1)}%` : null },
                    { label: 'ROA', value: f.returnOnAssets != null ? `${(f.returnOnAssets * 100).toFixed(1)}%` : null },
                    { label: 'ROE', value: f.returnOnEquity != null ? `${(f.returnOnEquity * 100).toFixed(1)}%` : null },
                    { label: 'Revenue Growth', value: f.revenueGrowth != null ? `${(f.revenueGrowth * 100).toFixed(1)}%` : null },
                    { label: 'Debt/Equity', value: f.debtToEquity?.toFixed(1) },
                    { label: 'Dividend Yield', value: f.dividendYield != null ? `${(f.dividendYield * 100).toFixed(2)}%` : null },
                    { label: 'Beta', value: f.beta?.toFixed(2) },
                    { label: 'Analyst Target', value: f.targetMeanPrice ? `$${f.targetMeanPrice.toFixed(2)}` : null },
                    { label: 'Recommendation', value: f.recommendation }
                  ].map((item) => (
                    <div key={item.label} style={{ flex: '1 1 120px' }}>
                      <div class="text-xs text-muted">{item.label}</div>
                      <div class="value-small">{item.value || '--'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Entry Points */}
            <div class="card">
              <div class="card-header">
                <span class="card-title">Entry Points</span>
              </div>
              <div class="flex gap-md" style={{ flexWrap: 'wrap' }}>
                {[
                  { label: 'Quick Entry', desc: 'Current support + EMA alignment' },
                  { label: 'Swing Trade', desc: 'Fibonacci 38.2% retracement' },
                  { label: 'Load the Boat', desc: 'Fibonacci 61.8% or major support' }
                ].map((ep) => (
                  <div key={ep.label} style={{ flex: '1 1 100px' }}>
                    <div class="text-xs text-muted">{ep.label}</div>
                    <div class="value-small neutral">Phase 3</div>
                    <div class="text-xs text-muted">{ep.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Main research view
  const lists = watchlists.value;

  return (
    <div>
      <h1 class="page-title">Research</h1>
      <p class="page-subtitle">Search stocks and manage watchlists</p>

      {/* Search */}
      <div class="mb-lg" style={{ position: 'relative' }}>
        <input
          class="input"
          type="text"
          placeholder="Search by ticker or company name..."
          value={searchQuery.value}
          onInput={(e) => {
            searchQuery.value = e.target.value;
            if (searchTimer) clearTimeout(searchTimer);
            searchTimer = setTimeout(() => doSearch(e.target.value), 300);
          }}
        />
        {searching.value && <div class="spinner" style={{ position: 'absolute', right: '12px', top: '12px' }} />}
        {searchResults.value.length > 0 && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', marginTop: '4px', maxHeight: '300px', overflowY: 'auto' }}>
            {searchResults.value.map((r) => (
              <div
                key={r.symbol}
                style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                onClick={() => { selectStock(r.symbol); searchResults.value = []; searchQuery.value = ''; }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontWeight: 600 }}>{r.symbol}</span>
                <span class="text-sm text-muted" style={{ marginLeft: '8px' }}>{r.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Watchlists */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Your Watchlists</span>
          <button class="btn btn-primary btn-sm" onClick={() => { showNewList.value = !showNewList.value; }}>
            {showNewList.value ? 'Cancel' : '+ New List'}
          </button>
        </div>

        {showNewList.value && (
          <div class="flex gap-sm items-center" style={{ marginBottom: '12px' }}>
            <input class="input" style={{ flex: '1' }} type="text" placeholder="Watchlist name..." value={newListName.value}
              onInput={(e) => { newListName.value = e.target.value; }}
              onKeyDown={(e) => { if (e.key === 'Enter') createList(); }} />
            <button class="btn btn-primary btn-sm" onClick={createList}>Create</button>
          </div>
        )}

        {lists.length === 0 ? (
          <div class="empty-state">
            <p>Create a watchlist and add stocks with quick entry, swing trade, and "load the boat" price targets.</p>
          </div>
        ) : (
          lists.map((list) => (
            <div key={list.id} class="card" style={{ background: 'var(--bg-surface)' }}>
              <div class="flex items-center justify-between mb-sm">
                <div class="card-title">{list.name} ({list.symbols.length})</div>
                <div class="flex gap-xs">
                  <button class="btn btn-ghost btn-sm" style={{ padding: '2px 8px', minHeight: 'auto' }}
                    onClick={() => { addingToList.value = addingToList.value === list.id ? null : list.id; symbolForm.value = { symbol: '', quickEntry: '', swingEntry: '', loadTheBoat: '' }; }}>
                    + Add
                  </button>
                  <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }}
                    onClick={() => deleteList(list.id)}>Delete</button>
                </div>
              </div>

              {addingToList.value === list.id && (
                <div style={{ padding: '10px', background: 'var(--bg-card)', borderRadius: 'var(--radius)', marginBottom: '10px' }}>
                  <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
                    <input class="input" style={{ flex: '1 1 80px' }} type="text" placeholder="Symbol" value={symbolForm.value.symbol}
                      onInput={(e) => { symbolForm.value = { ...symbolForm.value, symbol: e.target.value }; }} />
                    <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Quick Entry $" step="0.01" value={symbolForm.value.quickEntry}
                      onInput={(e) => { symbolForm.value = { ...symbolForm.value, quickEntry: e.target.value }; }} />
                    <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Swing $" step="0.01" value={symbolForm.value.swingEntry}
                      onInput={(e) => { symbolForm.value = { ...symbolForm.value, swingEntry: e.target.value }; }} />
                    <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Load Boat $" step="0.01" value={symbolForm.value.loadTheBoat}
                      onInput={(e) => { symbolForm.value = { ...symbolForm.value, loadTheBoat: e.target.value }; }} />
                  </div>
                  <button class="btn btn-primary btn-sm" onClick={() => addSymbol(list.id)}>Add to List</button>
                </div>
              )}

              {list.symbols.length === 0 ? (
                <p class="text-sm text-muted">No stocks in this list yet.</p>
              ) : (
                <div class="table-scroll">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Quick Entry</th>
                        <th>Swing</th>
                        <th>Load the Boat</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.symbols.map((s) => (
                        <tr key={s.symbol}>
                          <td style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--accent-green)' }}
                            onClick={() => selectStock(s.symbol)}>{s.symbol}</td>
                          <td>{s.quickEntry != null ? `$${s.quickEntry.toFixed(2)}` : '--'}</td>
                          <td>{s.swingEntry != null ? `$${s.swingEntry.toFixed(2)}` : '--'}</td>
                          <td>{s.loadTheBoat != null ? `$${s.loadTheBoat.toFixed(2)}` : '--'}</td>
                          <td>
                            <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }}
                              onClick={() => removeSymbol(list.id, s.symbol)}>X</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
