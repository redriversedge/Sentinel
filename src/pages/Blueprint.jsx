import { signal } from '@preact/signals';
import { blueprint, updateState } from '../state/store';

const expandedStep = signal(null);
const editData = signal({});

const STEPS = [
  { num: 1, title: 'Buy One Share of One Company', desc: 'Start with a single share of a quality company you believe in.', fields: [{ key: 'symbol', label: 'Symbol', type: 'text' }, { key: 'shares', label: 'Shares', type: 'number' }, { key: 'date', label: 'Date', type: 'date' }] },
  { num: 2, title: 'Buy One Share of One Index Fund', desc: 'Add diversification with a broad market index fund (e.g., SPY, VOO, QQQ).', fields: [{ key: 'symbol', label: 'Fund Symbol', type: 'text' }, { key: 'shares', label: 'Shares', type: 'number' }, { key: 'date', label: 'Date', type: 'date' }] },
  { num: 3, title: 'Choose 3 Power Stocks', desc: 'Identify 3 stocks for your long-term focused portfolio. These are your conviction plays.', fields: [{ key: 'powerStocks.0', label: 'Power Stock 1', type: 'text' }, { key: 'powerStocks.1', label: 'Power Stock 2', type: 'text' }, { key: 'powerStocks.2', label: 'Power Stock 3', type: 'text' }] },
  { num: 4, title: 'Monthly Contributions', desc: 'Set up consistent monthly investments. Discipline is the only edge.', fields: [{ key: 'monthlyAmount', label: 'Monthly Amount ($)', type: 'number' }, { key: 'streak', label: 'Month Streak', type: 'number' }] },
  { num: 5, title: 'Swing Trade 2x/Week', desc: 'Build income through disciplined swing trading twice per week.', fields: [{ key: 'weeklyTarget', label: 'Weekly Target', type: 'number' }, { key: 'thisWeekCount', label: 'This Week', type: 'number' }] },
  { num: 6, title: 'Micro-Swing Trade 1x/Week', desc: 'Add micro-swing trades for additional income once per week.', fields: [{ key: 'weeklyTarget', label: 'Weekly Target', type: 'number' }, { key: 'thisWeekCount', label: 'This Week', type: 'number' }] },
  { num: 7, title: 'The Helper Principle', desc: 'Help 5 family, 5 friends, 5 coworkers, and 5 community members invest. Teaching is the final step to mastery.', fields: [] }
];

function getNestedValue(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

function toggleStep(num) {
  expandedStep.value = expandedStep.value === num ? null : num;
  const bp = blueprint.value;
  const stepData = bp.steps[num]?.data || {};
  editData.value = { ...stepData };
}

function markComplete(num) {
  const bp = blueprint.value;
  const isComplete = bp.steps[num]?.complete;
  const steps = { ...bp.steps, [num]: { ...bp.steps[num], complete: !isComplete } };
  updateState({ blueprint: { ...bp, steps } });
}

function saveStepData(num) {
  const bp = blueprint.value;
  const data = { ...editData.value };

  // Handle powerStocks array for step 3
  if (num === 3) {
    data.powerStocks = [data['powerStocks.0'] || '', data['powerStocks.1'] || '', data['powerStocks.2'] || ''];
    delete data['powerStocks.0'];
    delete data['powerStocks.1'];
    delete data['powerStocks.2'];
  }

  const steps = { ...bp.steps, [num]: { ...bp.steps[num], data } };
  updateState({ blueprint: { ...bp, steps } });
  expandedStep.value = null;
}

export function Blueprint() {
  const bp = blueprint.value;
  const stepsComplete = Object.values(bp.steps).filter((s) => s.complete).length;

  return (
    <div>
      <h1 class="page-title">7-Step Blueprint</h1>
      <p class="page-subtitle">Ian Dunlap's investing system. Build wealth step by step.</p>

      <div class="card mb-lg">
        <div class="flex items-center justify-between mb-sm">
          <span class="card-title">Progress</span>
          <span class="badge badge-blue">{stepsComplete}/7 Complete</span>
        </div>
        <div style={{ background: 'var(--bg-input)', borderRadius: '4px', height: '12px', overflow: 'hidden' }}>
          <div style={{ width: `${(stepsComplete / 7) * 100}%`, height: '100%', background: 'var(--accent-green)', borderRadius: '4px', transition: 'width 0.3s' }} />
        </div>
        {stepsComplete === 7 && (
          <p class="text-sm gain mt-sm" style={{ fontWeight: 600 }}>Blueprint complete. You've built the foundation. Stay disciplined.</p>
        )}
      </div>

      {STEPS.map((step) => {
        const stepState = bp.steps[step.num];
        const isComplete = stepState?.complete;
        const isExpanded = expandedStep.value === step.num;
        const data = stepState?.data || {};

        return (
          <div key={step.num} class="card" style={{ borderLeft: `3px solid ${isComplete ? 'var(--accent-green)' : 'var(--border)'}`, cursor: 'pointer' }}
            onClick={() => toggleStep(step.num)}>
            <div class="flex items-center justify-between mb-sm">
              <div class="flex items-center gap-sm">
                <span class="badge" style={{ background: isComplete ? 'var(--accent-green)' : 'var(--bg-input)', color: isComplete ? 'var(--text-inverse)' : 'var(--text-muted)', minWidth: '28px', justifyContent: 'center' }}>
                  {isComplete ? '✓' : step.num}
                </span>
                <span class="card-title">{step.title}</span>
              </div>
              <button class={`btn btn-sm ${isComplete ? 'btn-ghost' : 'btn-primary'}`} style={{ padding: '4px 10px', minHeight: 'auto' }}
                onClick={(e) => { e.stopPropagation(); markComplete(step.num); }}>
                {isComplete ? 'Undo' : 'Complete'}
              </button>
            </div>
            <p class="text-sm text-muted">{step.desc}</p>

            {/* Show saved data summary */}
            {!isExpanded && step.num <= 6 && (
              <div class="flex gap-md mt-sm" style={{ flexWrap: 'wrap' }}>
                {step.num === 3 ? (
                  data.powerStocks?.some((s) => s) && (
                    <div class="text-xs text-muted">
                      Power Stocks: <strong style={{ color: 'var(--text-primary)' }}>{data.powerStocks.filter((s) => s).join(', ')}</strong>
                    </div>
                  )
                ) : (
                  step.fields.filter((f) => {
                    const val = getNestedValue(data, f.key);
                    return val && val !== 0 && val !== '';
                  }).map((f) => (
                    <div key={f.key} class="text-xs text-muted">
                      {f.label}: <strong style={{ color: 'var(--text-primary)' }}>{getNestedValue(data, f.key)}</strong>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Expanded edit form */}
            {isExpanded && step.fields.length > 0 && (
              <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)' }} onClick={(e) => e.stopPropagation()}>
                <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
                  {step.fields.map((f) => {
                    const fieldKey = f.key;
                    const initialVal = getNestedValue(data, fieldKey) || '';
                    return (
                      <div key={fieldKey} style={{ flex: '1 1 120px' }}>
                        <label class="text-xs text-muted" style={{ display: 'block', marginBottom: '4px' }}>{f.label}</label>
                        <input class="input" type={f.type} value={editData.value[fieldKey] ?? initialVal}
                          onInput={(e) => { editData.value = { ...editData.value, [fieldKey]: f.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value }; }}
                        />
                      </div>
                    );
                  })}
                </div>
                <button class="btn btn-primary btn-sm" onClick={() => saveStepData(step.num)}>Save</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
