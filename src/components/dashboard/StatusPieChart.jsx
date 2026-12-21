import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartPie } from 'lucide-react';
import EmptyState from '../ui/EmptyState.jsx';
import {
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
  STATUS_CHART_COLORS,
} from '../../utils/constants.js';

/**
 * Donut chart showing the count of Todo, In Progress, and Completed tasks.
 * `data` comes straight from GET /api/dashboard/stats.
 */
export default function StatusPieChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <EmptyState
        icon={ChartPie}
        title="No status data yet"
        description="Create your first task and a live breakdown of Todo, In Progress, and Completed will appear here."
        className="py-10"
      />
    );
  }

  return (
    <div>
      <div className="relative h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              cornerRadius={6}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={STATUS_CHART_COLORS[entry.name] || '#c7cdbf'}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              itemStyle={CHART_TOOLTIP_ITEM_STYLE}
              labelStyle={CHART_TOOLTIP_LABEL_STYLE}
              formatter={(value, name) => [
                `${value} ${value === 1 ? 'task' : 'tasks'}`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl leading-none font-extrabold tracking-tight text-ink">
            {total}
          </span>
          <span className="mt-1 text-[11px] font-semibold text-muted-dark">
            Total tasks
          </span>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 xl:grid-cols-1">
        {data.map((item) => {
          const percent = total === 0 ? 0 : Math.round((item.value / total) * 100);

          return (
            <li
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-xl bg-surface/80 px-3 py-2.5"
            >
              <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-muted-dark">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: STATUS_CHART_COLORS[item.name] || '#c7cdbf',
                  }}
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 text-xs font-bold text-ink">
                {item.value}
                <span className="font-medium text-muted-dark"> · {percent}%</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
