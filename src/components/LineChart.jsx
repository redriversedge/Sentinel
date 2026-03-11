import { useEffect, useRef } from 'preact/hooks';
import { Chart, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip, LineController } from 'chart.js';

Chart.register(LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip, LineController);

export function LineChart({ data, labels, color = '#3b82f6', fill = true, height = 200 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: labels || data.map((_, i) => `${i}`),
        datasets: [{
          data,
          borderColor: color,
          backgroundColor: fill ? `${color}15` : 'transparent',
          fill,
          tension: 0.3,
          pointRadius: 0,
          pointHitRadius: 10,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0a0a1a',
            titleColor: '#e8e8f0',
            bodyColor: '#8888a8',
            borderColor: '#1a1a30',
            borderWidth: 1
          }
        },
        scales: {
          x: {
            grid: { color: '#1a1a30' },
            ticks: { color: '#8888a8', font: { size: 10 }, maxTicksLimit: 8 }
          },
          y: {
            grid: { color: '#1a1a30' },
            ticks: { color: '#8888a8', font: { size: 10 } }
          }
        }
      }
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data, labels, color, fill]);

  return <canvas ref={canvasRef} style={{ height: `${height}px` }} />;
}
