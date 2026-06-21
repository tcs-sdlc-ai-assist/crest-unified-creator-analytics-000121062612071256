import PropTypes from 'prop-types';
import clsx from 'clsx';

const statusStyles = {
  success: 'bg-success/15 text-success border-success/30',
  warning: 'bg-warning/15 text-warning border-warning/30',
  error: 'bg-error/15 text-error border-error/30',
  info: 'bg-info/15 text-info border-info/30',
  default: 'bg-surface-raised text-foreground-muted border-border',
};

export default function StatusBadge({ status = 'default', children }) {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border',
        statusStyles[status] || statusStyles.default
      )}
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'default']),
  children: PropTypes.node.isRequired,
};
