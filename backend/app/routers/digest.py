from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.digest import DigestOptInRequest, DigestResponse
from app.services.digest_service import opt_in, opt_out
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/digest", tags=["digest"])


@router.post(
    "/opt-in",
    response_model=DigestResponse,
    status_code=200,
)
async def digest_opt_in(
    data: DigestOptInRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> DigestResponse:
    """Opt in to the daily digest email."""
    try:
        return await opt_in(
            db,
            workspace_id=workspace_id,
            user_id=current_user.id,
            email=data.email,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc


@router.post(
    "/opt-out",
    response_model=DigestResponse,
    status_code=200,
)
async def digest_opt_out(
    data: DigestOptInRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> DigestResponse:
    """Opt out of the daily digest email."""
    try:
        return await opt_out(
            db,
            workspace_id=workspace_id,
            user_id=current_user.id,
            email=data.email,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
