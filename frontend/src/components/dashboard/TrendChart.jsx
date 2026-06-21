import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import Skeleton from '../ui/Skeleton';

const CHART_COLOR = '#7c3aed';
const CHART_GRADIENT_ID = 'trendChartGradient';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-xl bg-surface border border-border shadow-lg px-3 py-2 text-sm">
      <p className="text-foreground-muted text-xs mb-1">{label}</p>
      <p className="font-semibold text-foreground">
        {payload[0].value?.toLocaleString()}
      </p>
    </div>
  );
}

CustomTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.array,
  label: PropTypes.string,
};

export default function TrendChart({ data, metric = 'followers', loading = false }) {
  if (loading) {
    return (
      <div className="w-full space-y-3">
        <Skeleton width="100%" height="2rem" />
        <Skeleton width="100%" height="16rem" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-foreground-muted text-sm">
        No data available
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={CHART_GRADIENT_ID} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLOR} stopOpacity={0.3} />
              <stop offset="100%" stopColor={CHART_COLOR} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #2a3350)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: 'var(--color-foreground-muted, #94a3b8)' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: 'var(--color-foreground-muted, #94a3b8)' }}
            tickLine={false}
            axisLine={false}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey={metric}
            stroke={CHART_COLOR}
            strokeWidth={2.5}
            fill={`url(#${CHART_GRADIENT_ID})`}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, fill: CHART_COLOR }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

TrendChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string,
      followers: PropTypes.number,
      views: PropTypes.number,
      engagement: PropTypes.number,
    })
  ),
  metric: PropTypes.string,
  loading: PropTypes.bool,
};
