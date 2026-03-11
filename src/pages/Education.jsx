import { signal } from '@preact/signals';

const expandedArticle = signal(null);

const TOPICS = [
  {
    category: 'Ian Dunlap / Red Panda',
    articles: [
      { id: 'blueprint', title: 'The 7-Step Investing Blueprint', desc: 'A systematic approach to building wealth through disciplined investing.',
        content: 'Ian Dunlap\'s 7-Step Blueprint is a methodical approach to wealth building:\n\n1. Buy 1 share of 1 company - Get skin in the game immediately. Pick a quality company you believe in and buy just one share.\n\n2. Buy 1 share of an index fund - Add broad market exposure. SPY, VOO, or QQQ give you diversification from day one.\n\n3. Choose 3 power stocks - These are your conviction plays. Companies with strong fundamentals, growing revenue, and competitive moats. Hold long-term.\n\n4. Monthly contributions - Consistency beats timing. Set up automatic monthly investments. Discipline is the only edge.\n\n5. Swing trade 2x/week - Build active income from the market. Use technical analysis to identify entries and exits.\n\n6. Micro-swing 1x/week - Smaller, faster trades for additional income.\n\n7. The Helper Principle - Help 5 family, 5 friends, 5 coworkers, and 5 community members start investing. Teaching is the final step to mastery.' },
      { id: 'fundamentals', title: 'Fundamental Analysis: The Dunlap Method', desc: 'YoY revenue, margins, ROA, and competitive advantage scoring.',
        content: 'Dunlap\'s fundamental analysis focuses on key metrics that reveal the health and trajectory of a business:\n\nRevenue Growth (YoY and QoQ) - Is the company growing? Look for consistent year-over-year and quarter-over-quarter revenue increases.\n\nProfit Margin - How efficiently does the company convert revenue to profit? Higher is better, and improving margins indicate operational excellence.\n\nOperating Margin - Strip out non-operating items. This shows core business profitability.\n\nReturn on Assets (ROA) - How efficiently does the company use its assets to generate profit? Compare to industry peers.\n\nCompetitive Advantage (Moat) - Does the company have pricing power, network effects, switching costs, or brand strength? A strong moat protects future earnings.\n\nDebt-to-Equity - How leveraged is the company? Lower is generally safer, but some industries naturally carry more debt.\n\nEarnings Growth - Is EPS growing? This drives long-term stock price appreciation.' },
      { id: 'technicals', title: 'Technical Analysis: EMAs and Fibonacci', desc: '72-day moving average, exponential MAs, and Fibonacci retracements.',
        content: 'Dunlap\'s technical approach combines moving averages with Fibonacci levels:\n\nExponential Moving Averages (EMAs) - EMAs weight recent prices more heavily. Use 9, 21, and 50-day EMAs to identify short, medium, and long-term trends.\n\n72-Day Moving Average - Dunlap\'s signature indicator. When price is above the 72-day MA, the trend is bullish. Below, bearish.\n\nFibonacci Retracements - After a move up, prices often retrace to key Fibonacci levels (23.6%, 38.2%, 50%, 61.8%, 78.6%) before continuing the trend.\n\nRSI (Relative Strength Index) - Measures momentum. Below 30 = oversold (potential buy). Above 70 = overbought (potential sell).\n\nMACD - Moving Average Convergence Divergence. Crossovers signal trend changes.\n\nBollinger Bands - Measure volatility. Price touching the lower band in an uptrend can signal a buying opportunity.' },
      { id: 'entry-points', title: '3 Entry Points: Quick, Swing, Load the Boat', desc: 'How to identify optimal entry points for any stock.',
        content: 'Every stock analysis should identify three entry points:\n\nQuick Entry - The nearest support level combined with EMA alignment. This is where you can start a position right now with a reasonable risk-reward. Look for the current price to be near the 9 or 21-day EMA with support below.\n\nSwing Trade Entry - The Fibonacci 38.2% retracement from the most recent swing. This gives you a better price if the stock pulls back moderately. Set alerts at this level.\n\nLoad the Boat Entry - The Fibonacci 61.8% retracement or a major historical support level. This is your dream price. If the stock drops here and fundamentals are intact, back up the truck.\n\nAlways pair entry points with a stop-loss. Risk management is non-negotiable.' },
      { id: 'helper', title: 'The Helper Principle', desc: 'Why helping others invest is Step 7 of building wealth.',
        content: 'The Helper Principle is the most overlooked step in wealth building. Teaching others to invest:\n\n- Deepens your own understanding of markets and investing\n- Creates a community of wealth builders around you\n- Multiplies the impact of your knowledge\n- Develops patience and communication skills\n\nThe target: Help 5 family members, 5 friends, 5 coworkers, and 5 community members start their investing journey. That\'s 20 people whose financial lives you can change.\n\nYou don\'t need to be an expert. Just share what you know, encourage them to start small (Step 1: buy one share), and check in regularly.' },
      { id: 'discipline', title: 'Discipline Over Everything', desc: 'Brain training, patience, and the mindset of a successful investor.',
        content: 'Dunlap\'s core message: discipline is the only edge retail investors have.\n\nDon\'t miss a day - Study the market every single day. Not trading every day, but learning and observing.\n\nBrain training over impulse - Your emotions are your biggest enemy. The market is designed to shake you out of good positions.\n\nPatience compounds - Time in the market beats timing the market. Hold your power stocks through volatility.\n\nFocus over diversification - Know 3-5 stocks deeply rather than 50 stocks superficially. Depth of knowledge creates conviction.\n\nProcess over outcome - A good process with a bad outcome is still a good trade. A bad process with a good outcome is still a bad trade. Focus on the process.' }
    ]
  },
  {
    category: 'Earn Your Leisure',
    articles: [
      { id: 'assets', title: 'Assets Over Liabilities', desc: 'The foundational principle: every dollar should work for you.',
        content: '#AssetsOverLiabilities is the foundational EYL principle.\n\nAssets put money in your pocket. Liabilities take money out. Every financial decision should be evaluated through this lens.\n\nStocks, real estate, businesses, intellectual property - these are assets. They generate income and appreciate over time.\n\nCar payments, consumer debt, subscriptions you don\'t use - these are liabilities. They drain your wealth.\n\nThe goal: systematically convert liabilities into assets and increase the percentage of your income going toward wealth-building.' },
      { id: 'real-estate', title: 'The 4-3-2-1 Real Estate Method', desc: 'Building to 10 properties and real estate millionaire status.',
        content: 'The EYL 4-3-2-1 Real Estate Method is a systematic approach to building a real estate portfolio:\n\nStart with a 4-family property - House hack by living in one unit and renting the other three. The rental income covers (or exceeds) your mortgage.\n\nAdd a 3-family property - Use the equity and cash flow from property 1 to acquire property 2.\n\nThen a 2-family - Continue building with increasingly manageable properties.\n\nFinish with a single-family - Round out your portfolio.\n\nGoal: Build to 10 properties total. The traditional benchmark for real estate millionaire status. At 10 properties with positive cash flow, you have a self-sustaining wealth engine.\n\nKey metrics to track: Purchase price, current value, monthly rent, monthly expenses, mortgage balance, cash flow, and equity.' },
      { id: 'index-funds', title: 'Index Fund Diversification', desc: 'Why index funds are the foundation of a balanced portfolio.',
        content: 'Index funds are the foundation of any portfolio because:\n\nInstant diversification - One share of SPY gives you exposure to 500 of America\'s largest companies.\n\nLow fees - Index funds have expense ratios as low as 0.03%. Active funds charge 1-2%.\n\nConsistent returns - The S&P 500 has returned ~10% annually over the long term.\n\nNo stock-picking required - You don\'t need to be right about individual companies.\n\nKey index funds to know:\n- SPY / VOO - S&P 500\n- QQQ - NASDAQ 100 (tech-heavy)\n- DIA - Dow Jones Industrial Average\n- IWM - Russell 2000 (small caps)\n- VTI - Total US Stock Market\n\nStep 2 of Dunlap\'s blueprint: Buy one share of an index fund. It\'s the simplest way to start building wealth.' },
      { id: 'income-streams', title: 'Multiple Income Streams', desc: 'Stocks, real estate, business, and passive income stacking.',
        content: 'Wealthy people don\'t rely on one income source. EYL teaches the importance of stacking multiple streams:\n\n1. Employment income - Your day job. Maximize this through career development and negotiation.\n\n2. Stock market income - Dividends, capital gains, and active trading income.\n\n3. Real estate income - Rental cash flow and property appreciation.\n\n4. Business income - Side businesses, consulting, freelancing.\n\n5. Passive income - Royalties, licensing, digital products, affiliate income.\n\n6. Interest/lending income - Savings accounts, bonds, peer-to-peer lending.\n\nThe goal isn\'t to have all 6 immediately. Start with 1 (your job), then systematically add streams. Each new stream reduces your dependence on any single source and accelerates wealth building.' },
      { id: 'psychology', title: 'Psychology of Wealth Building', desc: 'Overcoming scarcity mindset and building financial confidence.',
        content: 'EYL emphasizes that mindset is the foundation of wealth:\n\nScarcity vs Abundance - Scarcity thinking says "there\'s not enough." Abundance thinking says "there\'s enough for everyone, and I can create more." Shift from scarcity to abundance.\n\nDelayed gratification - The ability to sacrifice short-term pleasure for long-term gain is the #1 predictor of financial success.\n\nFinancial literacy - You can\'t build what you don\'t understand. Invest in learning about money, markets, and business.\n\nCommunity - Surround yourself with people who are also building wealth. Your network determines your net worth.\n\nAction over perfection - Don\'t wait until you know everything. Start with one share, one property, one side hustle. Learn by doing.\n\nGenerational thinking - Build wealth not just for yourself, but for your family. Create systems and knowledge that outlast you.' }
    ]
  }
];

export function Education() {
  return (
    <div>
      <h1 class="page-title">Education Hub</h1>
      <p class="page-subtitle">Master the philosophy behind your investing strategy</p>

      {TOPICS.map((topic) => (
        <div key={topic.category}>
          <div class="section-header">
            <span class="section-title">{topic.category}</span>
          </div>
          {topic.articles.map((article) => {
            const isExpanded = expandedArticle.value === article.id;
            return (
              <div key={article.id} class="card" style={{ cursor: 'pointer' }} onClick={() => { expandedArticle.value = isExpanded ? null : article.id; }}>
                <div class="flex items-center justify-between">
                  <div class="card-title">{article.title}</div>
                  <span class="text-xs text-muted">{isExpanded ? 'Close' : 'Read'}</span>
                </div>
                <p class="text-sm text-muted mt-sm">{article.desc}</p>
                {isExpanded && (
                  <div class="mt-md" style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                    {article.content.split('\n\n').map((para, i) => (
                      <p key={i} class="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '10px' }}>{para}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
