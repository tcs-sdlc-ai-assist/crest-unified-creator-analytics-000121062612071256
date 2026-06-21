import { useState, useMemo, useCallback } from 'react';
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal } from '../hooks/useGoals';
import GoalProgressCard from '../components/dashboard/GoalProgressCard';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import FormField from '../components/ui/FormField';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Alert from '../components/ui/Alert';
import Skeleton from '../components/ui/Skeleton';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const METRIC_OPTIONS = [
  { value: 'followers', label: 'Followers' },
  { value: 'views', label: 'Views' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'content', label: 'Content Published' },
];

const INITIAL_FORM = {
  metric: '',
  target: '',
  deadline: '',
};

function validateForm(form) {
  const errors = {};
  if (!form.metric) errors.metric = 'Metric is required.';
  if (!form.target || isNaN(Number(form.target)) || Number(form.target) <= 0) {
    errors.target = 'Target must be a positive number.';
  }
  if (!form.deadline) errors.deadline = 'Deadline is required.';
  return errors;
}

export default function GoalsPage() {
  const {
    data: goalsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGoals();

  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const [createOpen, setCreateOpen] = useState(false);
  const [editGoal, setEditGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});

  const goals = useMemo(() => {
    if (!goalsData) return [];
    return Array.isArray(goalsData) ? goalsData : goalsData.goals ?? [];
  }, [goalsData]);

  const openCreate = useCallback(() => {
    setForm(INITIAL_FORM);
    setFormErrors({});
    setCreateOpen(true);
  }, []);

  const openEdit = useCallback((goal) => {
    setForm({
      metric: goal.metric || '',
      target: String(goal.target ?? ''),
      deadline: goal.deadline ? goal.deadline.split('T')[0] : '',
    });
    setFormErrors({});
    setEditGoal(goal);
  }, []);

  const handleFieldChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleMetricChange = useCallback((value) => {
    setForm((prev) => ({ ...prev, metric: value }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.metric;
      return next;
    });
  }, []);

  const handleCreateSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errors = validateForm(form);
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }
      createGoal.mutate(
        {
          metric: form.metric,
          target: Number(form.target),
          deadline: form.deadline,
        },
        {
          onSuccess: () => {
            setCreateOpen(false);
            setForm(INITIAL_FORM);
            setFormErrors({});
          },
        }
      );
    },
    [form, createGoal]
  );

  const handleEditSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!editGoal) return;
      const errors = validateForm(form);
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }
      updateGoal.mutate(
        {
          id: editGoal.id,
          data: {
            metric: form.metric,
            target: Number(form.target),
            deadline: form.deadline,
          },
        },
        {
          onSuccess: () => {
            setEditGoal(null);
            setForm(INITIAL_FORM);
            setFormErrors({});
          },
        }
      );
    },
    [form, editGoal, updateGoal]
  );

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    deleteGoal.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
      },
    });
  }, [deleteTarget, deleteGoal]);

  if (isError) {
    return (
      <div className="space-y-6">
        <Alert variant="error" title="Failed to load goals">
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
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Goals
          </h1>
          <p className="mt-1 text-foreground-muted">
            Set targets and track your progress.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openCreate}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Goal
        </Button>
      </div>

      {/* Mutation error feedback */}
      {(createGoal.isError || updateGoal.isError || deleteGoal.isError) && (
        <div aria-live="assertive">
          <Alert variant="error" title="Action failed">
            {createGoal.error?.message || updateGoal.error?.message || deleteGoal.error?.message || 'Something went wrong.'}
          </Alert>
        </div>
      )}

      {/* Goals list */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} width="100%" height="7rem" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={
            <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          }
          title="No goals yet"
          description="Create your first goal to start tracking your progress."
          action="Create Goal"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map((goal) => (
            <div key={goal.id} className="relative group">
              <GoalProgressCard goal={goal} />
              <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 motion-reduce:opacity-100">
                <button
                  onClick={() => openEdit(goal)}
                  className="rounded-full p-1.5 text-foreground-muted hover:text-foreground hover:bg-surface-raised transition-colors motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Edit ${goal.metric} goal`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  onClick={() => setDeleteTarget(goal)}
                  className="rounded-full p-1.5 text-foreground-muted hover:text-error hover:bg-error/10 transition-colors motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Delete ${goal.metric} goal`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create Goal"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="create-metric" className="text-sm font-medium text-foreground">
              Metric <span className="text-error" aria-hidden="true">*</span>
            </label>
            <Select
              options={METRIC_OPTIONS}
              value={form.metric}
              onChange={handleMetricChange}
              placeholder="Select metric…"
              className="w-full"
            />
            {formErrors.metric && (
              <p role="alert" className="text-sm text-error">{formErrors.metric}</p>
            )}
          </div>

          <FormField
            label="Target"
            name="target"
            type="number"
            value={form.target}
            onChange={handleFieldChange}
            error={formErrors.target}
            required
            placeholder="e.g. 10000"
          />

          <FormField
            label="Deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleFieldChange}
            error={formErrors.deadline}
            required
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              size="md"
              type="button"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              loading={createGoal.isPending}
              disabled={createGoal.isPending}
            >
              Create Goal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Goal Modal */}
      <Modal
        open={!!editGoal}
        onOpenChange={(open) => {
          if (!open) {
            setEditGoal(null);
            setForm(INITIAL_FORM);
            setFormErrors({});
          }
        }}
        title="Edit Goal"
      >
        <form onSubmit={handleEditSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="edit-metric" className="text-sm font-medium text-foreground">
              Metric <span className="text-error" aria-hidden="true">*</span>
            </label>
            <Select
              options={METRIC_OPTIONS}
              value={form.metric}
              onChange={handleMetricChange}
              placeholder="Select metric…"
              className="w-full"
            />
            {formErrors.metric && (
              <p role="alert" className="text-sm text-error">{formErrors.metric}</p>
            )}
          </div>

          <FormField
            label="Target"
            name="target"
            type="number"
            value={form.target}
            onChange={handleFieldChange}
            error={formErrors.target}
            required
            placeholder="e.g. 10000"
          />

          <FormField
            label="Deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleFieldChange}
            error={formErrors.deadline}
            required
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              size="md"
              type="button"
              onClick={() => {
                setEditGoal(null);
                setForm(INITIAL_FORM);
                setFormErrors({});
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              loading={updateGoal.isPending}
              disabled={updateGoal.isPending}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Goal"
        message={`Are you sure you want to delete the "${deleteTarget?.metric ?? ''}" goal? This action cannot be undone.`}
        onConfirm={handleDelete}
        confirmLabel="Delete"
        variant="primary"
      />
    </div>
  );
}
