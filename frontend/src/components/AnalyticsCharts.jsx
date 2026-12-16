import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { STATUS_COLORS } from '../utils/taskHelpers';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className="rounded-xl px-3 py-2 text-xs"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-elevated)',
        color: 'var(--text-primary)',
      }}
    >
      {label && (
        <p className="mb-1 font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </p>
      )}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 py-0.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.color }}
          />
          <span style={{ color: 'var(--text-secondary)' }}>{entry.name}:</span>
          <span className="font-bold tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsCharts({ stats, showExtended = false }) {
  const total = stats.total || 0;
  const completed = stats.completed || 0;
  const inProgress = stats.inProgress || 0;
  const todo = stats.todo || 0;
  const pct = stats.completionPercentage || 0;

  const statusData = [
    { name: 'Completed', value: completed, color: STATUS_COLORS.Completed },
    { name: 'In Progress', value: inProgress, color: STATUS_COLORS['In Progress'] },
    { name: 'To Do', value: todo, color: STATUS_COLORS['To Do'] },
  ];

  const nonZeroStatusData = statusData.filter((d) => d.value > 0);

  const priorityData = [
    { name: 'High', value: stats.byPriority?.High || 0, color: '#F06B78' },
    { name: 'Medium', value: stats.byPriority?.Medium || 0, color: '#F59E0B' },
    { name: 'Low', value: stats.byPriority?.Low || 0, color: '#32B889' },
  ];

  const weeklyData = stats.weeklyActivity || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Status Distribution Donut Chart (Recharts) */}
        <div className="tf-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3
                className="font-display text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Status Distribution
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Real-time breakdown across your tasks
              </p>
            </div>
            <span
              className="rounded-full px-3 py-1 text-xs font-bold tabular-nums"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
                color: 'var(--accent-primary)',
              }}
            >
              {pct}% Complete
            </span>
          </div>

          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      nonZeroStatusData.length > 0
                        ? nonZeroStatusData
                        : [{ name: 'No tasks', value: 1, color: 'var(--bg-elevated)' }]
                    }
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={74}
                    paddingAngle={nonZeroStatusData.length > 1 ? 3 : 0}
                    stroke="none"
                    animationDuration={320}
                  >
                    {(nonZeroStatusData.length > 0
                      ? nonZeroStatusData
                      : [{ color: 'var(--bg-elevated)' }]
                    ).map((entry, idx) => (
                      <Cell key={`status-cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  {nonZeroStatusData.length > 0 && <Tooltip content={<ChartTooltip />} />}
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className="font-display text-2xl font-extrabold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {pct}%
                </span>
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Done
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3.5">
              {statusData.map((seg) => {
                const share = total > 0 ? Math.round((seg.value / total) * 100) : 0;
                return (
                  <div key={seg.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className="flex items-center gap-2 font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: seg.color }}
                        />
                        {seg.name}
                      </span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {seg.value}{' '}
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>
                          ({share}%)
                        </span>
                      </span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--bg-elevated)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${share}%`, backgroundColor: seg.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Priority Distribution (Recharts BarChart) */}
        <div className="tf-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3
                className="font-display text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Priority Breakdown
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Workload distribution by urgency
              </p>
            </div>
            <span
              className="text-xs font-semibold tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {completed} of {total} done
            </span>
          </div>

          <div
            className="mt-4 rounded-xl p-3.5"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Overall Completion Progress
              </span>
              <span className="font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {pct}%
              </span>
            </div>
            <div
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--bg-card)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                }}
              />
            </div>
          </div>

          <div className="mt-4 h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={62}
                  tick={{ fill: 'var(--text-primary)', fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--bg-elevated)' }} />
                <Bar
                  dataKey="value"
                  name="Tasks"
                  radius={[0, 8, 8, 0]}
                  barSize={20}
                  animationDuration={320}
                >
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {showExtended && (
        <div className="tf-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3
                className="font-display text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                7-Day Productivity Activity
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Tasks created vs. tasks completed over the last 7 days (from live database records)
              </p>
            </div>
          </div>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="tfCreatedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6485FF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6485FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="tfCompletedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#32B889" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#32B889" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#6485FF"
                  strokeWidth={2.2}
                  fill="url(#tfCreatedGrad)"
                  animationDuration={320}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#32B889"
                  strokeWidth={2.2}
                  fill="url(#tfCompletedGrad)"
                  animationDuration={320}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
