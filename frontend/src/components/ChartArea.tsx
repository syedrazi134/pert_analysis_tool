import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import React from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { useCost } from '../context/CostContext';

// Register all required Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

/**
 * ChartArea: Renders two charts side-by-side.
 *   1. Bar chart  — Estimated vs. Actual by category
 *   2. Line chart — Variance over time (sorted by date)
 */
const ChartArea: React.FC = () => {
  const { entries } = useCost();

  if (entries.length === 0) return null;

  // ── Bar Chart: group by category ────────────────────────────────────────
  const categoryMap = new Map<string, { estimated: number; actual: number }>();
  entries.forEach((e) => {
    const existing = categoryMap.get(e.category) ?? { estimated: 0, actual: 0 };
    categoryMap.set(e.category, {
      estimated: existing.estimated + e.estimatedCost,
      actual: existing.actual + e.actualCost,
    });
  });

  const barLabels = Array.from(categoryMap.keys());
  const barData = {
    labels: barLabels,
    datasets: [
      {
        label: 'Estimated Cost ($)',
        data: barLabels.map((k) => categoryMap.get(k)!.estimated),
        backgroundColor: 'rgba(102, 126, 234, 0.7)',
        borderColor: '#667eea',
        borderWidth: 2,
        borderRadius: 6,
      },
      {
        label: 'Actual Cost ($)',
        data: barLabels.map((k) => categoryMap.get(k)!.actual),
        backgroundColor: 'rgba(118, 75, 162, 0.7)',
        borderColor: '#764ba2',
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  // ── Line Chart: variance over time ───────────────────────────────────────
  const sorted = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const lineData = {
    labels: sorted.map((e) => new Date(e.date).toLocaleDateString()),
    datasets: [
      {
        label: 'Variance ($)',
        data: sorted.map((e) => e.variance),
        borderColor: '#f44336',
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: sorted.map((e) =>
          Math.abs(e.percentageVariance) > 25 ? '#e91e63' : '#f44336'
        ),
        pointRadius: sorted.map((e) =>
          Math.abs(e.percentageVariance) > 25 ? 6 : 4
        ),
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: 'Estimated vs Actual Cost by Category' },
    },
    scales: {
      y: { beginAtZero: true, ticks: { callback: (v: number | string) => `$${v}` } },
    },
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: 'Variance Over Time' },
    },
    scales: {
      y: { ticks: { callback: (v: number | string) => `$${v}` } },
    },
  };

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>📈 Charts</h2>
      <div style={styles.grid}>
        <div style={styles.chartBox}>
          <Bar data={barData} options={barOptions} />
        </div>
        <div style={styles.chartBox}>
          <Line data={lineData} options={lineOptions} />
        </div>
      </div>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: 24,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    marginBottom: 24,
  },
  heading: { marginBottom: 20, fontSize: 18, color: '#1a1a2e' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: 24,
  },
  chartBox: { minHeight: 280 },
};

export default ChartArea;
