from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.workspace_service import check_role

get_current_user_dep = Annotated[User, Depends(get_current_user)]
get_db_dep = Annotated[AsyncSession, Depends(get_db)]


async def require_workspace_admin(
    workspace_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> User:
    """Dependency that verifies the current user is an admin of the given workspace.

    Raises 403 if the user does not hold the admin role.
    """
    is_admin = await check_role(db, workspace_id, user.id, required_role="admin")
    if not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin role required for this action",
        )
    return user


async def get_workspace_context(
    workspace_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    """Dependency that returns workspace context for the current user.

    Returns a dict with workspace_id, user_id, and the user's role.
    Raises 403 if the user is not a member of the workspace.
    """
    from app.services.workspace_service import get_workspace_context as _get_ctx

    try:
        ctx = await _get_ctx(db, workspace_id, user.id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a member of this workspace",
        )

    return {
        "workspace_id": ctx["workspace_id"],
        "user_id": user.id,
        "role": ctx["role"],
    }
