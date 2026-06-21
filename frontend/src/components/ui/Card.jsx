import PropTypes from 'prop-types';
import clsx from 'clsx';

export default function Card({ children, className, hoverable = false }) {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-surface border border-border shadow-md',
        'transition-all duration-200 ease-out motion-reduce:transition-none',
        hoverable && 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  hoverable: PropTypes.bool,
};
