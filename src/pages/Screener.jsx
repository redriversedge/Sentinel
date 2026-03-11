export function Screener() {
  return (
    <div>
      <h1 class="page-title">Stock Screener</h1>
      <p class="page-subtitle">Goldman Sachs-grade stock screening with Dunlap fundamentals</p>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Screening Criteria</span>
        </div>
        <div class="flex gap-sm" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Min Revenue Growth (YoY)</label>
            <input class="input" type="number" placeholder="10%" />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Min Profit Margin</label>
            <input class="input" type="number" placeholder="15%" />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Min ROA</label>
            <input class="input" type="number" placeholder="8%" />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Max P/E Ratio</label>
            <input class="input" type="number" placeholder="35" />
          </div>
        </div>
        <div class="flex gap-sm mt-lg">
          <button class="btn btn-primary">Screen Stocks</button>
          <button class="mode-btn">Run Goldman Sachs AI Analysis</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Results</span>
        </div>
        <div class="empty-state">
          <p>Set your criteria and run the screener. Full data integration coming in Phase 3.</p>
        </div>
      </div>
    </div>
  );
}
