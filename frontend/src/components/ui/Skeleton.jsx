import PropTypes from 'prop-types';
import clsx from 'clsx';

export default function Skeleton({ width, height, rounded = false, className }) {
  return (
    <div
      className={clsx(
        'animate-pulse bg-surface-raised',
        rounded ? 'rounded-full' : 'rounded-xl',
        className
      )}
      style={{
        width: width || '100%',
        height: height || '1rem',
      }}
      aria-hidden="true"
    />
  );
}

Skeleton.propTypes = {
  width: PropTypes.string,
  height: PropTypes.string,
  rounded: PropTypes.bool,
  className: PropTypes.string,
};
