from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WorkspaceCreate(BaseModel):
    """Payload for POST /api/workspaces."""

    model_config = ConfigDict(from_attributes=True)

    name: str


class MemberResponse(BaseModel):
    """A single workspace member."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    display_name: str
    email: str
    role: str
    joined_at: datetime


class WorkspaceResponse(BaseModel):
    """Response for workspace detail endpoints."""

    model_config = ConfigDict(from_attributes=True)

    workspace_id: int
    name: str
    created_at: datetime
    members: list[MemberResponse] = []


class MemberAdd(BaseModel):
    """Payload for POST /api/workspaces/{id}/members."""

    model_config = ConfigDict(from_attributes=True)

    user_id: int
    role: str = "member"


class MemberUpdate(BaseModel):
    """Payload for PATCH /api/workspaces/{id}/members/{member_id}."""

    model_config = ConfigDict(from_attributes=True)

    role: str
