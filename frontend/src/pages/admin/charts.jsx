import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
);
ChartJS.defaults.animation = false;
ChartJS.defaults.color = '#b4bfce';
ChartJS.defaults.borderColor = '#3a4558';

const BLUE = '#90cdf4';
const MUTED = '#4f5d75';
const PANEL = '#232b3a';

const monthLabel = month =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });

const lineOptions = {
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, ticks: { precision: 0, maxTicksLimit: 6 } },
  },
};

export const ViewsChart = ({ timeline }) => (
  <Line
    options={lineOptions}
    data={{
      labels: timeline.map(item => monthLabel(item.month)),
      datasets: [
        {
          label: 'Total views',
          data: timeline.map(item => item.views),
          borderColor: BLUE,
          backgroundColor: 'rgba(144, 205, 244, 0.12)',
          borderWidth: 2,
          pointRadius: 3,
          fill: true,
        },
      ],
    }}
    role="img"
    aria-label="Total views at the end of each of the last 12 months"
  />
);

const doughnutOptions = {
  maintainAspectRatio: false,
  cutout: '68%',
  plugins: { legend: { position: 'bottom' } },
};

export const SubscribersChart = ({ subscribed, total }) => (
  <Doughnut
    options={doughnutOptions}
    data={{
      labels: ['Subscribed', 'Not subscribed'],
      datasets: [
        {
          data: [subscribed, total - subscribed],
          backgroundColor: [BLUE, MUTED],
          borderColor: PANEL,
          borderWidth: 2,
        },
      ],
    }}
    role="img"
    aria-label={`${subscribed} of ${total} users are subscribed`}
  />
);
