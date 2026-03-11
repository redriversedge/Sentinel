// Market Data API Proxy - Routes to Yahoo Finance, Alpha Vantage, and Polygon.io
// Keeps API keys server-side, handles CORS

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
  const { action, symbol, range, query, indicator, period } = params;

  const AV_KEY = process.env.ALPHA_VANTAGE_KEY || '';
  const PG_KEY = process.env.POLYGON_KEY || '';

  try {
    let data;

    switch (action) {
      case 'quote':
        data = await fetchYahooQuote(symbol);
        break;

      case 'quotes':
        data = await fetchYahooQuotes(symbol); // comma-separated symbols
        break;

      case 'historical':
        data = await fetchYahooHistorical(symbol, range || '1y');
        break;

      case 'fundamentals':
        if (AV_KEY) {
          data = await fetchAlphaVantageFundamentals(symbol, AV_KEY);
        } else {
          data = await fetchYahooFundamentals(symbol);
        }
        break;

      case 'indices':
        data = await fetchYahooQuotes('^GSPC,^IXIC,^DJI,^RUT');
        break;

      case 'search':
        data = await fetchYahooSearch(query);
        break;

      case 'technicals':
        if (AV_KEY) {
          data = await fetchAlphaVantageTechnical(symbol, indicator, period, AV_KEY);
        } else {
          data = { error: 'Alpha Vantage key required for technicals endpoint' };
        }
        break;

      case 'sectors':
        data = await fetchYahooSectors();
        break;

      case 'polygon-snapshot':
        if (PG_KEY) {
          data = await fetchPolygonSnapshot(symbol, PG_KEY);
        } else {
          data = { error: 'Polygon.io key required' };
        }
        break;

      default:
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Unknown action: ' + action }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify(data) };
  } catch (err) {
    console.error('Market proxy error:', err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
}

// --- Yahoo Finance (unofficial, no key needed) ---

async function yahooFetch(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  if (!res.ok) throw new Error(`Yahoo Finance returned ${res.status}`);
  return res.json();
}

async function fetchYahooQuote(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
  const raw = await yahooFetch(url);
  const result = raw.chart?.result?.[0];
  if (!result) throw new Error('No data for ' + symbol);

  const meta = result.meta;
  const price = meta.regularMarketPrice;
  const prevClose = meta.chartPreviousClose || meta.previousClose;
  const change = price - prevClose;
  const pctChange = prevClose ? (change / prevClose) * 100 : 0;

  return {
    symbol: meta.symbol,
    price,
    change: +change.toFixed(2),
    pctChange: +pctChange.toFixed(2),
    volume: meta.regularMarketVolume,
    marketCap: meta.marketCap || null,
    exchange: meta.exchangeName,
    currency: meta.currency,
    timestamp: Date.now()
  };
}

async function fetchYahooQuotes(symbols) {
  const list = symbols.split(',').map((s) => s.trim());
  const results = await Promise.allSettled(list.map((s) => fetchYahooQuote(s)));
  return results.map((r, i) =>
    r.status === 'fulfilled' ? r.value : { symbol: list[i], error: r.reason?.message }
  );
}

async function fetchYahooHistorical(symbol, range) {
  const intervalMap = { '1d': '5m', '5d': '15m', '1mo': '1d', '3mo': '1d', '6mo': '1d', '1y': '1d', '2y': '1wk', '5y': '1wk', 'max': '1mo' };
  const interval = intervalMap[range] || '1d';
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;
  const raw = await yahooFetch(url);
  const result = raw.chart?.result?.[0];
  if (!result) throw new Error('No historical data for ' + symbol);

  const timestamps = result.timestamp || [];
  const ohlcv = result.indicators?.quote?.[0] || {};

  const data = timestamps.map((t, i) => ({
    time: t,
    open: ohlcv.open?.[i],
    high: ohlcv.high?.[i],
    low: ohlcv.low?.[i],
    close: ohlcv.close?.[i],
    volume: ohlcv.volume?.[i]
  })).filter((d) => d.close != null);

  return {
    symbol: result.meta.symbol,
    currency: result.meta.currency,
    range,
    interval,
    data
  };
}

async function fetchYahooFundamentals(symbol) {
  // Use the quoteSummary endpoint for key stats
  const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=defaultKeyStatistics,financialData,earningsTrend,incomeStatementHistory`;
  const raw = await yahooFetch(url);
  const result = raw.quoteSummary?.result?.[0];
  if (!result) throw new Error('No fundamental data for ' + symbol);

  const ks = result.defaultKeyStatistics || {};
  const fd = result.financialData || {};

  return {
    symbol,
    pe: ks.forwardPE?.raw || ks.trailingPE?.raw || null,
    pegRatio: ks.pegRatio?.raw || null,
    priceToBook: ks.priceToBook?.raw || null,
    profitMargin: fd.profitMargins?.raw || null,
    operatingMargin: fd.operatingMargins?.raw || null,
    returnOnAssets: fd.returnOnAssets?.raw || null,
    returnOnEquity: fd.returnOnEquity?.raw || null,
    revenueGrowth: fd.revenueGrowth?.raw || null,
    earningsGrowth: fd.earningsGrowth?.raw || null,
    debtToEquity: fd.debtToEquity?.raw || null,
    currentRatio: fd.currentRatio?.raw || null,
    freeCashflow: fd.freeCashflow?.raw || null,
    totalRevenue: fd.totalRevenue?.raw || null,
    targetMeanPrice: fd.targetMeanPrice?.raw || null,
    recommendation: fd.recommendationKey || null,
    dividendYield: ks.dividendYield?.raw || null,
    beta: ks.beta?.raw || null,
    marketCap: ks.marketCap?.raw || null,
    fiftyTwoWeekHigh: ks['52WeekChange']?.raw || null,
    timestamp: Date.now()
  };
}

async function fetchYahooSearch(query) {
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0`;
  const raw = await yahooFetch(url);
  return (raw.quotes || []).map((q) => ({
    symbol: q.symbol,
    name: q.shortname || q.longname || '',
    type: q.quoteType,
    exchange: q.exchange
  }));
}

async function fetchYahooSectors() {
  const sectorETFs = [
    { name: 'Technology', etf: 'XLK' },
    { name: 'Healthcare', etf: 'XLV' },
    { name: 'Financials', etf: 'XLF' },
    { name: 'Consumer Disc.', etf: 'XLY' },
    { name: 'Industrials', etf: 'XLI' },
    { name: 'Energy', etf: 'XLE' },
    { name: 'Utilities', etf: 'XLU' },
    { name: 'Real Estate', etf: 'XLRE' },
    { name: 'Materials', etf: 'XLB' },
    { name: 'Communication', etf: 'XLC' },
    { name: 'Consumer Staples', etf: 'XLP' }
  ];

  const symbols = sectorETFs.map((s) => s.etf).join(',');
  const quotes = await fetchYahooQuotes(symbols);

  return sectorETFs.map((s, i) => ({
    ...s,
    price: quotes[i]?.price,
    change: quotes[i]?.change,
    pctChange: quotes[i]?.pctChange
  }));
}

// --- Alpha Vantage ---

async function fetchAlphaVantageFundamentals(symbol, key) {
  const url = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${symbol}&apikey=${key}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.Note) throw new Error('Alpha Vantage rate limit reached');
  return {
    symbol: data.Symbol,
    name: data.Name,
    sector: data.Sector,
    industry: data.Industry,
    marketCap: +data.MarketCapitalization || null,
    pe: +data.PERatio || null,
    pegRatio: +data.PEGRatio || null,
    bookValue: +data.BookValue || null,
    dividendYield: +data.DividendYield || null,
    eps: +data.EPS || null,
    revenuePerShare: +data.RevenuePerShareTTM || null,
    profitMargin: +data.ProfitMargin || null,
    operatingMargin: +data.OperatingMarginTTM || null,
    returnOnAssets: +data.ReturnOnAssetsTTM || null,
    returnOnEquity: +data.ReturnOnEquityTTM || null,
    revenueGrowthQoQ: +data.QuarterlyRevenueGrowthYOY || null,
    earningsGrowthQoQ: +data.QuarterlyEarningsGrowthYOY || null,
    beta: +data.Beta || null,
    fiftyTwoWeekHigh: +data['52WeekHigh'] || null,
    fiftyTwoWeekLow: +data['52WeekLow'] || null,
    analystTarget: +data.AnalystTargetPrice || null,
    source: 'alphavantage',
    timestamp: Date.now()
  };
}

async function fetchAlphaVantageTechnical(symbol, indicator, period, key) {
  const fn = indicator === 'EMA' ? 'EMA' : indicator === 'RSI' ? 'RSI' : indicator === 'MACD' ? 'MACD' : 'SMA';
  let url = `https://www.alphavantage.co/query?function=${fn}&symbol=${symbol}&interval=daily&apikey=${key}`;
  if (fn !== 'MACD') url += `&time_period=${period || 20}&series_type=close`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.Note) throw new Error('Alpha Vantage rate limit reached');
  return data;
}

// --- Polygon.io ---

async function fetchPolygonSnapshot(symbol, key) {
  const url = `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers/${symbol}?apiKey=${key}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status === 'ERROR') throw new Error(data.error || 'Polygon error');
  const t = data.ticker;
  return {
    symbol: t?.ticker,
    price: t?.lastTrade?.p,
    change: t?.todaysChange,
    pctChange: t?.todaysChangePerc,
    volume: t?.day?.v,
    open: t?.day?.o,
    high: t?.day?.h,
    low: t?.day?.l,
    prevClose: t?.prevDay?.c,
    source: 'polygon',
    timestamp: Date.now()
  };
}
