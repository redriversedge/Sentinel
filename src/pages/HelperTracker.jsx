import { state } from '../state/store';

export function HelperTracker() {
  const mentees = state.value.community.mentees;

  return (
    <div>
      <h1 class="page-title">Helper Tracker</h1>
      <p class="page-subtitle">Dunlap Step 7: Help 5 family, 5 friends, 5 coworkers, 5 community members invest</p>

      <div class="flex gap-sm mb-lg" style={{ flexWrap: 'wrap' }}>
        {[
          { label: 'Family', target: 5, count: mentees.filter((m) => m.relationship === 'family').length },
          { label: 'Friends', target: 5, count: mentees.filter((m) => m.relationship === 'friend').length },
          { label: 'Coworkers', target: 5, count: mentees.filter((m) => m.relationship === 'coworker').length },
          { label: 'Community', target: 5, count: mentees.filter((m) => m.relationship === 'community').length }
        ].map((group) => (
          <div key={group.label} class="card" style={{ flex: '1 1 100px', marginBottom: 0 }}>
            <div class="text-xs text-muted">{group.label}</div>
            <div class="value-medium">{group.count}/{group.target}</div>
          </div>
        ))}
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">People You're Helping</span>
          <button class="btn btn-primary btn-sm">+ Add Person</button>
        </div>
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
                </div>
                <span class="badge badge-blue">{m.checkIns?.length || 0} check-ins</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
