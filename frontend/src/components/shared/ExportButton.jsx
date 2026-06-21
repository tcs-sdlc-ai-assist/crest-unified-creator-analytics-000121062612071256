import PropTypes from 'prop-types';
import Button from '../ui/Button';

export default function ExportButton({ onExport, loading = false, format = 'csv' }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onExport}
      loading={loading}
      disabled={loading}
      aria-label={`Export as ${format.toUpperCase()}`}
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
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      {loading ? 'Exporting…' : `Export ${format.toUpperCase()}`}
    </Button>
  );
}

ExportButton.propTypes = {
  onExport: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  format: PropTypes.string,
};
