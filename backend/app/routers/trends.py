from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.trend import PlatformTrendResponse
from app.services.metrics_aggregator import get_platform_trends
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/platforms", tags=["trends"])


@router.get(
    "/{connection_id}/trends",
    response_model=PlatformTrendResponse,
    status_code=200,
)
async def read_platform_trends(
    connection_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    start_date: Annotated[str | None, Query()] = None,
    end_date: Annotated[str | None, Query()] = None,
) -> PlatformTrendResponse:
    """Return trend data for a specific platform connection."""
    try:
        return await get_platform_trends(
            db,
            connection_id=connection_id,
            start_date=start_date,
            end_date=end_date,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
