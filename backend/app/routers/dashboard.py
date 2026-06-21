from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.dashboard import DashboardResponse
from app.services.metrics_aggregator import get_dashboard_metrics
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get(
    "",
    response_model=DashboardResponse,
    status_code=200,
)
async def read_dashboard(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
    start_date: Annotated[str | None, Query()] = None,
    end_date: Annotated[str | None, Query()] = None,
) -> DashboardResponse:
    """Return aggregated dashboard metrics for the workspace."""
    try:
        return await get_dashboard_metrics(
            db,
            workspace_id=workspace_id,
            start_date=start_date,
            end_date=end_date,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
