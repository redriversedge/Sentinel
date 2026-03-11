import { realEstate } from '../state/store';

export function RealEstate() {
  const re = realEstate.value;
  const totalProperties = re.properties.length;
  const totalCashFlow = re.properties.reduce((sum, p) => sum + (p.monthlyRent - p.monthlyExpenses), 0);

  return (
    <div>
      <h1 class="page-title">Real Estate</h1>
      <p class="page-subtitle">Earn Your Leisure 4-3-2-1 Method</p>

      <div class="card mb-lg">
        <div class="card-header">
          <span class="card-title">4-3-2-1 Progress</span>
          <span class="badge badge-blue">{totalProperties}/{re.goal421.target} Properties</span>
        </div>
        <div style={{ background: 'var(--bg-input)', borderRadius: '4px', height: '12px', overflow: 'hidden' }}>
          <div style={{ width: `${(totalProperties / re.goal421.target) * 100}%`, height: '100%', background: 'var(--accent-green)', borderRadius: '4px' }} />
        </div>
        <div class="flex gap-md mt-md" style={{ flexWrap: 'wrap' }}>
          <div>
            <div class="text-xs text-muted">Monthly Cash Flow</div>
            <div class={`value-medium ${totalCashFlow >= 0 ? 'gain' : 'loss'}`}>
              ${totalCashFlow.toLocaleString()}
            </div>
          </div>
          <div>
            <div class="text-xs text-muted">Total Value</div>
            <div class="value-medium">
              ${re.properties.reduce((s, p) => s + p.currentValue, 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Properties</span>
          <button class="btn btn-primary btn-sm">+ Add Property</button>
        </div>
        {re.properties.length === 0 ? (
          <div class="empty-state">
            <p>
              The 4-3-2-1 method: Start with 4-family properties, build to 10 properties total.
              Owning 10 properties traditionally makes you a real estate millionaire.
            </p>
          </div>
        ) : (
          re.properties.map((p) => (
            <div key={p.id} class="card" style={{ background: 'var(--bg-surface)' }}>
              <div class="card-title">{p.address}</div>
              <div class="text-xs text-muted">{p.type}</div>
              <div class="flex gap-md mt-sm">
                <div><span class="text-xs text-muted">Rent: </span><span class="value-small gain">${p.monthlyRent}</span></div>
                <div><span class="text-xs text-muted">Expenses: </span><span class="value-small loss">${p.monthlyExpenses}</span></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
