from pydantic import BaseModel, ConfigDict


class TopContentItem(BaseModel):
    """A single top-performing content item."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str | None = None
    platform: str
    url: str | None = None
    type: str | None = None
    engagement: float
    date: str | None = None


class TopContentResponse(BaseModel):
    """Paginated list of top-performing content."""

    model_config = ConfigDict(from_attributes=True)

    items: list[TopContentItem]
    total: int
    page: int
    page_size: int
