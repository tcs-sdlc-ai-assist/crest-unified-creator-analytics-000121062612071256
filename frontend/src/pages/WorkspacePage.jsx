import { useState, useCallback } from 'react';
import { useWorkspace, useAddMember, useUpdateMember, useRemoveMember } from '../hooks/useWorkspace';
import useWorkspaceStore from '../stores/workspaceStore';
import useAuthStore from '../stores/authStore';
import { ROLES } from '../config/constants';
import MemberRow from '../components/workspace/MemberRow';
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

const roleOptions = [
  { value: ROLES.ADMIN, label: 'Admin' },
  { value: ROLES.MEMBER, label: 'Member' },
];

export default function WorkspacePage() {
  const currentWorkspace = useWorkspaceStore((s) => s.currentWorkspace);
  const currentUser = useAuthStore((s) => s.user);
  const workspaceId = currentWorkspace?.workspace_id;

  const { data: workspace, isLoading, isError, error, refetch } = useWorkspace(workspaceId);
  const addMemberMutation = useAddMember();
  const updateMemberMutation = useUpdateMember();
  const removeMemberMutation = useRemoveMember();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState(ROLES.MEMBER);
  const [addError, setAddError] = useState('');

  const [removeTarget, setRemoveTarget] = useState(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  const handleOpenAddModal = useCallback(() => {
    setMemberEmail('');
    setMemberRole(ROLES.MEMBER);
    setAddError('');
    setAddModalOpen(true);
  }, []);

  const handleAddMember = useCallback(async () => {
    const trimmedEmail = memberEmail.trim();
    if (!trimmedEmail) {
      setAddError('Please enter an email address.');
      return;
    }
    setAddError('');
    try {
      await addMemberMutation.mutateAsync({
        workspaceId,
        data: { email: trimmedEmail, role: memberRole },
      });
      setAddModalOpen(false);
    } catch (err) {
      setAddError(err?.message || 'Failed to add member. Please try again.');
    }
  }, [memberEmail, memberRole, workspaceId, addMemberMutation]);

  const handleUpdateRole = useCallback(
    async (memberId, newRole) => {
      try {
        await updateMemberMutation.mutateAsync({
          workspaceId,
          memberId,
          data: { role: newRole },
        });
      } catch {
        // Error handled by react-query
      }
    },
    [workspaceId, updateMemberMutation]
  );

  const handleRemoveClick = useCallback((memberId) => {
    setRemoveTarget(memberId);
    setConfirmRemoveOpen(true);
  }, []);

  const handleConfirmRemove = useCallback(async () => {
    if (!removeTarget) return;
    try {
      await removeMemberMutation.mutateAsync({
        workspaceId,
        memberId: removeTarget,
      });
    } catch {
      // Error handled by react-query
    }
    setRemoveTarget(null);
  }, [removeTarget, workspaceId, removeMemberMutation]);

  if (!workspaceId) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Workspace</h1>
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
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            }
            title="No workspace selected"
            description="Select or create a workspace to manage your team."
          />
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton width="14rem" height="2rem" />
        <Skeleton height="6rem" className="rounded-2xl" />
        <Skeleton height="16rem" className="rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Workspace</h1>
        <Alert variant="error" title="Failed to load workspace">
          {error?.message || 'An unexpected error occurred.'}
        </Alert>
        <Button variant="secondary" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const members = workspace?.members || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Workspace</h1>
          <p className="text-sm text-foreground-muted mt-1">
            Manage your workspace settings and team members.
          </p>
        </div>
      </div>

      {/* Workspace info card */}
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 flex items-center justify-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-foreground truncate">
              {workspace?.name || currentWorkspace?.name || 'Workspace'}
            </h2>
            <p className="text-sm text-foreground-muted">
              {members.length} {members.length === 1 ? 'member' : 'members'}
            </p>
          </div>
        </div>
      </Card>

      {/* Members section */}
      <Card className="p-0 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Team Members</h2>
          <Button variant="primary" size="sm" onClick={handleOpenAddModal}>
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
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
            Add Member
          </Button>
        </div>

        {members.length === 0 ? (
          <EmptyState
            title="No members"
            description="Add team members to collaborate on this workspace."
            action="Add Member"
            onAction={handleOpenAddModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border bg-surface-raised/30">
                  <th scope="col" className="py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                    Member
                  </th>
                  <th scope="col" className="py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                    Role
                  </th>
                  <th scope="col" className="py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider">
                    Joined
                  </th>
                  <th scope="col" className="py-3 px-4 text-xs font-semibold text-foreground-muted uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    onUpdateRole={handleUpdateRole}
                    onRemove={handleRemoveClick}
                    isCurrentUser={currentUser?.user_id === member.userId || currentUser?.user_id === member.id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Member Modal */}
      <Modal open={addModalOpen} onOpenChange={setAddModalOpen} title="Add Team Member">
        <div className="space-y-5">
          <FormField
            label="Email Address"
            name="member-email"
            type="email"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
            placeholder="colleague@example.com"
            required
            error={addError && !memberEmail.trim() ? 'Email is required' : undefined}
          />

          <Select
            label="Role"
            options={roleOptions}
            value={memberRole}
            onChange={setMemberRole}
            placeholder="Select a role…"
          />

          {addError && (
            <Alert variant="error" title="Error">
              {addError}
            </Alert>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddMember}
              loading={addMemberMutation.isPending}
              disabled={addMemberMutation.isPending}
            >
              Add Member
            </Button>
          </div>
        </div>
      </Modal>

      {/* Remove Confirmation */}
      <ConfirmDialog
        open={confirmRemoveOpen}
        onOpenChange={setConfirmRemoveOpen}
        title="Remove Member"
        message="Are you sure you want to remove this member from the workspace? They will lose access to all workspace data."
        onConfirm={handleConfirmRemove}
        confirmLabel="Remove"
        variant="primary"
      />
    </div>
  );
}
