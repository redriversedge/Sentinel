import { portfolio, cache } from '../state/store';

export function Portfolio() {
  const p = portfolio.value;
  const totalValue = p.holdings.reduce((sum, h) => {
    const quote = cache.value.quotes[h.symbol];
    return sum + (quote ? quote.price * h.shares : h.avgCost * h.shares);
  }, 0) + p.cashBalance;

  return (
    <div>
      <h1 class="page-title">Portfolio</h1>
      <p class="page-subtitle">Track your holdings and allocation</p>

      {/* Total Value */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Total Value</span>
          <div class="mode-grid" style={{ marginBottom: 0 }}>
            <button class="mode-btn">Analyze Portfolio</button>
          </div>
        </div>
        <div class="value-large">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
      </div>

      {/* Portfolio Analysis Modes */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Portfolio Analysis</span>
        </div>
        <div class="mode-grid">
          {['Risk Analysis', 'Portfolio Construction', 'Dividend Strategy'].map((mode) => (
            <button key={mode} class="mode-btn">{mode}</button>
          ))}
        </div>
      </div>

      {/* Holdings */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Holdings</span>
          <button class="btn btn-primary btn-sm">+ Add</button>
        </div>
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
                </tr>
              </thead>
              <tbody>
                {p.holdings.map((h) => {
                  const quote = cache.value.quotes[h.symbol];
                  const currentPrice = quote ? quote.price : h.avgCost;
                  const value = currentPrice * h.shares;
                  const pl = (currentPrice - h.avgCost) * h.shares;
                  const plPct = h.avgCost > 0 ? ((currentPrice - h.avgCost) / h.avgCost) * 100 : 0;
                  return (
                    <tr key={h.id}>
                      <td>{h.symbol}</td>
                      <td>{h.shares}</td>
                      <td>${h.avgCost.toFixed(2)}</td>
                      <td>${value.toFixed(2)}</td>
                      <td class={pl >= 0 ? 'gain' : 'loss'}>
                        {pl >= 0 ? '+' : ''}{pl.toFixed(2)} ({plPct.toFixed(1)}%)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Allocation */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Asset Allocation</span>
        </div>
        <div id="allocation-chart" class="empty-state" style={{ minHeight: '150px' }}>
          <p>Allocation chart coming in Phase 2</p>
        </div>
      </div>
    </div>
  );
}
