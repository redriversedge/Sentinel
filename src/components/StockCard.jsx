export function StockCard({ symbol, name, price, change, pctChange, onClick }) {
  const isPositive = change >= 0;

  return (
    <div class="card" style={{ cursor: onClick ? 'pointer' : 'default', marginBottom: '8px' }} onClick={onClick}>
      <div class="flex items-center justify-between">
        <div>
          <div style={{ fontWeight: 600, fontSize: 'var(--font-md)' }}>{symbol}</div>
          {name && <div class="text-xs text-muted truncate" style={{ maxWidth: '180px' }}>{name}</div>}
        </div>
        <div class="text-right">
          <div class="value-small" style={{ color: 'var(--text-primary)' }}>
            {price != null ? `$${price.toFixed(2)}` : '--'}
          </div>
          <div class={`text-xs ${isPositive ? 'gain' : 'loss'}`}>
            {change != null ? `${isPositive ? '+' : ''}${change.toFixed(2)} (${pctChange?.toFixed(2)}%)` : '--'}
          </div>
        </div>
      </div>
    </div>
  );
}
