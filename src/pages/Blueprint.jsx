import { blueprint } from '../state/store';

const STEPS = [
  { num: 1, title: 'Buy One Share of One Company', desc: 'Start with a single share of a quality company you believe in.' },
  { num: 2, title: 'Buy One Share of One Index Fund', desc: 'Add diversification with a broad market index fund.' },
  { num: 3, title: 'Choose 3 Power Stocks', desc: 'Identify 3 stocks for your long-term focused portfolio.' },
  { num: 4, title: 'Monthly Contributions', desc: 'Set up consistent monthly investments into your portfolio.' },
  { num: 5, title: 'Swing Trade 2x/Week', desc: 'Build income through disciplined swing trading twice per week.' },
  { num: 6, title: 'Micro-Swing Trade 1x/Week', desc: 'Add micro-swing trades for additional income once per week.' },
  { num: 7, title: 'The Helper Principle', desc: 'Help 5 family, 5 friends, 5 coworkers, and 5 community members invest.' }
];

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
      </div>

      {STEPS.map((step) => {
        const stepData = bp.steps[step.num];
        const isComplete = stepData?.complete;
        return (
          <div key={step.num} class="card" style={{ borderLeft: `3px solid ${isComplete ? 'var(--accent-green)' : 'var(--border)'}` }}>
            <div class="flex items-center justify-between mb-sm">
              <div class="flex items-center gap-sm">
                <span class="badge" style={{ background: isComplete ? 'var(--accent-green)' : 'var(--bg-input)', color: isComplete ? 'var(--text-inverse)' : 'var(--text-muted)', minWidth: '28px', justifyContent: 'center' }}>
                  {isComplete ? '✓' : step.num}
                </span>
                <span class="card-title">{step.title}</span>
              </div>
            </div>
            <p class="text-sm text-muted">{step.desc}</p>
            <p class="text-xs text-muted mt-sm">Interactive tracking coming in Phase 6.</p>
          </div>
        );
      })}
    </div>
  );
}
