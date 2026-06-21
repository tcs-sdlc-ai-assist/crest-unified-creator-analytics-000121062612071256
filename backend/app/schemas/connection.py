from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ConnectionCreate(BaseModel):
    """Payload for POST /api/connections."""

    model_config = ConfigDict(from_attributes=True)

    platform: str
    oauth_code: str


class ConnectionResponse(BaseModel):
    """A single platform connection."""

    model_config = ConfigDict(from_attributes=True)

    connection_id: int
    platform: str
    status: str
    created_at: datetime


class ConnectionListResponse(BaseModel):
    """Paginated list of connections."""

    model_config = ConfigDict(from_attributes=True)

    items: list[ConnectionResponse]
    total: int
