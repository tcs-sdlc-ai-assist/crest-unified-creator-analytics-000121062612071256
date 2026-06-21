import { useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';
import { formatDate } from '../../utils/formatters';
import { ROLES } from '../../config/constants';

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const roleBadgeStatus = {
  admin: 'info',
  member: 'default',
};

export default function MemberRow({ member, onUpdateRole, onRemove, isCurrentUser = false }) {
  const { id, displayName, email, role, joinedAt } = member;
  const [menuOpen, setMenuOpen] = useState(false);

  const otherRole = role === ROLES.ADMIN ? ROLES.MEMBER : ROLES.ADMIN;

  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-surface-raised/50 transition-colors motion-reduce:transition-none">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center text-xs font-bold text-white">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {displayName}
              {isCurrentUser && (
                <span className="ml-1.5 text-xs text-foreground-muted">(you)</span>
              )}
            </p>
            <p className="text-xs text-foreground-muted truncate">{email}</p>
          </div>
        </div>
      </td>

      <td className="py-3 px-4">
        <StatusBadge status={roleBadgeStatus[role] || 'default'}>
          {role}
        </StatusBadge>
      </td>

      <td className="py-3 px-4 text-xs text-foreground-muted whitespace-nowrap">
        {formatDate(joinedAt)}
      </td>

      <td className="py-3 px-4 text-right">
        {!isCurrentUser && (
          <div className="flex items-center justify-end gap-2">
            <DropdownMenu.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenu.Trigger asChild>
                <Button variant="ghost" size="sm" aria-label="Member actions">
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
                  >
                    <circle cx="12" cy="5" r="1" />
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="12" cy="19" r="1" />
                  </svg>
                </Button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={4}
                  className={clsx(
                    'z-50 min-w-[10rem] rounded-xl bg-surface border border-border shadow-lg p-1',
                    'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                    'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
                    'motion-reduce:transition-none'
                  )}
                >
                  <DropdownMenu.Item
                    className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded-lg cursor-pointer outline-none hover:bg-surface-raised focus:bg-surface-raised transition-colors"
                    onSelect={() => onUpdateRole(id, otherRole)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    Change to {otherRole}
                  </DropdownMenu.Item>

                  <DropdownMenu.Separator className="my-1 h-px bg-border" />

                  <DropdownMenu.Item
                    className="flex items-center gap-2 px-3 py-2 text-sm text-error rounded-lg cursor-pointer outline-none hover:bg-error/10 focus:bg-error/10 transition-colors"
                    onSelect={() => onRemove(id)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="8.5" cy="7" r="4" />
                      <line x1="18" y1="11" x2="23" y2="11" />
                    </svg>
                    Remove member
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        )}
      </td>
    </tr>
  );
}

MemberRow.propTypes = {
  member: PropTypes.shape({
    id: PropTypes.string.isRequired,
    userId: PropTypes.string,
    displayName: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    joinedAt: PropTypes.string.isRequired,
  }).isRequired,
  onUpdateRole: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  isCurrentUser: PropTypes.bool,
};
