// News API Proxy - Fetches market news via Finnhub or similar

export async function handler(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const params = event.queryStringParameters || {};
  const { category, symbol } = params;

  try {
    // Use Yahoo Finance news as fallback (no key needed)
    let url;
    if (symbol) {
      url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}&quotesCount=0&newsCount=10`;
    } else {
      url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(category || 'stock market')}&quotesCount=0&newsCount=15`;
    }

    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const data = await res.json();

    const news = (data.news || []).map((n) => ({
      title: n.title,
      url: n.link,
      source: n.publisher,
      publishedAt: n.providerPublishTime ? new Date(n.providerPublishTime * 1000).toISOString() : null,
      thumbnail: n.thumbnail?.resolutions?.[0]?.url || null
    }));

    return { statusCode: 200, headers, body: JSON.stringify(news) };
  } catch (err) {
    console.error('News proxy error:', err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
}
