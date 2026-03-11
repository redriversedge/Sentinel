# Sentinel - World-Class Investing App

## Architecture
- **Framework:** Preact (3KB) with Vite build
- **State:** Preact Signals, persisted to localStorage (`sentinel_state`)
- **Styling:** Vanilla CSS with custom properties, Bloomberg dark theme
- **Hosting:** Netlify (static + serverless functions)
- **Charts:** TradingView Lightweight Charts + Chart.js
- **AI:** Claude API via Netlify Functions proxy

## Code Conventions
- Modern ES6+ (const/let, arrow functions, import/export, template literals)
- Preact functional components with hooks
- File naming: PascalCase for components/pages, camelCase for modules
- CSS class names: kebab-case, BEM-light
- No TypeScript (plain JSX)
- Error boundaries: wrap renders in try/catch where external data is involved

## Directory Structure
- `src/components/` - Reusable UI components
- `src/pages/` - Full page views (one per tab/sub-page)
- `src/state/` - Global state (Preact Signals) and persistence
- `src/api/` - API client modules (market data, news, chat)
- `src/analysis/` - Analysis engines (fundamentals, technicals, entry points)
- `src/prompts/` - 10 Wall Street AI analysis mode templates
- `src/styles/` - Global CSS
- `netlify/functions/` - Serverless API proxies
- `public/` - Static assets (manifest, SW, icons)

## Key Commands
- `npm run dev` - Start Vite dev server
- `npm run build` - Production build to dist/
- `npm run preview` - Preview production build

## State Shape
See `src/state/store.js` for the full state shape. Key top-level keys:
- `portfolio` - Holdings, cash, value history
- `watchlists` - Stock watchlists with 3 entry points
- `blueprint` - Dunlap 7-step progress
- `journal` - Swing trade log
- `realEstate` - Property tracker (EYL 4-3-2-1)
- `cache` - Market data cache (quotes, fundamentals, historical)
- `chatHistory` - AI advisor conversation
- `prefs` - Theme, API keys, user profile

## Philosophy
This app is built on two investing philosophies:
1. **Ian Dunlap (Red Panda):** 7-step blueprint, fundamental + technical analysis, 3 entry points, discipline
2. **Earn Your Leisure (Troy Millings + Rashad Bilal):** Assets over liabilities, 4-3-2-1 real estate, index fund diversification, multiple income streams

## 10 Wall Street AI Analysis Modes
1. Goldman Sachs Stock Screener
2. Morgan Stanley DCF Valuation
3. Bridgewater Risk Analysis
4. JPMorgan Earnings Preview
5. BlackRock Portfolio Construction
6. Citadel Technical Analysis
7. Harvard Endowment Dividend Strategy
8. Bain Competitive Advantage
9. Renaissance Technologies Pattern Finder
10. McKinsey Macro Impact Assessment

## Deployment
- Push to `main` branch triggers Netlify auto-deploy
- Env vars in Netlify: ALPHA_VANTAGE_KEY, POLYGON_KEY, ANTHROPIC_API_KEY, NEWS_API_KEY
- Build command: `npm run build`, publish dir: `dist`

## Service Worker
- Cache version in `public/sw.js` must be bumped on every deploy
- API calls bypass cache (/.netlify/functions/)
