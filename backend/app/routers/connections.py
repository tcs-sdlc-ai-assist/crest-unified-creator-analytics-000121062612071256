from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.connection import (
    ConnectionCreate,
    ConnectionListResponse,
    ConnectionResponse,
)
from app.services import connection_service
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/connections", tags=["connections"])


@router.post(
    "",
    response_model=ConnectionResponse,
    status_code=201,
)
async def create_connection(
    data: ConnectionCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> ConnectionResponse:
    """Create a new platform connection for a workspace."""
    try:
        return await connection_service.create_connection(
            db, workspace_id, data.platform, data.oauth_code,
        )
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.get(
    "",
    response_model=ConnectionListResponse,
    status_code=200,
)
async def list_connections(
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> ConnectionListResponse:
    """List all connections for a workspace."""
    try:
        return await connection_service.list_connections(db, workspace_id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.delete(
    "/{connection_id}",
    status_code=204,
)
async def delete_connection(
    connection_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
    workspace_id: Annotated[int, Header(alias="X-Workspace-Id")],
) -> Response:
    """Delete a connection by id."""
    try:
        await connection_service.delete_connection(db, connection_id, workspace_id)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)
    return Response(status_code=204)
