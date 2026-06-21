import PropTypes from 'prop-types';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';
import PlatformIcon from './PlatformIcon';
import { formatDate } from '../../utils/formatters';

const statusMap = {
  active: 'success',
  inactive: 'default',
  error: 'error',
  pending: 'warning',
};

export default function ConnectionCard({ connection, onSync, onDelete, syncing = false }) {
  const { connectionId, platform, status, createdAt } = connection;
  const badgeStatus = statusMap[status] || 'default';

  return (
    <Card className="p-5">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 rounded-xl bg-gradient-to-br from-primary-600/10 to-secondary-500/10 p-3">
          <PlatformIcon platform={platform} size={24} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-semibold text-foreground capitalize truncate">
              {platform}
            </h3>
            <StatusBadge status={badgeStatus}>
              {status}
            </StatusBadge>
          </div>

          <p className="text-xs text-foreground-muted">
            Connected {formatDate(createdAt)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onSync(connectionId)}
          loading={syncing}
          disabled={syncing}
        >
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
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          {syncing ? 'Syncing…' : 'Sync'}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(connectionId)}
        >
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
            className="text-error"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
          Delete
        </Button>
      </div>
    </Card>
  );
}

ConnectionCard.propTypes = {
  connection: PropTypes.shape({
    connectionId: PropTypes.string.isRequired,
    platform: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  onSync: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  syncing: PropTypes.bool,
};
