import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import useUiStore from '../stores/uiStore';
import { useDashboard } from '../hooks/useDashboard';
import { useGoals } from '../hooks/useGoals';
import { formatNumber } from '../utils/formatters';
import DateRangePicker from '../components/shared/DateRangePicker';
import KPICard from '../components/dashboard/KPICard';
import TrendChart from '../components/dashboard/TrendChart';
import TopContentPreview from '../components/dashboard/TopContentPreview';
import GoalProgressCard from '../components/dashboard/GoalProgressCard';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const KPI_ICONS = {
  followers: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  views: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  engagement: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  content: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
};

function HeroSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton width="60%" height="2.5rem" />
      <Skeleton width="40%" height="1.5rem" />
    </div>
  );
}

function KPISkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} width="100%" height="7rem" />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { dateRange, setDateRange } = useUiStore();
  const { startDate, endDate } = dateRange;

  const {
    data: dashboard,
    isLoading,
    isError,
    error,
    refetch,
  } = useDashboard({ startDate, endDate });

  const {
    data: goalsData,
    isLoading: goalsLoading,
  } = useGoals();

  const kpis = useMemo(() => {
    if (!dashboard) return [];
    const d = dashboard;
    return [
      {
        metric: 'Total Followers',
        value: d.totalFollowers ?? 0,
        previousValue: d.previousFollowers ?? 0,
        delta: d.followersDelta ?? null,
        deltaPercent: d.followersDeltaPercent ?? null,
        icon: KPI_ICONS.followers,
      },
      {
        metric: 'Total Views',
        value: d.totalViews ?? 0,
        previousValue: d.previousViews ?? 0,
        delta: d.viewsDelta ?? null,
        deltaPercent: d.viewsDeltaPercent ?? null,
        icon: KPI_ICONS.views,
      },
      {
        metric: 'Avg Engagement',
        value: d.avgEngagement ?? 0,
        previousValue: d.previousEngagement ?? 0,
        delta: d.engagementDelta ?? null,
        deltaPercent: d.engagementDeltaPercent ?? null,
        icon: KPI_ICONS.engagement,
      },
      {
        metric: 'Total Content',
        value: d.totalContent ?? 0,
        previousValue: d.previousContent ?? 0,
        delta: d.contentDelta ?? null,
        deltaPercent: d.contentDeltaPercent ?? null,
        icon: KPI_ICONS.content,
      },
    ];
  }, [dashboard]);

  const activeGoals = useMemo(() => {
    if (!goalsData) return [];
    const goals = Array.isArray(goalsData) ? goalsData : goalsData.goals ?? [];
    return goals.filter((g) => (g.progressPercent ?? 0) < 100).slice(0, 4);
  }, [goalsData]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  if (isError) {
    return (
      <div className="space-y-6">
        <Alert variant="error" title="Failed to load dashboard">
          {error?.message || 'An unexpected error occurred.'}
        </Alert>
        <div className="flex justify-center">
          <Button variant="primary" size="md" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {isLoading ? (
            <HeroSkeleton />
          ) : (
            <>
              <h1
                className={clsx(
                  'text-3xl font-extrabold tracking-tight text-foreground',
                  'sm:text-4xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500'
                )}
              >
                {greeting} 👋
              </h1>
              <p className="mt-1 text-foreground-muted text-lg">
                Your total audience:{' '}
                <span className="font-bold text-foreground">
                  {formatNumber(dashboard?.totalFollowers ?? 0)}
                </span>
              </p>
            </>
          )}
        </div>

        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onChange={setDateRange}
        />
      </div>

      {/* KPI bento grid */}
      {isLoading ? (
        <KPISkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <KPICard
              key={kpi.metric}
              metric={kpi.metric}
              value={kpi.value}
              previousValue={kpi.previousValue}
              delta={kpi.delta}
              deltaPercent={kpi.deltaPercent}
              icon={kpi.icon}
            />
          ))}
        </div>
      )}

      {/* Trend chart + Top content bento */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Audience Trends</h2>
            <Link
              to="/trends"
              className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors motion-reduce:transition-none"
            >
              View all
            </Link>
          </div>
          <TrendChart
            data={dashboard?.trends ?? []}
            metric="followers"
            loading={isLoading}
          />
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Top Content</h2>
            <Link
              to="/content"
              className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors motion-reduce:transition-none"
            >
              View all
            </Link>
          </div>
          <TopContentPreview
            items={dashboard?.topContent ?? []}
            loading={isLoading}
          />
        </Card>
      </div>

      {/* Goals section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Active Goals</h2>
          <Link
            to="/goals"
            className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors motion-reduce:transition-none"
          >
            Manage goals
          </Link>
        </div>

        {goalsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} width="100%" height="6rem" />
            ))}
          </div>
        ) : activeGoals.length === 0 ? (
          <Card className="p-8 flex items-center justify-center">
            <p className="text-foreground-muted text-sm">
              No active goals.{' '}
              <Link
                to="/goals"
                className="text-primary-400 hover:text-primary-300 font-medium transition-colors motion-reduce:transition-none"
              >
                Create one
              </Link>
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {activeGoals.map((goal) => (
              <GoalProgressCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>

      {/* Loading overlay for refetching */}
      {isLoading && (
        <div className="fixed bottom-6 right-6 z-40" aria-live="polite">
          <div className="flex items-center gap-2 bg-surface border border-border rounded-full px-4 py-2 shadow-lg">
            <LoadingSpinner size="sm" />
            <span className="text-sm text-foreground-muted">Updating…</span>
          </div>
        </div>
      )}
    </div>
  );
}
