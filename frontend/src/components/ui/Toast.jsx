import { useEffect } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const variantStyles = {
  success: 'bg-success/15 border-success/30 text-success',
  error: 'bg-error/15 border-error/30 text-error',
  info: 'bg-info/15 border-info/30 text-info',
};

export default function Toast({ message, variant = 'info', onClose, duration = 5000 }) {
  useEffect(() => {
    if (!duration) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={clsx(
        'flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-elevated',
        'transition-all duration-300 ease-out motion-reduce:transition-none',
        variantStyles[variant]
      )}
    >
      <span className="text-sm font-medium flex-1">{message}</span>
      <button
        onClick={onClose}
        className="shrink-0 rounded-full p-1 hover:bg-white/10 transition-colors motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Dismiss notification"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}

Toast.propTypes = {
  message: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(['success', 'error', 'info']),
  onClose: PropTypes.func.isRequired,
  duration: PropTypes.number,
};
