from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.export import ExportResponse
from app.services.export_service import generate_export
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/export", tags=["export"])


@router.get(
    "",
    response_model=ExportResponse,
    status_code=200,
)
async def create_export(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
    format: Annotated[str, Query(pattern="^(csv|pdf)$")] = "csv",
    start_date: Annotated[str | None, Query()] = None,
    end_date: Annotated[str | None, Query()] = None,
) -> ExportResponse:
    """Generate a CSV or PDF export of workspace dashboard data."""
    try:
        return await generate_export(
            db,
            workspace_id=workspace_id,
            format=format,
            start_date=start_date,
            end_date=end_date,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
