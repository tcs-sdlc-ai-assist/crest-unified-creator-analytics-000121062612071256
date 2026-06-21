from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.content import TopContentResponse
from app.services.content_analyzer import get_top_content
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/content", tags=["content"])


@router.get(
    "/top",
    response_model=TopContentResponse,
    status_code=200,
)
async def read_top_content(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
    start_date: Annotated[str | None, Query()] = None,
    end_date: Annotated[str | None, Query()] = None,
    platform: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> TopContentResponse:
    """Return paginated top-performing content for the workspace."""
    try:
        return await get_top_content(
            db,
            workspace_id=workspace_id,
            start_date=start_date,
            end_date=end_date,
            platform=platform,
            page=page,
            page_size=page_size,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
