import { useState, useCallback } from 'react';
import { useExport } from '../hooks/useExport';
import DateRangePicker from '../components/shared/DateRangePicker';
import ExportButton from '../components/shared/ExportButton';
import Select from '../components/ui/Select';
import Card from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const formatOptions = [
  { value: 'csv', label: 'CSV' },
  { value: 'pdf', label: 'PDF' },
];

export default function ExportPage() {
  const exportMutation = useExport();

  const [format, setFormat] = useState('csv');
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExport = useCallback(async () => {
    setExportSuccess(false);
    try {
      await exportMutation.mutateAsync({
        format,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });
      setExportSuccess(true);
    } catch {
      // Error is surfaced via exportMutation.isError
    }
  }, [format, dateRange, exportMutation]);

  const handleDateChange = useCallback((range) => {
    setDateRange(range);
    setExportSuccess(false);
  }, []);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Export</h1>
        <p className="text-sm text-foreground-muted mt-1">
          Generate and download reports of your content performance data.
        </p>
      </div>

      {/* Info card */}
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600/10 to-secondary-500/10 flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-primary-500"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground mb-1">What&apos;s included</h2>
            <ul className="text-xs text-foreground-muted space-y-1">
              <li className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-success shrink-0">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Follower growth and engagement metrics across all platforms
              </li>
              <li className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-success shrink-0">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Top-performing content with views, likes, and shares
              </li>
              <li className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-success shrink-0">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Platform-by-platform breakdown and trend analysis
              </li>
              <li className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-success shrink-0">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Goal progress and milestone tracking
              </li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Export configuration */}
      <Card className="p-5 space-y-5">
        <h2 className="text-base font-semibold text-foreground">Configure Export</h2>

        <Select
          label="Format"
          options={formatOptions}
          value={format}
          onChange={setFormat}
          placeholder="Select format…"
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground">Date Range</label>
          <DateRangePicker
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={handleDateChange}
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <ExportButton
            onExport={handleExport}
            loading={exportMutation.isPending}
            format={format}
          />

          {exportMutation.isPending && (
            <div className="flex items-center gap-2 text-sm text-foreground-muted">
              <LoadingSpinner size="sm" />
              <span>Generating your report…</span>
            </div>
          )}
        </div>
      </Card>

      {/* Success message */}
      {exportSuccess && !exportMutation.isPending && (
        <Alert variant="success" title="Export Complete" dismissible onDismiss={() => setExportSuccess(false)}>
          Your {format.toUpperCase()} report has been generated and downloaded successfully.
        </Alert>
      )}

      {/* Error message */}
      {exportMutation.isError && (
        <Alert variant="error" title="Export Failed">
          {exportMutation.error?.message || 'Failed to generate the export. Please try again.'}
        </Alert>
      )}
    </div>
  );
}
