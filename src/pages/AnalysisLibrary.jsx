import { setTab } from '../state/store';
import { activeMode } from './Advisor';

function goToAdvisorWithMode(modeId) {
  activeMode.value = modeId;
  setTab(3);
}

const MODES = [
  { id: 'goldman-screener', name: 'Goldman Sachs Stock Screener', firm: 'Goldman Sachs', desc: 'Senior equity analyst screening with P/E, revenue trends, moat ratings, entry/stop-loss zones.' },
  { id: 'morgan-dcf', name: 'Morgan Stanley DCF Valuation', firm: 'Morgan Stanley', desc: 'VP-level discounted cash flow analysis with 5-year projections, WACC, sensitivity tables.' },
  { id: 'bridgewater-risk', name: 'Bridgewater Risk Analysis', firm: 'Bridgewater', desc: 'Ray Dalio-inspired risk assessment with correlation matrix, stress tests, hedging strategies.' },
  { id: 'jpmorgan-earnings', name: 'JPMorgan Earnings Preview', firm: 'JPMorgan', desc: 'Pre-earnings research brief with beat/miss history, implied move, buy/sell/wait recommendation.' },
  { id: 'blackrock-portfolio', name: 'BlackRock Portfolio Construction', firm: 'BlackRock', desc: 'Custom portfolio build with asset allocation, ETF picks, rebalancing schedule, tax efficiency.' },
  { id: 'citadel-technical', name: 'Citadel Technical Analysis', firm: 'Citadel', desc: 'Quant-grade technical breakdown with support/resistance, MAs, RSI, MACD, confidence rating.' },
  { id: 'harvard-dividend', name: 'Harvard Endowment Dividend Strategy', firm: 'Harvard', desc: 'Dividend income portfolio with 15-20 picks, safety scores, DRIP compounding projections.' },
  { id: 'bain-competitive', name: 'Bain Competitive Advantage', firm: 'Bain', desc: 'Industry competitive landscape report with moat analysis, SWOT, best stock pick.' },
  { id: 'rentech-patterns', name: 'Renaissance Technologies Pattern Finder', firm: 'RenTech', desc: 'Data-driven pattern discovery: seasonality, insider activity, short interest, statistical edges.' },
  { id: 'mckinsey-macro', name: 'McKinsey Macro Impact Assessment', firm: 'McKinsey', desc: 'Macro strategy briefing: interest rates, inflation, GDP, Fed policy, sector rotation recommendations.' }
];

export function AnalysisLibrary() {
  return (
    <div>
      <h1 class="page-title">Analysis Library</h1>
      <p class="page-subtitle">10 Wall Street-grade AI analysis modes at your fingertips</p>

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
