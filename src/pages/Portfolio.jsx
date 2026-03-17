import { signal } from '@preact/signals';
import { portfolio, cache, setTab, updateState } from '../state/store';
import { activeMode } from './Advisor';
import { PieChart } from '../components/PieChart';

const showAddForm = signal(false);
const formData = signal({ symbol: '', shares: '', avgCost: '', sector: '' });
const editingId = signal(null);
const showImport = signal(false);
const csvPreview = signal([]);
const importMode = signal('merge');

function addHolding() {
  const d = formData.value;
  if (!d.symbol || !d.shares || !d.avgCost) return;

  const p = portfolio.value;
  const newHolding = {
    id: editingId.value || Date.now().toString(),
    symbol: d.symbol.toUpperCase().trim(),
    shares: parseFloat(d.shares),
    avgCost: parseFloat(d.avgCost),
    sector: d.sector || 'Other',
    dateAdded: new Date().toISOString().slice(0, 10)
  };

  let holdings;
  if (editingId.value) {
    holdings = p.holdings.map((h) => h.id === editingId.value ? newHolding : h);
  } else {
    holdings = [...p.holdings, newHolding];
  }

  updateState({ portfolio: { ...p, holdings } });
  formData.value = { symbol: '', shares: '', avgCost: '', sector: '' };
  showAddForm.value = false;
  editingId.value = null;
}

function removeHolding(id) {
  const p = portfolio.value;
  updateState({ portfolio: { ...p, holdings: p.holdings.filter((h) => h.id !== id) } });
}

function editHolding(h) {
  formData.value = { symbol: h.symbol, shares: h.shares.toString(), avgCost: h.avgCost.toString(), sector: h.sector || '' };
  editingId.value = h.id;
  showAddForm.value = true;
}

function parseFidelityCSV(text) {
  const lines = text.split(/\r?\n/);
  let headerIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('Symbol') && lines[i].includes('Quantity') && lines[i].includes('Cost Basis Per Share')) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) return [];

  function parseCSVRow(row) {
    const fields = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (inQuotes) {
        if (ch === '"' && row[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          fields.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
    }
    fields.push(current.trim());
    return fields;
  }

  const headers = parseCSVRow(lines[headerIdx]);
  const symbolIdx = headers.indexOf('Symbol');
  const qtyIdx = headers.indexOf('Quantity');
  const costIdx = headers.indexOf('Cost Basis Per Share');
  if (symbolIdx === -1 || qtyIdx === -1 || costIdx === -1) return [];

  const results = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const fields = parseCSVRow(line);
    const symbol = (fields[symbolIdx] || '').trim();
    const qtyRaw = (fields[qtyIdx] || '').replace(/[$,]/g, '');
    const costRaw = (fields[costIdx] || '').replace(/[$,]/g, '');
    const shares = parseFloat(qtyRaw);
    const avgCost = parseFloat(costRaw);
    if (!symbol || symbol.includes('**') || isNaN(shares) || shares === 0 || isNaN(avgCost)) continue;
    results.push({ symbol: symbol.toUpperCase(), shares, avgCost, sector: 'Other' });
  }
  return results;
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    csvPreview.value = parseFidelityCSV(e.target.result);
  };
  reader.readAsText(file);
}

function confirmImport() {
  const p = portfolio.value;
  const today = new Date().toISOString().slice(0, 10);
  const incoming = csvPreview.value.map((h, i) => ({
    id: Date.now().toString() + i,
    symbol: h.symbol,
    shares: h.shares,
    avgCost: h.avgCost,
    sector: h.sector,
    dateAdded: today
  }));

  let holdings;
  if (importMode.value === 'replace') {
    holdings = incoming;
  } else {
    const existing = [...p.holdings];
    const symbolMap = {};
    existing.forEach((h, i) => { symbolMap[h.symbol] = i; });
    incoming.forEach((h) => {
      if (symbolMap[h.symbol] !== undefined) {
        const idx = symbolMap[h.symbol];
        existing[idx] = { ...existing[idx], shares: h.shares, avgCost: h.avgCost };
      } else {
        existing.push(h);
      }
    });
    holdings = existing;
  }

  updateState({ portfolio: { ...p, holdings } });
  csvPreview.value = [];
  showImport.value = false;
}

export function Portfolio() {
  const p = portfolio.value;
  const quotes = cache.value.quotes;
  const totalValue = p.holdings.reduce((sum, h) => {
    const q = quotes[h.symbol];
    return sum + (q ? q.price * h.shares : h.avgCost * h.shares);
  }, 0) + p.cashBalance;

  const totalInvested = p.holdings.reduce((sum, h) => sum + h.avgCost * h.shares, 0);
  const totalPL = totalValue - totalInvested - p.cashBalance;

  // Allocation data for pie chart
  const allocData = p.holdings.map((h) => {
    const q = quotes[h.symbol];
    return q ? q.price * h.shares : h.avgCost * h.shares;
  });
  const allocLabels = p.holdings.map((h) => h.symbol);

  return (
    <div>
      <h1 class="page-title">Portfolio</h1>
      <p class="page-subtitle">Track your holdings and allocation</p>

      {/* Total Value */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Total Value</span>
          <button class="mode-btn" style={{ marginBottom: 0 }} onClick={() => { activeMode.value = 'bridgewater-risk'; setTab(3); }}>
            Analyze
          </button>
        </div>
        <div class="value-large">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        {totalInvested > 0 && (
          <div class={`text-sm mt-xs ${totalPL >= 0 ? 'gain' : 'loss'}`}>
            {totalPL >= 0 ? '+' : ''}${totalPL.toFixed(2)} ({((totalPL / totalInvested) * 100).toFixed(1)}%)
          </div>
        )}
      </div>

      {/* Portfolio Analysis Modes */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Portfolio Analysis</span>
        </div>
        <div class="mode-grid">
          {[
            { label: 'Risk Analysis', id: 'bridgewater-risk' },
            { label: 'Portfolio Construction', id: 'blackrock-portfolio' },
            { label: 'Dividend Strategy', id: 'harvard-dividend' }
          ].map((mode) => (
            <button key={mode.id} class="mode-btn" onClick={() => { activeMode.value = mode.id; setTab(3); }}>
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Holdings */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Holdings ({p.holdings.length})</span>
          <div class="flex gap-xs">
            <button class="btn btn-ghost btn-sm" onClick={() => {
              showImport.value = !showImport.value;
              if (!showImport.value) csvPreview.value = [];
            }}>
              Import CSV
            </button>
            <button class="btn btn-primary btn-sm" onClick={() => {
              formData.value = { symbol: '', shares: '', avgCost: '', sector: '' };
              editingId.value = null;
              showAddForm.value = !showAddForm.value;
            }}>
              {showAddForm.value ? 'Cancel' : '+ Add'}
            </button>
          </div>
        </div>

        {/* CSV Import Panel */}
        {showImport.value && (
          <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', marginBottom: '12px' }}>
            <input type="file" accept=".csv" onChange={handleFileSelect} style={{ marginBottom: '8px', width: '100%' }} />
            {csvPreview.value.length > 0 ? (
              <div>
                <div class="table-scroll" style={{ maxHeight: '200px', overflow: 'auto', marginBottom: '8px' }}>
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Shares</th>
                        <th>Avg Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {csvPreview.value.map((h, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{h.symbol}</td>
                          <td>{h.shares}</td>
                          <td>${h.avgCost.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div class="flex gap-sm items-center mb-sm">
                  <label class="flex gap-xs items-center" style={{ cursor: 'pointer' }}>
                    <input type="radio" name="importMode" checked={importMode.value === 'merge'} onChange={() => { importMode.value = 'merge'; }} />
                    <span class="text-sm">Merge</span>
                  </label>
                  <label class="flex gap-xs items-center" style={{ cursor: 'pointer' }}>
                    <input type="radio" name="importMode" checked={importMode.value === 'replace'} onChange={() => { importMode.value = 'replace'; }} />
                    <span class="text-sm">Replace All</span>
                  </label>
                </div>
                <div class="flex gap-sm">
                  <button class="btn btn-primary btn-sm" onClick={confirmImport}>
                    Import {csvPreview.value.length} Holdings
                  </button>
                  <button class="btn btn-ghost btn-sm" onClick={() => { csvPreview.value = []; showImport.value = false; }}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : csvPreview.value.length === 0 && (
              <p class="text-sm" style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>No valid holdings found in file</p>
            )}
          </div>
        )}

        {/* Add/Edit Form */}
        {showAddForm.value && (
          <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', marginBottom: '12px' }}>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '1 1 80px' }} type="text" placeholder="Symbol" value={formData.value.symbol}
                onInput={(e) => { formData.value = { ...formData.value, symbol: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Shares" value={formData.value.shares}
                onInput={(e) => { formData.value = { ...formData.value, shares: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Avg Cost" step="0.01" value={formData.value.avgCost}
                onInput={(e) => { formData.value = { ...formData.value, avgCost: e.target.value }; }} />
            </div>
            <div class="flex gap-sm items-center">
              <select class="input" style={{ flex: '1' }} value={formData.value.sector}
                onChange={(e) => { formData.value = { ...formData.value, sector: e.target.value }; }}>
                <option value="">Sector</option>
                {['Technology', 'Healthcare', 'Financials', 'Consumer', 'Energy', 'Industrials', 'Real Estate', 'Utilities', 'Materials', 'ETF/Index', 'Other'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button class="btn btn-primary btn-sm" onClick={addHolding}>
                {editingId.value ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        )}

        {p.holdings.length === 0 ? (
          <div class="empty-state">
            <p>No holdings yet. Add your first position to start tracking.</p>
          </div>
        ) : (
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Shares</th>
                  <th>Avg Cost</th>
                  <th>Value</th>
                  <th>P/L</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {p.holdings.map((h) => {
                  const quote = quotes[h.symbol];
                  const currentPrice = quote ? quote.price : h.avgCost;
                  const value = currentPrice * h.shares;
                  const pl = (currentPrice - h.avgCost) * h.shares;
                  const plPct = h.avgCost > 0 ? ((currentPrice - h.avgCost) / h.avgCost) * 100 : 0;
                  return (
                    <tr key={h.id}>
                      <td style={{ fontWeight: 600 }}>{h.symbol}</td>
                      <td>{h.shares}</td>
                      <td>${h.avgCost.toFixed(2)}</td>
                      <td>${value.toFixed(2)}</td>
                      <td class={pl >= 0 ? 'gain' : 'loss'}>
                        {pl >= 0 ? '+' : ''}{pl.toFixed(2)} ({plPct.toFixed(1)}%)
                      </td>
                      <td>
                        <div class="flex gap-xs">
                          <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto' }} onClick={() => editHolding(h)}>Edit</button>
                          <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }} onClick={() => removeHolding(h.id)}>X</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Allocation Chart */}
      {p.holdings.length > 0 && (
        <div class="card">
          <div class="card-header">
            <span class="card-title">Asset Allocation</span>
          </div>
          <PieChart data={allocData} labels={allocLabels} height={250} />
        </div>
      )}
    </div>
  );
}
