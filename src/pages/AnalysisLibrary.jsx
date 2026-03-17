import { setTab } from '../state/store';
import { activeMode } from './Advisor';

function goToAdvisorWithMode(modeId) {
  activeMode.value = modeId;
  setTab(3);
}

const MODES = [
  { id: 'goldman-screener', name: 'Sentinel Stock Screener', firm: 'Screener', desc: 'Institutional equity screening with P/E, revenue trends, moat ratings, entry/stop-loss zones.' },
  { id: 'morgan-dcf', name: 'Sentinel DCF Valuation', firm: 'Valuation', desc: 'Discounted cash flow analysis with 5-year projections, WACC, sensitivity tables.' },
  { id: 'bridgewater-risk', name: 'Sentinel Risk Analysis', firm: 'Risk', desc: 'Portfolio risk assessment with correlation matrix, stress tests, hedging strategies.' },
  { id: 'jpmorgan-earnings', name: 'Sentinel Earnings Preview', firm: 'Earnings', desc: 'Pre-earnings research brief with beat/miss history, implied move, buy/sell/wait recommendation.' },
  { id: 'blackrock-portfolio', name: 'Sentinel Portfolio Construction', firm: 'Portfolio', desc: 'Custom portfolio build with asset allocation, ETF picks, rebalancing schedule, tax efficiency.' },
  { id: 'citadel-technical', name: 'Sentinel Technicals', firm: 'Technicals', desc: 'Quantitative technical breakdown with support/resistance, MAs, RSI, MACD, confidence rating.' },
  { id: 'harvard-dividend', name: 'Sentinel Dividend Strategy', firm: 'Dividends', desc: 'Dividend income portfolio with 15-20 picks, safety scores, DRIP compounding projections.' },
  { id: 'bain-competitive', name: 'Sentinel Competitive Edge', firm: 'Edge', desc: 'Industry competitive landscape report with moat analysis, SWOT, best stock pick.' },
  { id: 'rentech-patterns', name: 'Sentinel Pattern Finder', firm: 'Patterns', desc: 'Data-driven pattern discovery: seasonality, insider activity, short interest, statistical edges.' },
  { id: 'mckinsey-macro', name: 'Sentinel Macro Impact Assessment', firm: 'Macro', desc: 'Macro strategy briefing: interest rates, inflation, GDP, Fed policy, sector rotation recommendations.' }
];

export function AnalysisLibrary() {
  return (
    <div>
      <h1 class="page-title">Analysis Library</h1>
      <p class="page-subtitle">10 institutional-grade AI analysis modes</p>

      {MODES.map((mode) => (
        <div key={mode.id} class="card" style={{ cursor: 'pointer' }} onClick={() => goToAdvisorWithMode(mode.id)}>
          <div class="flex items-center justify-between mb-sm">
            <div class="card-title">{mode.name}</div>
            <span class="badge badge-blue">{mode.firm}</span>
          </div>
          <p class="text-sm text-muted">{mode.desc}</p>
          <button class="btn btn-ghost btn-sm mt-sm" onClick={(e) => { e.stopPropagation(); goToAdvisorWithMode(mode.id); }}>
            Run Analysis
          </button>
        </div>
      ))}
    </div>
  );
}
