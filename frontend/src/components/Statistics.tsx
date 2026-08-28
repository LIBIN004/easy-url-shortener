import {
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { StatsPoint } from '../api/types';

interface StatisticsProps {
  points: StatsPoint[];
}

function shortLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDate();
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  return `${String(day).padStart(2, '0')}th ${weekday}`;
}

export default function Statistics({ points }: StatisticsProps) {
  const data = points.map((p) => ({
    label: shortLabel(p.date),
    'URL Clicks': p.clicks,
    'URL Creations': p.creations,
  }));

  return (
    <section className="statistics">
      <div className="statistics__header">Statistics</div>
      <div className="statistics__body">
        <h3 className="statistics__title">Recent Statistics of Click Counts</h3>
        <div className="statistics__chart">
          <ResponsiveContainer width="100%" height={380}>
            <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#eef0f3" vertical={true} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} />
              <Tooltip />
              <Legend
                verticalAlign="top"
                align="center"
                iconType="plainline"
                wrapperStyle={{ paddingBottom: 10 }}
              />
              <Bar dataKey="URL Creations" fill="#4aa3e0" barSize={28} radius={[2, 2, 0, 0]} />
              <Area
                type="monotone"
                dataKey="URL Clicks"
                stroke="none"
                fill="#d9dbe0"
                fillOpacity={0.5}
              />
              <Line
                type="monotone"
                dataKey="URL Clicks"
                stroke="#3bbfa3"
                strokeWidth={2}
                dot={{ r: 3, fill: '#3bbfa3' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
