import PropTypes from 'prop-types';
import clsx from 'clsx';
import Avatar from '../ui/Avatar';
import DropdownMenu from '../ui/DropdownMenu';

export default function Header({ onMenuClick, className }) {
  const userMenuItems = [
    {
      label: 'Settings',
      onClick: () => {},
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1.08-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1.08 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001.08 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1.08z" />
        </svg>
      ),
    },
    {
      label: 'Log out',
      onClick: () => {},
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      ),
    },
  ];

  return (
    <header
      className={clsx(
        'sticky top-0 z-30 h-16 flex items-center justify-between px-4 sm:px-6',
        'bg-surface/80 backdrop-blur-xl border-b border-border',
        'transition-colors motion-reduce:transition-none',
        className
      )}
    >
      {/* Left: hamburger (mobile) + logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-full text-foreground-muted hover:text-foreground hover:bg-surface-raised transition-colors motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Open menu"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <span className="text-lg font-display font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent lg:hidden">
          Crest
        </span>
      </div>

      {/* Center: workspace switcher placeholder */}
      <div className="hidden sm:flex items-center gap-2 text-sm text-foreground-muted">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
        <span>My Workspace</span>
      </div>

      {/* Right: user avatar dropdown */}
      <DropdownMenu
        trigger={
          <button className="outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full" aria-label="User menu">
            <Avatar name="Demo User" size="sm" />
          </button>
        }
        items={userMenuItems}
      />
    </header>
  );
}

Header.propTypes = {
  onMenuClick: PropTypes.func.isRequired,
  className: PropTypes.string,
};
