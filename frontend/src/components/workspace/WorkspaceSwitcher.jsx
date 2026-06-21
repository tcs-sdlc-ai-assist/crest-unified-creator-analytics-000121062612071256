import PropTypes from 'prop-types';
import clsx from 'clsx';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

export default function WorkspaceSwitcher({ workspaces, currentWorkspace, onSwitch }) {
  if (!currentWorkspace) return null;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className={clsx(
            'inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium',
            'bg-surface-raised/80 backdrop-blur border border-border text-foreground',
            'hover:bg-surface-raised transition-colors motion-reduce:transition-none',
            'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none'
          )}
          aria-label="Switch workspace"
        >
          <div className="flex-shrink-0 w-6 h-6 rounded-lg bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center text-[10px] font-bold text-white">
            {currentWorkspace.name?.[0]?.toUpperCase() || 'W'}
          </div>
          <span className="truncate max-w-[10rem]">{currentWorkspace.name}</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-foreground-muted"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          className={clsx(
            'z-50 min-w-[12rem] rounded-xl bg-surface border border-border shadow-lg p-1',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            'motion-reduce:transition-none'
          )}
        >
          <DropdownMenu.Label className="px-3 py-1.5 text-xs font-medium text-foreground-muted">
            Workspaces
          </DropdownMenu.Label>

          {workspaces.map((ws) => {
            const isActive = ws.id === currentWorkspace.id;
            return (
              <DropdownMenu.Item
                key={ws.id}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 text-sm rounded-lg cursor-pointer outline-none transition-colors',
                  isActive
                    ? 'bg-primary-600/10 text-primary-400 font-medium'
                    : 'text-foreground hover:bg-surface-raised focus:bg-surface-raised'
                )}
                onSelect={() => {
                  if (!isActive) onSwitch(ws.id);
                }}
                aria-current={isActive ? 'true' : undefined}
              >
                <div className="flex-shrink-0 w-5 h-5 rounded-md bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center text-[9px] font-bold text-white">
                  {ws.name?.[0]?.toUpperCase() || 'W'}
                </div>
                <span className="truncate">{ws.name}</span>
                {isActive && (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="ml-auto flex-shrink-0"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

WorkspaceSwitcher.propTypes = {
  workspaces: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  currentWorkspace: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  }),
  onSwitch: PropTypes.func.isRequired,
};
