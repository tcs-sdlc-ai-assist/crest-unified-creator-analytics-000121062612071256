import PropTypes from 'prop-types';
import clsx from 'clsx';

export default function Footer({ className }) {
  return (
    <footer
      className={clsx(
        'border-t border-border px-6 py-4 text-xs text-foreground-muted flex items-center justify-between',
        className
      )}
    >
      <span>&copy; {new Date().getFullYear()} Crest. All rights reserved.</span>
      <span>v1.0.0</span>
    </footer>
  );
}

Footer.propTypes = {
  className: PropTypes.string,
};
