import { useEffect, useRef } from 'preact/hooks';
import { createChart, ColorType } from 'lightweight-charts';

const THEME = {
  background: '#0a0a1a',
  text: '#8888a8',
  grid: '#1a1a30',
  upColor: '#00d26a',
  downColor: '#ff4757',
  borderUpColor: '#00d26a',
  borderDownColor: '#ff4757',
  wickUpColor: '#00d26a',
  wickDownColor: '#ff4757'
};

export function ChartContainer({ data, type = 'candlestick', height = 350, overlays = [], fibLevels = [], entryPoints = [] }) {
  const containerRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !data || data.length === 0) return;

    // Clean up existing chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: THEME.background },
        textColor: THEME.text,
        fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
        fontSize: 11
      },
      grid: {
        vertLines: { color: THEME.grid },
        horzLines: { color: THEME.grid }
      },
      crosshair: {
        mode: 0,
        vertLine: { color: '#3b82f6', width: 1, style: 2 },
        horzLine: { color: '#3b82f6', width: 1, style: 2 }
      },
      rightPriceScale: {
        borderColor: THEME.grid
      },
      timeScale: {
        borderColor: THEME.grid,
        timeVisible: true,
        secondsVisible: false
      }
    });

    chartRef.current = chart;

    // Format data for lightweight-charts (expects { time: unix_timestamp_in_seconds })
    const formatted = data.map((d) => ({
      time: typeof d.time === 'number' ? d.time : Math.floor(new Date(d.time).getTime() / 1000),
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close
    })).filter((d) => d.open != null && d.close != null);

    if (type === 'candlestick') {
      const series = chart.addCandlestickSeries({
        upColor: THEME.upColor,
        downColor: THEME.downColor,
        borderUpColor: THEME.borderUpColor,
        borderDownColor: THEME.borderDownColor,
        wickUpColor: THEME.wickUpColor,
        wickDownColor: THEME.wickDownColor
      });
      series.setData(formatted);

      // Volume histogram
      if (data.some((d) => d.volume)) {
        const volumeSeries = chart.addHistogramSeries({
          priceFormat: { type: 'volume' },
          priceScaleId: 'volume'
        });
        chart.priceScale('volume').applyOptions({
          scaleMargins: { top: 0.85, bottom: 0 }
        });
        volumeSeries.setData(formatted.map((d, i) => ({
          time: d.time,
          value: data[i]?.volume || 0,
          color: d.close >= d.open ? 'rgba(0, 210, 106, 0.3)' : 'rgba(255, 71, 87, 0.3)'
        })));
      }

      // EMA / MA overlays
      overlays.forEach((overlay) => {
        if (overlay.data && overlay.data.length > 0) {
          const lineSeries = chart.addLineSeries({
            color: overlay.color || '#3b82f6',
            lineWidth: overlay.width || 1,
            title: overlay.label || ''
          });
          lineSeries.setData(overlay.data.map((d) => ({
            time: typeof d.time === 'number' ? d.time : Math.floor(new Date(d.time).getTime() / 1000),
            value: d.value
          })));
        }
      });

      // Fibonacci levels (horizontal lines)
      fibLevels.forEach((level) => {
        series.createPriceLine({
          price: level.price,
          color: level.color || '#a855f7',
          lineWidth: 1,
          lineStyle: 2,
          title: level.label || ''
        });
      });

      // Entry points (horizontal lines)
      entryPoints.forEach((ep) => {
        series.createPriceLine({
          price: ep.price,
          color: ep.color || '#ffc107',
          lineWidth: 2,
          lineStyle: 0,
          title: ep.label || ''
        });
      });

    } else {
      // Line chart
      const series = chart.addLineSeries({
        color: '#3b82f6',
        lineWidth: 2
      });
      series.setData(formatted.map((d) => ({ time: d.time, value: d.close })));
    }

    chart.timeScale().fitContent();

    // Resize observer
    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [data, type, height, overlays, fibLevels, entryPoints]);

  return <div ref={containerRef} style={{ width: '100%', height: `${height}px` }} />;
}
