import { signal } from '@preact/signals';
import { realEstate, updateState } from '../state/store';

const showForm = signal(false);
const editingId = signal(null);
const formData = signal({ address: '', type: '4-family', purchasePrice: '', currentValue: '', monthlyRent: '', monthlyExpenses: '', mortgageBalance: '' });

function saveProperty() {
  const d = formData.value;
  if (!d.address || !d.purchasePrice) return;

  const re = realEstate.value;
  const prop = {
    id: editingId.value || Date.now().toString(),
    address: d.address.trim(),
    type: d.type,
    purchasePrice: parseFloat(d.purchasePrice) || 0,
    currentValue: parseFloat(d.currentValue) || parseFloat(d.purchasePrice) || 0,
    monthlyRent: parseFloat(d.monthlyRent) || 0,
    monthlyExpenses: parseFloat(d.monthlyExpenses) || 0,
    mortgageBalance: parseFloat(d.mortgageBalance) || 0
  };

  let properties;
  if (editingId.value) {
    properties = re.properties.map((p) => p.id === editingId.value ? prop : p);
  } else {
    properties = [...re.properties, prop];
  }

  updateState({ realEstate: { ...re, properties, goal421: { ...re.goal421, current: properties.length } } });
  formData.value = { address: '', type: '4-family', purchasePrice: '', currentValue: '', monthlyRent: '', monthlyExpenses: '', mortgageBalance: '' };
  showForm.value = false;
  editingId.value = null;
}

function editProperty(p) {
  formData.value = {
    address: p.address, type: p.type,
    purchasePrice: p.purchasePrice.toString(), currentValue: p.currentValue.toString(),
    monthlyRent: p.monthlyRent.toString(), monthlyExpenses: p.monthlyExpenses.toString(),
    mortgageBalance: p.mortgageBalance.toString()
  };
  editingId.value = p.id;
  showForm.value = true;
}

function removeProperty(id) {
  const re = realEstate.value;
  const properties = re.properties.filter((p) => p.id !== id);
  updateState({ realEstate: { ...re, properties, goal421: { ...re.goal421, current: properties.length } } });
}

export function RealEstate() {
  const re = realEstate.value;
  const totalProperties = re.properties.length;
  const totalCashFlow = re.properties.reduce((sum, p) => sum + (p.monthlyRent - p.monthlyExpenses), 0);
  const totalValue = re.properties.reduce((s, p) => s + p.currentValue, 0);
  const totalEquity = re.properties.reduce((s, p) => s + (p.currentValue - p.mortgageBalance), 0);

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
          <div style={{ width: `${Math.min((totalProperties / re.goal421.target) * 100, 100)}%`, height: '100%', background: 'var(--accent-green)', borderRadius: '4px', transition: 'width 0.3s' }} />
        </div>
        <div class="flex gap-md mt-md" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 100px' }}>
            <div class="text-xs text-muted">Monthly Cash Flow</div>
            <div class={`value-medium ${totalCashFlow >= 0 ? 'gain' : 'loss'}`}>
              ${totalCashFlow.toLocaleString()}
            </div>
          </div>
          <div style={{ flex: '1 1 100px' }}>
            <div class="text-xs text-muted">Total Value</div>
            <div class="value-medium">${totalValue.toLocaleString()}</div>
          </div>
          <div style={{ flex: '1 1 100px' }}>
            <div class="text-xs text-muted">Total Equity</div>
            <div class="value-medium gain">${totalEquity.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Properties</span>
          <button class="btn btn-primary btn-sm" onClick={() => {
            formData.value = { address: '', type: '4-family', purchasePrice: '', currentValue: '', monthlyRent: '', monthlyExpenses: '', mortgageBalance: '' };
            editingId.value = null;
            showForm.value = !showForm.value;
          }}>
            {showForm.value ? 'Cancel' : '+ Add Property'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm.value && (
          <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', marginBottom: '12px' }}>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '2 1 160px' }} type="text" placeholder="Address" value={formData.value.address}
                onInput={(e) => { formData.value = { ...formData.value, address: e.target.value }; }} />
              <select class="input" style={{ flex: '1 1 100px' }} value={formData.value.type}
                onChange={(e) => { formData.value = { ...formData.value, type: e.target.value }; }}>
                <option value="4-family">4-Family</option>
                <option value="3-family">3-Family</option>
                <option value="2-family">2-Family</option>
                <option value="single-family">Single Family</option>
                <option value="condo">Condo</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '1 1 100px' }} type="number" placeholder="Purchase Price" value={formData.value.purchasePrice}
                onInput={(e) => { formData.value = { ...formData.value, purchasePrice: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 100px' }} type="number" placeholder="Current Value" value={formData.value.currentValue}
                onInput={(e) => { formData.value = { ...formData.value, currentValue: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 100px' }} type="number" placeholder="Mortgage Balance" value={formData.value.mortgageBalance}
                onInput={(e) => { formData.value = { ...formData.value, mortgageBalance: e.target.value }; }} />
            </div>
            <div class="flex gap-sm items-center">
              <input class="input" style={{ flex: '1' }} type="number" placeholder="Monthly Rent" value={formData.value.monthlyRent}
                onInput={(e) => { formData.value = { ...formData.value, monthlyRent: e.target.value }; }} />
              <input class="input" style={{ flex: '1' }} type="number" placeholder="Monthly Expenses" value={formData.value.monthlyExpenses}
                onInput={(e) => { formData.value = { ...formData.value, monthlyExpenses: e.target.value }; }} />
              <button class="btn btn-primary btn-sm" onClick={saveProperty}>
                {editingId.value ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        )}

        {re.properties.length === 0 ? (
          <div class="empty-state">
            <p>
              The 4-3-2-1 method: Start with 4-family properties, build to 10 properties total.
              Owning 10 properties traditionally makes you a real estate millionaire.
            </p>
          </div>
        ) : (
          re.properties.map((p) => {
            const cashFlow = p.monthlyRent - p.monthlyExpenses;
            const equity = p.currentValue - p.mortgageBalance;
            return (
              <div key={p.id} class="card" style={{ background: 'var(--bg-surface)' }}>
                <div class="flex items-center justify-between mb-xs">
                  <div class="card-title">{p.address}</div>
                  <div class="flex gap-xs">
                    <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto' }} onClick={() => editProperty(p)}>Edit</button>
                    <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }} onClick={() => removeProperty(p.id)}>X</button>
                  </div>
                </div>
                <div class="text-xs text-muted mb-sm">{p.type}</div>
                <div class="flex gap-md" style={{ flexWrap: 'wrap' }}>
                  <div><span class="text-xs text-muted">Value: </span><span class="value-small">${p.currentValue.toLocaleString()}</span></div>
                  <div><span class="text-xs text-muted">Equity: </span><span class="value-small gain">${equity.toLocaleString()}</span></div>
                  <div><span class="text-xs text-muted">Rent: </span><span class="value-small gain">${p.monthlyRent.toLocaleString()}</span></div>
                  <div><span class="text-xs text-muted">Expenses: </span><span class="value-small loss">${p.monthlyExpenses.toLocaleString()}</span></div>
                  <div><span class="text-xs text-muted">Cash Flow: </span><span class={`value-small ${cashFlow >= 0 ? 'gain' : 'loss'}`}>${cashFlow.toLocaleString()}/mo</span></div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
