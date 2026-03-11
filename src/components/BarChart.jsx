import { useEffect, useRef } from 'preact/hooks';
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip, BarController } from 'chart.js';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, BarController);

export function BarChart({ data, labels, height = 200 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: labels || data.map((_, i) => `${i}`),
        datasets: [{
          data,
          backgroundColor: data.map((v) => v >= 0 ? 'rgba(0, 210, 106, 0.7)' : 'rgba(255, 71, 87, 0.7)'),
          borderColor: data.map((v) => v >= 0 ? '#00d26a' : '#ff4757'),
          borderWidth: 1,
          borderRadius: 3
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
            ticks: { color: '#8888a8', font: { size: 10 } }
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
  }, [data, labels]);

  return <canvas ref={canvasRef} style={{ height: `${height}px` }} />;
}
