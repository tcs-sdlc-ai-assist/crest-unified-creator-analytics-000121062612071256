from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.connection import Connection
from app.models.user import User
from app.services.sync_engine import PlatformSyncEngine
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/connections", tags=["sync"])


@router.post(
    "/{connection_id}/sync",
    response_model=dict,
    status_code=200,
)
async def trigger_sync(
    connection_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """Manually trigger a sync for a specific platform connection."""
    stmt = select(Connection).where(Connection.id == connection_id)
    result = await db.execute(stmt)
    connection = result.scalar_one_or_none()

    if connection is None:
        raise HTTPException(status_code=404, detail=f"Connection {connection_id} not found")

    try:
        engine = PlatformSyncEngine()
        await engine.sync_connection(db, connection)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc

    return {"status": "synced", "connection_id": connection_id}
