import { signal } from '@preact/signals';
import { watchlists, updateState } from '../state/store';

const showNewList = signal(false);
const newListName = signal('');
const addingToList = signal(null);
const symbolForm = signal({ symbol: '', quickEntry: '', swingEntry: '', loadTheBoat: '' });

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

export function Watchlists() {
  const lists = watchlists.value;

  return (
    <div>
      <h1 class="page-title">Watchlists</h1>
      <p class="page-subtitle">Track stocks with Dunlap's 3 entry points</p>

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
                          <td style={{ fontWeight: 600 }}>{s.symbol}</td>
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
