from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.schemas.connection import ConnectionListResponse, ConnectionResponse
from app.utils.encryption import encrypt_token
from app.utils.exceptions import NotFoundError, ValidationError

VALID_PLATFORMS: list[str] = [
    "youtube",
    "tiktok",
    "instagram",
    "x",
    "newsletter",
]


async def create_connection(
    db: AsyncSession,
    workspace_id: int,
    platform: str,
    oauth_code: str,
) -> ConnectionResponse:
    """Create a new platform connection for a workspace."""
    platform_lower = platform.lower()
    if platform_lower not in VALID_PLATFORMS:
        raise ValidationError(
            detail=f"Invalid platform '{platform}'. Must be one of: {', '.join(VALID_PLATFORMS)}"
        )

    encrypted = encrypt_token(oauth_code)

    connection = Connection(
        workspace_id=workspace_id,
        platform=platform_lower,
        encrypted_token=encrypted,
        status="connected",
    )
    db.add(connection)
    await db.flush()
    await db.refresh(connection)

    return ConnectionResponse(
        connection_id=connection.id,
        platform=connection.platform,
        status=connection.status,
        created_at=connection.created_at,
    )


async def list_connections(
    db: AsyncSession, workspace_id: int,
) -> ConnectionListResponse:
    """Return all connections for a workspace."""
    result = await db.execute(
        select(Connection).where(Connection.workspace_id == workspace_id)
    )
    connections = result.scalars().all()

    items = [
        ConnectionResponse(
            connection_id=c.id,
            platform=c.platform,
            status=c.status,
            created_at=c.created_at,
        )
        for c in connections
    ]

    return ConnectionListResponse(items=items, total=len(items))


async def delete_connection(
    db: AsyncSession, connection_id: int, workspace_id: int,
) -> None:
    """Delete a connection by id, scoped to the given workspace."""
    result = await db.execute(
        select(Connection).where(
            Connection.id == connection_id,
            Connection.workspace_id == workspace_id,
        )
    )
    connection = result.scalar_one_or_none()
    if connection is None:
        raise NotFoundError(detail="Connection not found")

    await db.delete(connection)
    await db.flush()
