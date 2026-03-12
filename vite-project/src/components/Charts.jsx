import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Pie, Bar } from 'react-chartjs-2';
import { CAT_COLORS, CATEGORIES } from '../App';

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler
);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const tooltipStyle = {
  backgroundColor: 'var(--card)',
  titleColor: 'var(--text)',
  bodyColor: 'var(--text)',
  borderColor: 'var(--border)',
  borderWidth: 1,
};

export function MonthlyLineChart({ transactions }) {
  const monthlyData = MONTHS.map((_, i) =>
    transactions.filter(t => new Date(t.date).getMonth() === i).reduce((s, t) => s + t.amount, 0)
  );

  return (
    <Line
      data={{
        labels: MONTHS,
        datasets: [{
          label: 'Spent',
          data: monthlyData,
          borderColor: 'var(--accent)',
          backgroundColor: 'rgba(99,102,241,0.08)',
          borderWidth: 2.5,
          pointBackgroundColor: 'var(--accent)',
          pointRadius: 4,
          fill: true,
          tension: 0.4,
        }]
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...tooltipStyle, callbacks: { label: c => `₨ ${c.raw.toLocaleString()}` } }
        },
        scales: {
          x: { grid: { color: 'var(--border)' }, ticks: { color: 'var(--text)', font: { size: 11 } } },
          y: { grid: { color: 'var(--border)' }, ticks: { color: 'var(--text)', font: { size: 11 }, callback: v => `₨${(v/1000).toFixed(0)}k` } }
        }
      }}
    />
  );
}

export function CategoryPieChart({ transactions }) {
  const data = CATEGORIES.map(c =>
    transactions.filter(t => t.category === c).reduce((s, t) => s + t.amount, 0)
  );

  return (
    <Pie
      data={{
        labels: CATEGORIES,
        datasets: [{
          data,
          backgroundColor: CATEGORIES.map(c => CAT_COLORS[c]),
          borderWidth: 3,
          borderColor: 'var(--bg)',
        }]
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { color: 'var(--text)', font: { size: 12 }, padding: 10 } },
          tooltip: { ...tooltipStyle, callbacks: { label: c => `₨ ${c.raw.toLocaleString()}` } }
        }
      }}
    />
  );
}

export function BudgetBarChart({ transactions, budgets }) {
  const spent  = CATEGORIES.map(c => transactions.filter(t => t.category === c).reduce((s, t) => s + t.amount, 0));
  const budget = CATEGORIES.map(c => budgets[c]);

  return (
    <Bar
      data={{
        labels: CATEGORIES,
        datasets: [
          { label: 'Budget', data: budget, backgroundColor: 'rgba(99,102,241,0.35)', borderRadius: 6 },
          { label: 'Spent',  data: spent,  backgroundColor: 'var(--accent)', borderRadius: 6 },
        ]
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: 'var(--text)', font: { size: 12 } } },
          tooltip: { ...tooltipStyle, callbacks: { label: c => `₨ ${c.raw.toLocaleString()}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: 'var(--text)', font: { size: 12 } } },
          y: { grid: { color: 'var(--border)' }, ticks: { color: 'var(--text)', callback: v => `₨${(v/1000).toFixed(0)}k` } }
        }
      }}
    />
  );
}