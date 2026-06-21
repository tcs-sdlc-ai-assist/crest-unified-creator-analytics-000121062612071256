from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.content_item import ContentItem
    from app.models.metric_snapshot import MetricSnapshot
    from app.models.workspace import Workspace


class Connection(Base):
    __tablename__ = "connections"

    id: Mapped[int] = mapped_column(primary_key=True)
    workspace_id: Mapped[int] = mapped_column(ForeignKey("workspaces.id"), nullable=False)
    platform: Mapped[str] = mapped_column(String, nullable=False)
    encrypted_token: Mapped[str] = mapped_column(String, nullable=False)
    status: Mapped[str] = mapped_column(String, default="connected")
    created_at: Mapped[dt.datetime] = mapped_column(default=dt.datetime.utcnow)
    updated_at: Mapped[dt.datetime] = mapped_column(
        default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow,
    )

    workspace: Mapped[Workspace] = relationship(
        back_populates="connections", lazy="selectin",
    )
    metric_snapshots: Mapped[list[MetricSnapshot]] = relationship(
        back_populates="connection",
        lazy="selectin",
        cascade="all, delete-orphan",
    )
    content_items: Mapped[list[ContentItem]] = relationship(
        back_populates="connection",
        lazy="selectin",
        cascade="all, delete-orphan",
    )
