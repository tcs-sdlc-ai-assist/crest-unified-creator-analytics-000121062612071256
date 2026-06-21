import { useState, useMemo } from 'react';
import clsx from 'clsx';
import useUiStore from '../stores/uiStore';
import { useConnections } from '../hooks/useConnections';
import { useTrends } from '../hooks/useTrends';
import DateRangePicker from '../components/shared/DateRangePicker';
import TrendChart from '../components/dashboard/TrendChart';
import PlatformIcon from '../components/connections/PlatformIcon';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';

const METRIC_OPTIONS = [
  { value: 'followers', label: 'Followers' },
  { value: 'views', label: 'Views' },
  { value: 'engagement', label: 'Engagement' },
];

export default function PlatformTrendsPage() {
  const { dateRange, setDateRange } = useUiStore();
  const { startDate, endDate } = dateRange;

  const {
    data: connectionsData,
    isLoading: connectionsLoading,
    isError: connectionsError,
    error: connectionsErr,
    refetch: refetchConnections,
  } = useConnections();

  const connections = useMemo(() => {
    if (!connectionsData) return [];
    return Array.isArray(connectionsData) ? connectionsData : connectionsData.connections ?? [];
  }, [connectionsData]);

  const [selectedConnectionId, setSelectedConnectionId] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState('followers');

  const activeConnectionId = selectedConnectionId || (connections[0]?.id ?? null);

  const activeConnection = useMemo(
    () => connections.find((c) => String(c.id) === String(activeConnectionId)),
    [connections, activeConnectionId]
  );

  const {
    data: trendsData,
    isLoading: trendsLoading,
    isError: trendsError,
    error: trendsErr,
    refetch: refetchTrends,
  } = useTrends(activeConnectionId, { startDate, endDate });

  const trendPoints = useMemo(() => {
    if (!trendsData) return [];
    return Array.isArray(trendsData) ? trendsData : trendsData.trends ?? [];
  }, [trendsData]);

  if (connectionsError) {
    return (
      <div className="space-y-6">
        <Alert variant="error" title="Failed to load connections">
          {connectionsErr?.message || 'Could not load your connected platforms.'}
        </Alert>
        <div className="flex justify-center">
          <Button variant="primary" size="md" onClick={() => refetchConnections()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!connectionsLoading && connections.length === 0) {
    return (
      <EmptyState
        icon={
          <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        }
        title="No platforms connected"
        description="Connect a platform to start tracking your audience trends."
        action="Connect Platform"
        onAction={() => {
          window.location.href = '/connections';
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Platform Trends
          </h1>
          <p className="mt-1 text-foreground-muted">
            Track performance across your connected platforms.
          </p>
        </div>
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onChange={setDateRange}
        />
      </div>

      {/* Platform tabs */}
      {connectionsLoading ? (
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width="7rem" height="2.5rem" className="rounded-full" />
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Platform selector">
          {connections.map((conn) => {
            const isActive = String(conn.id) === String(activeConnectionId);
            return (
              <button
                key={conn.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedConnectionId(conn.id)}
                className={clsx(
                  'inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full',
                  'transition-all duration-200 ease-out motion-reduce:transition-none outline-none',
                  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  isActive
                    ? 'bg-primary-600/15 text-primary-400 shadow-sm'
                    : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised'
                )}
              >
                <PlatformIcon platform={conn.platform} size={18} />
                <span className="capitalize">{conn.platform}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Metric selector */}
      <div className="flex items-center gap-4">
        <Select
          options={METRIC_OPTIONS}
          value={selectedMetric}
          onChange={setSelectedMetric}
          label="Metric"
          className="w-48"
        />
      </div>

      {/* Chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {activeConnection && (
              <PlatformIcon platform={activeConnection.platform} size={24} />
            )}
            <h2 className="text-lg font-semibold text-foreground capitalize">
              {activeConnection?.platform ?? 'Platform'} — {METRIC_OPTIONS.find((m) => m.value === selectedMetric)?.label ?? selectedMetric}
            </h2>
          </div>
        </div>

        {trendsError ? (
          <div className="space-y-4">
            <Alert variant="error" title="Failed to load trends">
              {trendsErr?.message || 'Could not load trend data.'}
            </Alert>
            <div className="flex justify-center">
              <Button variant="secondary" size="sm" onClick={() => refetchTrends()}>
                Retry
              </Button>
            </div>
          </div>
        ) : (
          <TrendChart
            data={trendPoints}
            metric={selectedMetric}
            loading={trendsLoading}
          />
        )}
      </Card>
    </div>
  );
}
