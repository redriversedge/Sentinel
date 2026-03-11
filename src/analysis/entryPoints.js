// Entry Point Calculator - Ian Dunlap's 3-level system
// Quick Entry, Swing Trade, "Load the Boat"

import { computeEMA, computeFibonacci, computeRSI } from './technicals';

export function calculateEntryPoints(ohlcvData, currentPrice) {
  if (!ohlcvData || ohlcvData.length < 50 || !currentPrice) {
    return null;
  }

  const closes = ohlcvData.map((d) => d.close).filter((c) => c != null);
  const highs = ohlcvData.map((d) => d.high).filter((h) => h != null);
  const lows = ohlcvData.map((d) => d.low).filter((l) => l != null);

  const periodHigh = Math.max(...highs);
  const periodLow = Math.min(...lows);
  const fib = computeFibonacci(periodHigh, periodLow);

  // EMA support levels
  const ema20 = computeEMA(closes, 20);
  const ema50 = computeEMA(closes, 50);
  const currentEMA20 = ema20.length > 0 ? ema20[ema20.length - 1] : null;
  const currentEMA50 = ema50.length > 0 ? ema50[ema50.length - 1] : null;

  // RSI context
  const rsi = computeRSI(closes);
  const currentRSI = rsi.length > 0 ? rsi[rsi.length - 1] : null;

  // Quick Entry Price: Nearest support (EMA 20 or Fib 23.6%)
  // This is the "buy now if you believe in the stock" price
  const quickEntry = Math.min(
    currentEMA20 || currentPrice * 0.97,
    fib.level236
  );

  // Swing Trade Price: Fibonacci 38.2% retracement
  // This is the tactical entry for a swing trade
  const swingEntry = fib.level382;

  // Load the Boat Price: Fibonacci 61.8% retracement or major support
  // This is where you go all in
  const loadTheBoat = Math.min(
    fib.level618,
    currentEMA50 || fib.level618
  );

  // Confidence assessment
  let confidence = 'moderate';
  if (currentRSI && currentRSI < 40 && currentPrice <= quickEntry) {
    confidence = 'high';
  } else if (currentRSI && currentRSI > 70) {
    confidence = 'low (overbought)';
  }

  return {
    quickEntry: +quickEntry.toFixed(2),
    swingEntry: +swingEntry.toFixed(2),
    loadTheBoat: +loadTheBoat.toFixed(2),
    currentPrice: +currentPrice.toFixed(2),
    periodHigh: +periodHigh.toFixed(2),
    periodLow: +periodLow.toFixed(2),
    fibLevels: {
      '23.6%': +fib.level236.toFixed(2),
      '38.2%': +fib.level382.toFixed(2),
      '50.0%': +fib.level500.toFixed(2),
      '61.8%': +fib.level618.toFixed(2),
      '78.6%': +fib.level786.toFixed(2)
    },
    ema20: currentEMA20 ? +currentEMA20.toFixed(2) : null,
    ema50: currentEMA50 ? +currentEMA50.toFixed(2) : null,
    rsi: currentRSI ? +currentRSI.toFixed(1) : null,
    confidence,
    // Distance from current price
    quickEntryDiscount: +(((currentPrice - quickEntry) / currentPrice) * 100).toFixed(1),
    swingEntryDiscount: +(((currentPrice - swingEntry) / currentPrice) * 100).toFixed(1),
    loadTheBoatDiscount: +(((currentPrice - loadTheBoat) / currentPrice) * 100).toFixed(1)
  };
}

// Generate entry point lines for chart overlay
export function entryPointOverlays(entryPoints) {
  if (!entryPoints) return [];

  return [
    { price: entryPoints.quickEntry, label: `Quick Entry $${entryPoints.quickEntry}`, color: '#00d26a' },
    { price: entryPoints.swingEntry, label: `Swing Trade $${entryPoints.swingEntry}`, color: '#ffc107' },
    { price: entryPoints.loadTheBoat, label: `Load the Boat $${entryPoints.loadTheBoat}`, color: '#ff4757' }
  ];
}
