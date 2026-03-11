export function StockDetail({ symbol, onBack }) {
  return (
    <div>
      <button class="btn btn-ghost btn-sm mb-md" onClick={onBack}>Back to Markets</button>
      <h1 class="page-title">{symbol || 'Stock Detail'}</h1>
      <p class="page-subtitle">Full analysis and charting</p>

      {/* Chart area */}
      <div class="card" style={{ minHeight: '300px' }}>
        <div class="card-header">
          <span class="card-title">Price Chart</span>
        </div>
        <div id="stock-chart" class="empty-state">
          <p>Interactive chart coming in Phase 2</p>
        </div>
      </div>

      {/* Analysis modes */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Run Analysis</span>
        </div>
        <div class="mode-grid">
          {['DCF Valuation', 'Earnings Preview', 'Technical Analysis', 'Competitive Analysis', 'Pattern Finder'].map((mode) => (
            <button key={mode} class="mode-btn">{mode}</button>
          ))}
        </div>
      </div>

      {/* Fundamentals */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Fundamentals</span>
        </div>
        <p class="text-sm text-muted">Fundamental data coming in Phase 3.</p>
      </div>

      {/* Entry Points */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Entry Points (Dunlap Method)</span>
        </div>
        <div class="flex gap-md" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 100px' }}>
            <div class="text-xs text-muted">Quick Entry</div>
            <div class="value-small neutral">--</div>
          </div>
          <div style={{ flex: '1 1 100px' }}>
            <div class="text-xs text-muted">Swing Trade</div>
            <div class="value-small neutral">--</div>
          </div>
          <div style={{ flex: '1 1 100px' }}>
            <div class="text-xs text-muted">Load the Boat</div>
            <div class="value-small neutral">--</div>
          </div>
        </div>
      </div>
    </div>
  );
}
