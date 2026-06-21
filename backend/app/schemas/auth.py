from pydantic import BaseModel, ConfigDict, EmailStr, Field


class WorkspaceInfo(BaseModel):
    """Lightweight workspace reference returned inside login responses."""

    model_config = ConfigDict(from_attributes=True)

    workspace_id: int
    name: str


class RegisterRequest(BaseModel):
    """Payload for POST /api/auth/register."""

    model_config = ConfigDict(from_attributes=True)

    email: EmailStr
    password: str = Field(..., min_length=6)
    display_name: str


class RegisterResponse(BaseModel):
    """Response from POST /api/auth/register."""

    model_config = ConfigDict(from_attributes=True)

    user_id: int
    email: str
    display_name: str


class LoginRequest(BaseModel):
    """Payload for POST /api/auth/login."""

    model_config = ConfigDict(from_attributes=True)

    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    """Response from POST /api/auth/login."""

    model_config = ConfigDict(from_attributes=True)

    token: str
    user_id: int
    workspaces: list[WorkspaceInfo] = []
