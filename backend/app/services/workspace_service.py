from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember
from app.schemas.workspace import MemberResponse, WorkspaceResponse
from app.utils.exceptions import (
    AuthorizationError,
    ConflictError,
    NotFoundError,
)

ROLE_HIERARCHY = {"admin": 2, "member": 1}


async def create_workspace(
    db: AsyncSession, name: str, owner_id: int,
) -> WorkspaceResponse:
    """Create a new workspace and add the owner as an admin member."""
    workspace = Workspace(name=name)
    db.add(workspace)
    await db.flush()

    member = WorkspaceMember(
        workspace_id=workspace.id,
        user_id=owner_id,
        role="admin",
    )
    db.add(member)
    await db.flush()

    await db.refresh(workspace)

    return _build_workspace_response(workspace)


async def get_workspace(
    db: AsyncSession, workspace_id: int, user_id: int,
) -> WorkspaceResponse:
    """Return workspace details after verifying the user is a member."""
    workspace = await _get_workspace_or_404(db, workspace_id)
    await _require_membership(db, workspace_id, user_id)
    return _build_workspace_response(workspace)


async def add_member(
    db: AsyncSession,
    workspace_id: int,
    user_id: int,
    role: str,
    requester_id: int,
) -> MemberResponse:
    """Add a user to a workspace.  Only admins may add members."""
    await _get_workspace_or_404(db, workspace_id)
    await _require_admin(db, workspace_id, requester_id)

    result = await db.execute(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == user_id,
        )
    )
    if result.scalar_one_or_none() is not None:
        raise ConflictError(detail="User is already a member of this workspace")

    member = WorkspaceMember(
        workspace_id=workspace_id,
        user_id=user_id,
        role=role,
    )
    db.add(member)
    await db.flush()
    await db.refresh(member)

    return _build_member_response(member)


async def update_member_role(
    db: AsyncSession,
    workspace_id: int,
    member_id: int,
    role: str,
    requester_id: int,
) -> MemberResponse:
    """Update a workspace member's role.  Only admins may change roles."""
    await _get_workspace_or_404(db, workspace_id)
    await _require_admin(db, workspace_id, requester_id)

    result = await db.execute(
        select(WorkspaceMember).where(
            WorkspaceMember.id == member_id,
            WorkspaceMember.workspace_id == workspace_id,
        )
    )
    member = result.scalar_one_or_none()
    if member is None:
        raise NotFoundError(detail="Workspace member not found")

    member.role = role
    await db.flush()
    await db.refresh(member)

    return _build_member_response(member)


async def remove_member(
    db: AsyncSession,
    workspace_id: int,
    member_id: int,
    requester_id: int,
) -> None:
    """Remove a member from a workspace.  Only admins may remove members."""
    await _get_workspace_or_404(db, workspace_id)
    await _require_admin(db, workspace_id, requester_id)

    result = await db.execute(
        select(WorkspaceMember).where(
            WorkspaceMember.id == member_id,
            WorkspaceMember.workspace_id == workspace_id,
        )
    )
    member = result.scalar_one_or_none()
    if member is None:
        raise NotFoundError(detail="Workspace member not found")

    await db.delete(member)
    await db.flush()


async def list_workspaces_for_user(
    db: AsyncSession, user_id: int,
) -> list[WorkspaceResponse]:
    """Return all workspaces the user belongs to."""
    result = await db.execute(
        select(WorkspaceMember).where(WorkspaceMember.user_id == user_id)
    )
    memberships = result.scalars().all()

    workspaces: list[WorkspaceResponse] = []
    for membership in memberships:
        workspace = membership.workspace
        workspaces.append(_build_workspace_response(workspace))

    return workspaces


async def get_workspace_context(
    db: AsyncSession, workspace_id: int, user_id: int,
) -> dict:
    """Return workspace info and the user's role within it."""
    workspace = await _get_workspace_or_404(db, workspace_id)
    membership = await _get_membership(db, workspace_id, user_id)
    if membership is None:
        raise AuthorizationError(detail="You are not a member of this workspace")

    return {
        "workspace_id": workspace.id,
        "workspace_name": workspace.name,
        "role": membership.role,
    }


async def check_role(
    db: AsyncSession,
    workspace_id: int,
    user_id: int,
    required_role: str = "member",
) -> bool:
    """Return ``True`` if the user has at least the required role level."""
    membership = await _get_membership(db, workspace_id, user_id)
    if membership is None:
        return False

    user_level = ROLE_HIERARCHY.get(membership.role, 0)
    required_level = ROLE_HIERARCHY.get(required_role, 0)
    return user_level >= required_level


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

async def _get_workspace_or_404(
    db: AsyncSession, workspace_id: int,
) -> Workspace:
    result = await db.execute(
        select(Workspace).where(Workspace.id == workspace_id)
    )
    workspace = result.scalar_one_or_none()
    if workspace is None:
        raise NotFoundError(detail="Workspace not found")
    return workspace


async def _get_membership(
    db: AsyncSession, workspace_id: int, user_id: int,
) -> WorkspaceMember | None:
    result = await db.execute(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == user_id,
        )
    )
    return result.scalar_one_or_none()


async def _require_membership(
    db: AsyncSession, workspace_id: int, user_id: int,
) -> WorkspaceMember:
    membership = await _get_membership(db, workspace_id, user_id)
    if membership is None:
        raise AuthorizationError(detail="You are not a member of this workspace")
    return membership


async def _require_admin(
    db: AsyncSession, workspace_id: int, user_id: int,
) -> WorkspaceMember:
    membership = await _require_membership(db, workspace_id, user_id)
    if membership.role != "admin":
        raise AuthorizationError(detail="Admin role required for this action")
    return membership


def _build_workspace_response(workspace: Workspace) -> WorkspaceResponse:
    members = [_build_member_response(m) for m in workspace.members]
    return WorkspaceResponse(
        workspace_id=workspace.id,
        name=workspace.name,
        created_at=workspace.created_at,
        members=members,
    )


def _build_member_response(member: WorkspaceMember) -> MemberResponse:
    return MemberResponse(
        id=member.id,
        user_id=member.user_id,
        display_name=member.user.display_name,
        email=member.user.email,
        role=member.role,
        joined_at=member.joined_at,
    )
