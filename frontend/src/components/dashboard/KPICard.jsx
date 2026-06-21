import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import Card from '../ui/Card';
import { formatNumber, formatDelta, formatPercent } from '../../utils/formatters';

export default function KPICard({ metric, value, previousValue, delta, deltaPercent, icon }) {
  const [displayValue, setDisplayValue] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (value == null) {
      setDisplayValue(0);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const duration = 600;
    const from = 0;
    const to = value;

    const animate = (timestamp) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(from + (to - from) * eased));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    startRef.current = null;
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value]);

  const isPositive = delta != null && delta > 0;
  const isNegative = delta != null && delta < 0;

  return (
    <Card className="relative overflow-hidden p-5">
      <div
        className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-600 to-secondary-500 rounded-l-2xl"
        aria-hidden="true"
      />

      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground-muted truncate">{metric}</p>
          <p className="mt-1 text-3xl font-bold text-foreground tracking-tight">
            {formatNumber(displayValue)}
          </p>

          {delta != null && (
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={clsx(
                  'inline-flex items-center gap-0.5 text-sm font-medium',
                  isPositive && 'text-success',
                  isNegative && 'text-error',
                  !isPositive && !isNegative && 'text-foreground-muted'
                )}
              >
                {isPositive && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                )}
                {isNegative && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                )}
                {formatDelta(delta)}
              </span>

              {deltaPercent != null && (
                <span className="text-xs text-foreground-muted">
                  ({formatPercent(deltaPercent)})
                </span>
              )}
            </div>
          )}
        </div>

        {icon && (
          <div className="ml-4 flex-shrink-0 rounded-xl bg-gradient-to-br from-primary-600/10 to-secondary-500/10 p-3 text-primary-500">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}

KPICard.propTypes = {
  metric: PropTypes.string.isRequired,
  value: PropTypes.number,
  previousValue: PropTypes.number,
  delta: PropTypes.number,
  deltaPercent: PropTypes.number,
  icon: PropTypes.node,
};
