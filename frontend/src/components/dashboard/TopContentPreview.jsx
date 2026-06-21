import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Skeleton from '../ui/Skeleton';
import PlatformIcon from '../connections/PlatformIcon';
import { formatNumber } from '../../utils/formatters';

function ContentItem({ item }) {
  return (
    <Card hoverable className="p-4">
      <Link to={`/content/${item.id}`} className="block group">
        <div className="flex items-start gap-3">
          <PlatformIcon platform={item.platform} size={20} className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate group-hover:text-primary-400 transition-colors motion-reduce:transition-none">
              {item.title}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="text-foreground-muted"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span className="text-xs font-medium text-foreground-muted">
                {formatNumber(item.engagement)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </Card>
  );
}

ContentItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    platform: PropTypes.string.isRequired,
    engagement: PropTypes.number.isRequired,
    url: PropTypes.string,
  }).isRequired,
};

export default function TopContentPreview({ items, loading = false }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} width="100%" height="4.5rem" />
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-foreground-muted text-sm">
        No content yet
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.slice(0, 3).map((item) => (
        <ContentItem key={item.id} item={item} />
      ))}
    </div>
  );
}

TopContentPreview.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      platform: PropTypes.string.isRequired,
      engagement: PropTypes.number.isRequired,
      url: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
};
