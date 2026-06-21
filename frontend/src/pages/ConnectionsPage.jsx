import { useState, useCallback } from 'react';
import clsx from 'clsx';
import { useConnections, useCreateConnection, useDeleteConnection, useTriggerSync } from '../hooks/useConnections';
import { PLATFORMS } from '../config/constants';
import ConnectionCard from '../components/connections/ConnectionCard';
import PlatformIcon from '../components/connections/PlatformIcon';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import FormField from '../components/ui/FormField';
import Select from '../components/ui/Select';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import Skeleton from '../components/ui/Skeleton';

const platformOptions = PLATFORMS.map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
}));

export default function ConnectionsPage() {
  const { data: connections, isLoading, isError, error, refetch } = useConnections();
  const createMutation = useCreateConnection();
  const deleteMutation = useDeleteConnection();
  const syncMutation = useTriggerSync();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [oauthCode, setOauthCode] = useState('');
  const [addError, setAddError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [syncingId, setSyncingId] = useState(null);

  const handleOpenAddModal = useCallback(() => {
    setSelectedPlatform('');
    setOauthCode('');
    setAddError('');
    setAddModalOpen(true);
  }, []);

  const handleAddConnection = useCallback(async () => {
    if (!selectedPlatform) {
      setAddError('Please select a platform.');
      return;
    }
    if (!oauthCode.trim()) {
      setAddError('Please enter an authorization code.');
      return;
    }
    setAddError('');
    try {
      await createMutation.mutateAsync({ platform: selectedPlatform, code: oauthCode.trim() });
      setAddModalOpen(false);
    } catch (err) {
      setAddError(err?.message || 'Failed to create connection. Please try again.');
    }
  }, [selectedPlatform, oauthCode, createMutation]);

  const handleSync = useCallback(
    async (connectionId) => {
      setSyncingId(connectionId);
      try {
        await syncMutation.mutateAsync(connectionId);
      } catch {
        // Error is handled by react-query; UI shows via syncMutation state
      } finally {
        setSyncingId(null);
      }
    },
    [syncMutation]
  );

  const handleDeleteClick = useCallback((connectionId) => {
    setDeleteTarget(connectionId);
    setConfirmDeleteOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget);
    } catch {
      // Error handled by react-query
    }
    setDeleteTarget(null);
  }, [deleteTarget, deleteMutation]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton width="12rem" height="2rem" />
          <Skeleton width="10rem" height="2.5rem" className="rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} height="10rem" className="rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Connections</h1>
        <Alert variant="error" title="Failed to load connections">
          {error?.message || 'An unexpected error occurred.'}
        </Alert>
        <Button variant="secondary" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const connectionList = connections || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Connections</h1>
          <p className="text-sm text-foreground-muted mt-1">
            Manage your connected platforms and sync data.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenAddModal}>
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
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Connection
        </Button>
      </div>

      {/* Connection grid or empty state */}
      {connectionList.length === 0 ? (
        <Card className="p-0">
          <EmptyState
            icon={
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            }
            title="No connections yet"
            description="Connect your first platform to start tracking your content performance across channels."
            action="Add Connection"
            onAction={handleOpenAddModal}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {connectionList.map((conn) => (
            <ConnectionCard
              key={conn.connectionId}
              connection={conn}
              onSync={handleSync}
              onDelete={handleDeleteClick}
              syncing={syncingId === conn.connectionId}
            />
          ))}
        </div>
      )}

      {/* Add Connection Modal */}
      <Modal open={addModalOpen} onOpenChange={setAddModalOpen} title="Add Connection">
        <div className="space-y-5">
          <Select
            label="Platform"
            options={platformOptions}
            value={selectedPlatform}
            onChange={setSelectedPlatform}
            placeholder="Select a platform…"
          />

          {selectedPlatform && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised/60 border border-border">
              <PlatformIcon platform={selectedPlatform} size={24} />
              <span className="text-sm text-foreground capitalize font-medium">
                {selectedPlatform}
              </span>
            </div>
          )}

          <FormField
            label="Authorization Code"
            name="oauth-code"
            value={oauthCode}
            onChange={(e) => setOauthCode(e.target.value)}
            placeholder="Paste your OAuth code here"
            required
            error={addError && !oauthCode.trim() ? 'Authorization code is required' : undefined}
          />

          {addError && (
            <Alert variant="error" title="Connection Error">
              {addError}
            </Alert>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddConnection}
              loading={createMutation.isPending}
              disabled={createMutation.isPending}
            >
              Connect
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Delete Connection"
        message="Are you sure you want to delete this connection? All synced data for this platform will be removed. This action cannot be undone."
        onConfirm={handleConfirmDelete}
        confirmLabel="Delete"
        variant="primary"
      />
    </div>
  );
}
