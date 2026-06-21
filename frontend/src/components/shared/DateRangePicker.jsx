import { useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { DATE_PRESETS } from '../../config/constants';

function toISODate(date) {
  return date.toISOString().split('T')[0];
}

export default function DateRangePicker({ startDate, endDate, onChange }) {
  const handlePreset = useCallback(
    (days) => {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - days);
      onChange({ startDate: toISODate(start), endDate: toISODate(end) });
    },
    [onChange]
  );

  const handleStartChange = useCallback(
    (e) => {
      onChange({ startDate: e.target.value, endDate });
    },
    [onChange, endDate]
  );

  const handleEndChange = useCallback(
    (e) => {
      onChange({ startDate, endDate: e.target.value });
    },
    [onChange, startDate]
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
      <div className="flex items-center gap-2">
        <label htmlFor="date-range-start" className="sr-only">
          Start date
        </label>
        <input
          id="date-range-start"
          type="date"
          value={startDate || ''}
          onChange={handleStartChange}
          className={clsx(
            'rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500',
            'transition-shadow motion-reduce:transition-none'
          )}
          aria-label="Start date"
        />

        <span className="text-foreground-muted text-sm" aria-hidden="true">
          –
        </span>

        <label htmlFor="date-range-end" className="sr-only">
          End date
        </label>
        <input
          id="date-range-end"
          type="date"
          value={endDate || ''}
          onChange={handleEndChange}
          className={clsx(
            'rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500',
            'transition-shadow motion-reduce:transition-none'
          )}
          aria-label="End date"
        />
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {DATE_PRESETS.map((preset) => (
          <button
            key={preset.days}
            type="button"
            onClick={() => handlePreset(preset.days)}
            className={clsx(
              'px-3 py-1.5 text-xs font-medium rounded-full border border-border',
              'bg-surface-raised/80 text-foreground-muted',
              'hover:bg-surface-raised hover:text-foreground',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none',
              'transition-colors motion-reduce:transition-none'
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

DateRangePicker.propTypes = {
  startDate: PropTypes.string,
  endDate: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};
