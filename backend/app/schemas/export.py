from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ExportResponse(BaseModel):
    """Response for export generation endpoints."""

    model_config = ConfigDict(from_attributes=True)

    file_url: str
    format: str
    generated_at: datetime
