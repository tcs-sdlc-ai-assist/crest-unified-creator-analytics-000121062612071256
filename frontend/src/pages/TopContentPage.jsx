import { useState, useMemo, useCallback } from 'react';
import useUiStore from '../stores/uiStore';
import { useTopContent } from '../hooks/useTopContent';
import { formatNumber, formatDate } from '../utils/formatters';
import { PLATFORMS } from '../config/constants';
import DateRangePicker from '../components/shared/DateRangePicker';
import PlatformIcon from '../components/connections/PlatformIcon';
import DataTable from '../components/ui/DataTable';
import Select from '../components/ui/Select';
import Card from '../components/ui/Card';
import Pagination from '../components/ui/Pagination';

const PAGE_SIZE = 20;

const PLATFORM_OPTIONS = [
  { value: '', label: 'All Platforms' },
  ...PLATFORMS.map((p) => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) })),
];

const COLUMNS = [
  {
    key: 'title',
    label: 'Title',
    sortable: true,
    render: (val) => (
      <span className="font-medium text-foreground truncate block max-w-xs" title={val}>
        {val}
      </span>
    ),
  },
  {
    key: 'platform',
    label: 'Platform',
    sortable: true,
    render: (val) => (
      <span className="inline-flex items-center gap-2">
        <PlatformIcon platform={val} size={18} />
        <span className="capitalize text-foreground-muted text-sm">{val}</span>
      </span>
    ),
  },
  {
    key: 'type',
    label: 'Type',
    sortable: true,
    render: (val) => (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-raised text-foreground-muted capitalize">
        {val || '—'}
      </span>
    ),
  },
  {
    key: 'engagement',
    label: 'Engagement',
    sortable: true,
    render: (val) => (
      <span className="font-semibold text-foreground">{formatNumber(val)}</span>
    ),
  },
  {
    key: 'date',
    label: 'Date',
    sortable: true,
    render: (val) => (
      <span className="text-foreground-muted text-sm">{formatDate(val)}</span>
    ),
  },
  {
    key: 'url',
    label: 'URL',
    sortable: false,
    render: (val) =>
      val ? (
        <a
          href={val}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors motion-reduce:transition-none"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          Open
        </a>
      ) : (
        <span className="text-foreground-muted text-sm">—</span>
      ),
  },
];

export default function TopContentPage() {
  const { dateRange, setDateRange } = useUiStore();
  const { startDate, endDate } = dateRange;

  const [platform, setPlatform] = useState('');
  const [page, setPage] = useState(1);

  const {
    data: contentData,
    isLoading,
    isError,
    error,
    refetch,
  } = useTopContent({
    startDate,
    endDate,
    platform: platform || undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const items = useMemo(() => {
    if (!contentData) return [];
    return Array.isArray(contentData) ? contentData : contentData.items ?? contentData.content ?? [];
  }, [contentData]);

  const totalCount = useMemo(() => {
    if (!contentData) return 0;
    if (typeof contentData.total === 'number') return contentData.total;
    if (typeof contentData.totalCount === 'number') return contentData.totalCount;
    return items.length;
  }, [contentData, items]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handlePlatformChange = useCallback((val) => {
    setPlatform(val);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Top Content
          </h1>
          <p className="mt-1 text-foreground-muted">
            Your best-performing content across all platforms.
          </p>
        </div>
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onChange={setDateRange}
        />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <Select
          options={PLATFORM_OPTIONS}
          value={platform}
          onChange={handlePlatformChange}
          placeholder="All Platforms"
          label="Platform"
          className="w-48"
        />
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <DataTable
          columns={COLUMNS}
          data={items}
          loading={isLoading}
          error={isError ? (error?.message || 'Failed to load content.') : null}
          onRetry={() => refetch()}
          searchable
          paginated={false}
          pageSize={PAGE_SIZE}
          emptyMessage="No content found"
        />
      </Card>

      {/* Server-side pagination */}
      {!isLoading && !isError && totalCount > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-foreground-muted">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalCount)} of {totalCount}
          </p>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}
