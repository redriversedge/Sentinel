// Technical Analysis Engine - Dunlap's indicators
// EMAs, 72-day MA, Fibonacci retracements, RSI, MACD, Bollinger Bands

// Exponential Moving Average
export function computeEMA(prices, period) {
  if (!prices || prices.length < period) return [];
  const k = 2 / (period + 1);
  const ema = [prices.slice(0, period).reduce((s, p) => s + p, 0) / period];

  for (let i = period; i < prices.length; i++) {
    ema.push(prices[i] * k + ema[ema.length - 1] * (1 - k));
  }

  return ema;
}

// Simple Moving Average
export function computeSMA(prices, period) {
  if (!prices || prices.length < period) return [];
  const sma = [];
  for (let i = period - 1; i < prices.length; i++) {
    const slice = prices.slice(i - period + 1, i + 1);
    sma.push(slice.reduce((s, p) => s + p, 0) / period);
  }
  return sma;
}

// Dunlap's specific 72-day Moving Average
export function compute72DayMA(prices) {
  return computeSMA(prices, 72);
}

// Fibonacci Retracement Levels
export function computeFibonacci(high, low) {
  const diff = high - low;
  return {
    high,
    low,
    level236: high - diff * 0.236,
    level382: high - diff * 0.382,
    level500: high - diff * 0.500,
    level618: high - diff * 0.618,
    level786: high - diff * 0.786
  };
}

// RSI (Relative Strength Index)
export function computeRSI(prices, period = 14) {
  if (!prices || prices.length < period + 1) return [];

  const rsi = [];
  let avgGain = 0;
  let avgLoss = 0;

  // Initial averages
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) avgGain += change;
    else avgLoss += Math.abs(change);
  }
  avgGain /= period;
  avgLoss /= period;

  rsi.push(avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss));

  // Subsequent values
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    rsi.push(avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss));
  }

  return rsi;
}

// MACD (Moving Average Convergence Divergence)
export function computeMACD(prices, fast = 12, slow = 26, signal = 9) {
  const emaFast = computeEMA(prices, fast);
  const emaSlow = computeEMA(prices, slow);

  // Align lengths
  const offset = slow - fast;
  const macdLine = [];
  for (let i = 0; i < emaSlow.length; i++) {
    macdLine.push(emaFast[i + offset] - emaSlow[i]);
  }

  const signalLine = computeEMA(macdLine, signal);
  const histOffset = macdLine.length - signalLine.length;
  const histogram = signalLine.map((s, i) => macdLine[i + histOffset] - s);

  return { macdLine, signalLine, histogram };
}

// Bollinger Bands
export function computeBollingerBands(prices, period = 20, stdDevMultiplier = 2) {
  if (!prices || prices.length < period) return { upper: [], middle: [], lower: [] };

  const upper = [];
  const middle = [];
  const lower = [];

  for (let i = period - 1; i < prices.length; i++) {
    const slice = prices.slice(i - period + 1, i + 1);
    const mean = slice.reduce((s, p) => s + p, 0) / period;
    const variance = slice.reduce((s, p) => s + (p - mean) ** 2, 0) / period;
    const stdDev = Math.sqrt(variance);

    middle.push(mean);
    upper.push(mean + stdDev * stdDevMultiplier);
    lower.push(mean - stdDev * stdDevMultiplier);
  }

  return { upper, middle, lower };
}

// Generate chart overlays from OHLCV data
export function generateOverlays(ohlcvData, options = {}) {
  const closes = ohlcvData.map((d) => d.close).filter((c) => c != null);
  const overlays = [];

  if (options.ema20 !== false) {
    const ema20 = computeEMA(closes, 20);
    if (ema20.length > 0) {
      const offset = closes.length - ema20.length;
      overlays.push({
        label: 'EMA 20',
        color: '#3b82f6',
        width: 1,
        data: ema20.map((v, i) => ({ time: ohlcvData[i + offset].time, value: v }))
      });
    }
  }

  if (options.ema50 !== false) {
    const ema50 = computeEMA(closes, 50);
    if (ema50.length > 0) {
      const offset = closes.length - ema50.length;
      overlays.push({
        label: 'EMA 50',
        color: '#ffc107',
        width: 1,
        data: ema50.map((v, i) => ({ time: ohlcvData[i + offset].time, value: v }))
      });
    }
  }

  if (options.ma72) {
    const ma72 = compute72DayMA(closes);
    if (ma72.length > 0) {
      const offset = closes.length - ma72.length;
      overlays.push({
        label: '72-Day MA (Dunlap)',
        color: '#a855f7',
        width: 2,
        data: ma72.map((v, i) => ({ time: ohlcvData[i + offset].time, value: v }))
      });
    }
  }

  if (options.ema200) {
    const ema200 = computeEMA(closes, 200);
    if (ema200.length > 0) {
      const offset = closes.length - ema200.length;
      overlays.push({
        label: 'EMA 200',
        color: '#ff4757',
        width: 1,
        data: ema200.map((v, i) => ({ time: ohlcvData[i + offset].time, value: v }))
      });
    }
  }

  return overlays;
}

// Generate Fibonacci levels from OHLCV data
export function generateFibLevels(ohlcvData) {
  if (!ohlcvData || ohlcvData.length === 0) return [];

  const highs = ohlcvData.map((d) => d.high).filter((h) => h != null);
  const lows = ohlcvData.map((d) => d.low).filter((l) => l != null);

  const high = Math.max(...highs);
  const low = Math.min(...lows);
  const fib = computeFibonacci(high, low);

  return [
    { price: fib.level236, label: 'Fib 23.6%', color: 'rgba(168, 85, 247, 0.5)' },
    { price: fib.level382, label: 'Fib 38.2%', color: 'rgba(168, 85, 247, 0.6)' },
    { price: fib.level500, label: 'Fib 50.0%', color: 'rgba(168, 85, 247, 0.7)' },
    { price: fib.level618, label: 'Fib 61.8%', color: 'rgba(168, 85, 247, 0.8)' },
    { price: fib.level786, label: 'Fib 78.6%', color: 'rgba(168, 85, 247, 0.4)' }
  ];
}

// Technical summary for display
export function technicalSummary(closes) {
  if (!closes || closes.length < 50) return { trend: 'insufficient data', rsi: null, signals: [] };

  const current = closes[closes.length - 1];
  const ema20 = computeEMA(closes, 20);
  const ema50 = computeEMA(closes, 50);
  const rsi = computeRSI(closes);
  const currentRSI = rsi.length > 0 ? rsi[rsi.length - 1] : null;
  const currentEMA20 = ema20.length > 0 ? ema20[ema20.length - 1] : null;
  const currentEMA50 = ema50.length > 0 ? ema50[ema50.length - 1] : null;

  const signals = [];
  let trend = 'neutral';

  if (currentEMA20 && currentEMA50) {
    if (current > currentEMA20 && currentEMA20 > currentEMA50) {
      trend = 'bullish';
      signals.push('Price above EMA 20 & 50 (bullish alignment)');
    } else if (current < currentEMA20 && currentEMA20 < currentEMA50) {
      trend = 'bearish';
      signals.push('Price below EMA 20 & 50 (bearish alignment)');
    }
  }

  if (currentRSI != null) {
    if (currentRSI > 70) signals.push(`RSI ${currentRSI.toFixed(0)} (overbought)`);
    else if (currentRSI < 30) signals.push(`RSI ${currentRSI.toFixed(0)} (oversold)`);
    else signals.push(`RSI ${currentRSI.toFixed(0)} (neutral zone)`);
  }

  return { trend, rsi: currentRSI, ema20: currentEMA20, ema50: currentEMA50, signals };
}
