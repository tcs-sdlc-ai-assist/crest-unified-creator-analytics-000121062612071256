from typing import Any

from pydantic import BaseModel, ConfigDict


class KPICard(BaseModel):
    """A single KPI metric card with optional delta comparison."""

    model_config = ConfigDict(from_attributes=True)

    metric: str
    value: float
    previous_value: float | None = None
    delta: float | None = None
    delta_percent: float | None = None


class DashboardResponse(BaseModel):
    """Unified dashboard response with KPIs, top content, and goals."""

    model_config = ConfigDict(from_attributes=True)

    total_audience: int
    kpi_cards: list[KPICard]
    top_content: list[Any] = []
    goals: list[Any] = []
