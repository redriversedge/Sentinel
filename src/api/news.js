// News API Client
export async function fetchMarketNews(category = 'stock market') {
  const res = await fetch(`/.netlify/functions/news-proxy?category=${encodeURIComponent(category)}`);
  if (!res.ok) throw new Error(`News error: ${res.status}`);
  return res.json();
}

export async function fetchStockNews(symbol) {
  const res = await fetch(`/.netlify/functions/news-proxy?symbol=${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`News error: ${res.status}`);
  return res.json();
}
