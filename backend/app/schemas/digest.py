from pydantic import BaseModel, ConfigDict, EmailStr


class DigestOptInRequest(BaseModel):
    """Payload for POST /api/digest/opt-in."""

    model_config = ConfigDict(from_attributes=True)

    email: EmailStr


class DigestResponse(BaseModel):
    """Response for digest opt-in/opt-out endpoints."""

    model_config = ConfigDict(from_attributes=True)

    status: str
    email: str
