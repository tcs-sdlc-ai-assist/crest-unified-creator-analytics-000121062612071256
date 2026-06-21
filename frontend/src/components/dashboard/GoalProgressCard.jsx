import PropTypes from 'prop-types';
import Card from '../ui/Card';
import { formatNumber, formatPercent, formatDate } from '../../utils/formatters';

export default function GoalProgressCard({ goal }) {
  const { metric, target, currentValue, progressPercent, deadline } = goal;
  const clampedPercent = Math.min(Math.max(progressPercent ?? 0, 0), 100);

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground truncate">{metric}</h3>
        <span className="text-xs font-medium text-foreground-muted whitespace-nowrap ml-2">
          {formatPercent(clampedPercent / 100)}
        </span>
      </div>

      <div className="relative w-full h-2.5 rounded-full bg-surface-raised overflow-hidden" role="progressbar" aria-valuenow={clampedPercent} aria-valuemin={0} aria-valuemax={100} aria-label={`${metric} progress`}>
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary-600 to-secondary-500 transition-all duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-foreground-muted">
        <span>
          <span className="font-medium text-foreground">{formatNumber(currentValue)}</span>
          {' / '}
          {formatNumber(target)}
        </span>
        {deadline && (
          <span className="flex items-center gap-1">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {formatDate(deadline)}
          </span>
        )}
      </div>
    </Card>
  );
}

GoalProgressCard.propTypes = {
  goal: PropTypes.shape({
    metric: PropTypes.string.isRequired,
    target: PropTypes.number.isRequired,
    currentValue: PropTypes.number.isRequired,
    progressPercent: PropTypes.number.isRequired,
    deadline: PropTypes.string,
  }).isRequired,
};
