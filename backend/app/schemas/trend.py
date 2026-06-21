from pydantic import BaseModel, ConfigDict


class TrendPoint(BaseModel):
    """A single data point in a platform trend series."""

    model_config = ConfigDict(from_attributes=True)

    date: str
    followers: int | None = None
    views: int | None = None
    engagement: float | None = None


class PlatformTrendResponse(BaseModel):
    """Per-platform trend data for charting."""

    model_config = ConfigDict(from_attributes=True)

    platform: str
    connection_id: int
    data: list[TrendPoint]
