from datetime import datetime

from pydantic import BaseModel, ConfigDict


class GoalCreate(BaseModel):
    """Payload for POST /api/goals."""

    model_config = ConfigDict(from_attributes=True)

    metric: str
    target: int
    deadline: str


class GoalUpdate(BaseModel):
    """Payload for PUT /api/goals/{id}."""

    model_config = ConfigDict(from_attributes=True)

    metric: str | None = None
    target: int | None = None
    deadline: str | None = None


class GoalResponse(BaseModel):
    """Response for goal endpoints."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    metric: str
    target: int
    current_value: float = 0
    progress_percent: float = 0
    deadline: str
    created_at: datetime
