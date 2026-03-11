import { useEffect, useRef } from 'preact/hooks';
import { Chart, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';

Chart.register(ArcElement, Tooltip, Legend, DoughnutController);

export function PieChart({ data, labels, colors, height = 250 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: labels || data.map((_, i) => `Item ${i + 1}`),
        datasets: [{
          data,
          backgroundColor: colors || [
            '#3b82f6', '#00d26a', '#ff4757', '#ffc107', '#a855f7',
            '#06b6d4', '#ff8c00', '#ec4899', '#14b8a6', '#8b5cf6', '#f97316'
          ],
          borderColor: '#0a0a1a',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#8888a8',
              font: { size: 11 },
              padding: 12,
              usePointStyle: true,
              pointStyleWidth: 8
            }
          },
          tooltip: {
            backgroundColor: '#0a0a1a',
            titleColor: '#e8e8f0',
            bodyColor: '#8888a8',
            borderColor: '#1a1a30',
            borderWidth: 1
          }
        },
        cutout: '60%'
      }
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data, labels, colors]);

  return <canvas ref={canvasRef} style={{ height: `${height}px` }} />;
}
