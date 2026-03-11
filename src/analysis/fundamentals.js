// Fundamental Analysis Engine - Ian Dunlap's criteria
// Scores stocks on YoY revenue, margins, ROA, competitive advantage

export function scoreFundamentals(data) {
  if (!data) return null;

  const scores = {};
  let total = 0;
  let count = 0;

  // Revenue Growth (YoY) - Dunlap wants consistent revenue growth
  if (data.revenueGrowth != null) {
    const rg = data.revenueGrowth * 100; // convert from decimal
    scores.revenueGrowth = rg > 20 ? 10 : rg > 10 ? 8 : rg > 5 ? 6 : rg > 0 ? 4 : rg > -5 ? 2 : 0;
    total += scores.revenueGrowth;
    count++;
  }

  // Profit Margin - Higher is better, indicates pricing power
  if (data.profitMargin != null) {
    const pm = data.profitMargin * 100;
    scores.profitMargin = pm > 25 ? 10 : pm > 15 ? 8 : pm > 10 ? 6 : pm > 5 ? 4 : pm > 0 ? 2 : 0;
    total += scores.profitMargin;
    count++;
  }

  // Operating Margin - Measures core business efficiency
  if (data.operatingMargin != null) {
    const om = data.operatingMargin * 100;
    scores.operatingMargin = om > 30 ? 10 : om > 20 ? 8 : om > 15 ? 6 : om > 10 ? 4 : om > 0 ? 2 : 0;
    total += scores.operatingMargin;
    count++;
  }

  // Return on Assets - Capital efficiency
  if (data.returnOnAssets != null) {
    const roa = data.returnOnAssets * 100;
    scores.returnOnAssets = roa > 15 ? 10 : roa > 10 ? 8 : roa > 7 ? 6 : roa > 5 ? 4 : roa > 0 ? 2 : 0;
    total += scores.returnOnAssets;
    count++;
  }

  // Return on Equity
  if (data.returnOnEquity != null) {
    const roe = data.returnOnEquity * 100;
    scores.returnOnEquity = roe > 25 ? 10 : roe > 15 ? 8 : roe > 10 ? 6 : roe > 5 ? 4 : roe > 0 ? 2 : 0;
    total += scores.returnOnEquity;
    count++;
  }

  // Debt to Equity - Lower is safer
  if (data.debtToEquity != null) {
    const de = data.debtToEquity;
    scores.debtToEquity = de < 30 ? 10 : de < 50 ? 8 : de < 100 ? 6 : de < 150 ? 4 : de < 200 ? 2 : 0;
    total += scores.debtToEquity;
    count++;
  }

  // Earnings Growth
  if (data.earningsGrowth != null) {
    const eg = data.earningsGrowth * 100;
    scores.earningsGrowth = eg > 25 ? 10 : eg > 15 ? 8 : eg > 10 ? 6 : eg > 5 ? 4 : eg > 0 ? 2 : 0;
    total += scores.earningsGrowth;
    count++;
  }

  // Composite score (0-100)
  const composite = count > 0 ? Math.round((total / (count * 10)) * 100) : 0;

  // Moat rating based on margin stability and overall score
  let moat = 'weak';
  if (composite >= 75 && scores.profitMargin >= 8) moat = 'strong';
  else if (composite >= 50 && scores.profitMargin >= 6) moat = 'moderate';

  return {
    scores,
    composite,
    moat,
    grade: composite >= 80 ? 'A' : composite >= 60 ? 'B' : composite >= 40 ? 'C' : composite >= 20 ? 'D' : 'F'
  };
}

// Format a fundamental metric for display
export function formatMetric(value, type = 'percent') {
  if (value == null) return '--';
  switch (type) {
    case 'percent': return `${(value * 100).toFixed(1)}%`;
    case 'ratio': return value.toFixed(2);
    case 'currency': return `$${value.toLocaleString()}`;
    case 'number': return value.toLocaleString();
    default: return String(value);
  }
}

// Generate a brief analysis summary
export function fundamentalSummary(data, scores) {
  if (!data || !scores) return 'Insufficient data for analysis.';

  const strengths = [];
  const weaknesses = [];

  if (scores.scores.profitMargin >= 8) strengths.push('strong profit margins');
  if (scores.scores.returnOnAssets >= 8) strengths.push('excellent capital efficiency');
  if (scores.scores.revenueGrowth >= 8) strengths.push('strong revenue growth');
  if (scores.scores.debtToEquity >= 8) strengths.push('low debt levels');

  if (scores.scores.profitMargin <= 4) weaknesses.push('thin margins');
  if (scores.scores.returnOnAssets <= 4) weaknesses.push('low ROA');
  if (scores.scores.debtToEquity <= 4) weaknesses.push('high debt');
  if (scores.scores.revenueGrowth <= 4) weaknesses.push('weak revenue growth');

  let summary = `Fundamental Score: ${scores.composite}/100 (${scores.grade}). Moat: ${scores.moat}.`;
  if (strengths.length > 0) summary += ` Strengths: ${strengths.join(', ')}.`;
  if (weaknesses.length > 0) summary += ` Watch: ${weaknesses.join(', ')}.`;

  return summary;
}
