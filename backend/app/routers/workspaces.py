from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.workspace import (
    MemberAdd,
    MemberResponse,
    MemberUpdate,
    WorkspaceCreate,
    WorkspaceResponse,
)
from app.services import workspace_service
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/workspaces", tags=["workspaces"])


@router.post(
    "",
    response_model=WorkspaceResponse,
    status_code=201,
)
async def create_workspace(
    data: WorkspaceCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> WorkspaceResponse:
    """Create a new workspace with the current user as owner."""
    try:
        return await workspace_service.create_workspace(db, data.name, user.id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.get(
    "/{workspace_id}",
    response_model=WorkspaceResponse,
    status_code=200,
)
async def get_workspace(
    workspace_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> WorkspaceResponse:
    """Get workspace details (checks membership)."""
    try:
        return await workspace_service.get_workspace(db, workspace_id, user.id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.post(
    "/{workspace_id}/members",
    response_model=MemberResponse,
    status_code=201,
)
async def add_member(
    workspace_id: int,
    data: MemberAdd,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> MemberResponse:
    """Add a member to a workspace (requires admin)."""
    try:
        return await workspace_service.add_member(
            db, workspace_id, data.user_id, data.role, user.id,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.patch(
    "/{workspace_id}/members/{member_id}",
    response_model=MemberResponse,
    status_code=200,
)
async def update_member_role(
    workspace_id: int,
    member_id: int,
    data: MemberUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> MemberResponse:
    """Update a workspace member's role (requires admin)."""
    try:
        return await workspace_service.update_member_role(
            db, workspace_id, member_id, data.role, user.id,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.delete(
    "/{workspace_id}/members/{member_id}",
    status_code=204,
)
async def remove_member(
    workspace_id: int,
    member_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> Response:
    """Remove a member from a workspace (requires admin)."""
    try:
        await workspace_service.remove_member(db, workspace_id, member_id, user.id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)
    return Response(status_code=204)
