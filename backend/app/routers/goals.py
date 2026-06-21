from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.goal import GoalCreate, GoalResponse, GoalUpdate
from app.services.goal_tracker import create_goal, delete_goal, list_goals, update_goal
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/goals", tags=["goals"])


@router.post(
    "",
    response_model=GoalResponse,
    status_code=201,
)
async def create_new_goal(
    data: GoalCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> GoalResponse:
    """Create a new goal for the workspace."""
    try:
        return await create_goal(
            db,
            workspace_id=workspace_id,
            user_id=current_user.id,
            data=data,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc


@router.get(
    "",
    response_model=list[GoalResponse],
    status_code=200,
)
async def read_goals(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> list[GoalResponse]:
    """List all goals for the workspace."""
    try:
        return await list_goals(db, workspace_id=workspace_id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc


@router.put(
    "/{goal_id}",
    response_model=GoalResponse,
    status_code=200,
)
async def update_existing_goal(
    goal_id: int,
    data: GoalUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> GoalResponse:
    """Update an existing goal."""
    try:
        return await update_goal(
            db,
            goal_id=goal_id,
            workspace_id=workspace_id,
            data=data,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc


@router.delete(
    "/{goal_id}",
    status_code=204,
)
async def remove_goal(
    goal_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> None:
    """Delete a goal by id."""
    try:
        await delete_goal(db, goal_id=goal_id, workspace_id=workspace_id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
