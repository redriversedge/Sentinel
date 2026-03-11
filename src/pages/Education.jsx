const TOPICS = [
  {
    category: 'Ian Dunlap / Red Panda',
    articles: [
      { title: 'The 7-Step Investing Blueprint', desc: 'A systematic approach to building wealth through disciplined investing.' },
      { title: 'Fundamental Analysis: The Dunlap Method', desc: 'YoY revenue, margins, ROA, and competitive advantage scoring.' },
      { title: 'Technical Analysis: EMAs and Fibonacci', desc: '72-day moving average, exponential MAs, and Fibonacci retracements.' },
      { title: '3 Entry Points: Quick, Swing, Load the Boat', desc: 'How to identify optimal entry points for any stock.' },
      { title: 'The Helper Principle', desc: 'Why helping others invest is Step 7 of building wealth.' },
      { title: 'Discipline Over Everything', desc: 'Brain training, patience, and the mindset of a successful investor.' }
    ]
  },
  {
    category: 'Earn Your Leisure',
    articles: [
      { title: 'Assets Over Liabilities', desc: 'The foundational principle: every dollar should work for you.' },
      { title: 'The 4-3-2-1 Real Estate Method', desc: 'Building to 10 properties and real estate millionaire status.' },
      { title: 'Index Fund Diversification', desc: 'Why index funds are the foundation of a balanced portfolio.' },
      { title: 'Multiple Income Streams', desc: 'Stocks, real estate, business, and passive income stacking.' },
      { title: 'Psychology of Wealth Building', desc: 'Overcoming scarcity mindset and building financial confidence.' }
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
          {topic.articles.map((article) => (
            <div key={article.title} class="card" style={{ cursor: 'pointer' }}>
              <div class="card-title">{article.title}</div>
              <p class="text-sm text-muted mt-sm">{article.desc}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
