import { signal } from '@preact/signals';
import { state, updateState } from '../state/store';

const showForm = signal(false);
const formData = signal({ name: '', relationship: 'family', notes: '' });

function addMentee() {
  const d = formData.value;
  if (!d.name.trim()) return;

  const mentees = [...state.value.community.mentees, {
    id: Date.now().toString(),
    name: d.name.trim(),
    relationship: d.relationship,
    notes: d.notes,
    startDate: new Date().toISOString().slice(0, 10),
    checkIns: []
  }];

  updateState({ community: { mentees } });
  formData.value = { name: '', relationship: 'family', notes: '' };
  showForm.value = false;
}

function addCheckIn(id) {
  const mentees = state.value.community.mentees.map((m) => {
    if (m.id !== id) return m;
    return { ...m, checkIns: [...(m.checkIns || []), { date: new Date().toISOString().slice(0, 10) }] };
  });
  updateState({ community: { mentees } });
}

function removeMentee(id) {
  const mentees = state.value.community.mentees.filter((m) => m.id !== id);
  updateState({ community: { mentees } });
}

export function HelperTracker() {
  const mentees = state.value.community.mentees;
  const groups = [
    { label: 'Family', key: 'family', target: 5 },
    { label: 'Friends', key: 'friend', target: 5 },
    { label: 'Coworkers', key: 'coworker', target: 5 },
    { label: 'Community', key: 'community', target: 5 }
  ];
  const totalHelped = mentees.length;

  return (
    <div>
      <h1 class="page-title">Helper Tracker</h1>
      <p class="page-subtitle">Dunlap Step 7: Help 5 family, 5 friends, 5 coworkers, 5 community members invest</p>

      <div class="flex gap-sm mb-lg" style={{ flexWrap: 'wrap' }}>
        {groups.map((g) => {
          const count = mentees.filter((m) => m.relationship === g.key).length;
          return (
            <div key={g.key} class="card" style={{ flex: '1 1 100px', marginBottom: 0 }}>
              <div class="text-xs text-muted">{g.label}</div>
              <div class={`value-medium ${count >= g.target ? 'gain' : ''}`}>{count}/{g.target}</div>
              <div style={{ background: 'var(--bg-input)', borderRadius: '2px', height: '4px', marginTop: '4px' }}>
                <div style={{ width: `${Math.min((count / g.target) * 100, 100)}%`, height: '100%', background: count >= g.target ? 'var(--accent-green)' : 'var(--accent-blue)', borderRadius: '2px' }} />
              </div>
            </div>
          );
        })}
      </div>

      {totalHelped >= 20 && (
        <div class="card" style={{ borderLeft: '3px solid var(--accent-green)' }}>
          <p class="text-sm gain" style={{ fontWeight: 600 }}>Step 7 complete. You've helped 20 people start their investing journey. This is mastery.</p>
        </div>
      )}

      <div class="card">
        <div class="card-header">
          <span class="card-title">People You're Helping ({totalHelped}/20)</span>
          <button class="btn btn-primary btn-sm" onClick={() => { showForm.value = !showForm.value; }}>
            {showForm.value ? 'Cancel' : '+ Add Person'}
          </button>
        </div>

        {showForm.value && (
          <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', marginBottom: '12px' }}>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '2 1 140px' }} type="text" placeholder="Name" value={formData.value.name}
                onInput={(e) => { formData.value = { ...formData.value, name: e.target.value }; }} />
              <select class="input" style={{ flex: '1 1 100px' }} value={formData.value.relationship}
                onChange={(e) => { formData.value = { ...formData.value, relationship: e.target.value }; }}>
                <option value="family">Family</option>
                <option value="friend">Friend</option>
                <option value="coworker">Coworker</option>
                <option value="community">Community</option>
              </select>
            </div>
            <div class="flex gap-sm items-center">
              <input class="input" style={{ flex: '1' }} type="text" placeholder="Notes (optional)" value={formData.value.notes}
                onInput={(e) => { formData.value = { ...formData.value, notes: e.target.value }; }} />
              <button class="btn btn-primary btn-sm" onClick={addMentee}>Add</button>
            </div>
          </div>
        )}

        {mentees.length === 0 ? (
          <div class="empty-state">
            <p>Start tracking who you're helping on their investment journey. The Helper Principle is the final step to mastery.</p>
          </div>
        ) : (
          mentees.map((m) => (
            <div key={m.id} class="card" style={{ background: 'var(--bg-surface)' }}>
              <div class="flex items-center justify-between">
                <div>
                  <div class="card-title">{m.name}</div>
                  <div class="text-xs text-muted">{m.relationship} - started {m.startDate}</div>
                  {m.notes && <div class="text-xs text-muted mt-xs">{m.notes}</div>}
                </div>
                <div class="flex items-center gap-sm">
                  <span class="badge badge-blue">{m.checkIns?.length || 0} check-ins</span>
                  <button class="btn btn-ghost btn-sm" style={{ padding: '2px 8px', minHeight: 'auto' }} onClick={() => addCheckIn(m.id)}>Check In</button>
                  <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }} onClick={() => removeMentee(m.id)}>X</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
