import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartColumn } from 'lucide-react';
import EmptyState from '../ui/EmptyState.jsx';
import {
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/constants.js';

/**
 * Bar chart of tasks created on each of the last seven calendar days.
 * The API always returns seven entries (oldest to today), including zeros.
 */
export default function WeeklyActivityChart({ data = [] }) {
  const hasActivity = data.some((day) => day.tasks > 0);

  if (!hasActivity) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="A quiet week so far"
        description="Tasks you create will appear here as a simple seven-day activity chart."
        className="py-10"
      />
    );
  }

  return (
    <div className="h-72 w-full min-w-0 sm:h-[318px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e5e8e0"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#697064', fontSize: 12, fontWeight: 600 }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#697064', fontSize: 12 }}
            width={44}
          />
          <Tooltip
            cursor={{ fill: 'rgba(101, 113, 83, 0.06)' }}
            contentStyle={CHART_TOOLTIP_STYLE}
            itemStyle={CHART_TOOLTIP_ITEM_STYLE}
            labelStyle={CHART_TOOLTIP_LABEL_STYLE}
            formatter={(value) => [
              `${value} ${value === 1 ? 'task' : 'tasks'} created`,
              'Activity',
            ]}
          />
          <Bar dataKey="tasks" fill="#657153" radius={[8, 8, 2, 2]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
