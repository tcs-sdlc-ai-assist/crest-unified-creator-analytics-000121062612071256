from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.connection import Connection
    from app.models.goal import Goal
    from app.models.workspace_member import WorkspaceMember


class Workspace(Base):
    __tablename__ = "workspaces"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    created_at: Mapped[dt.datetime] = mapped_column(default=dt.datetime.utcnow)

    members: Mapped[list[WorkspaceMember]] = relationship(
        back_populates="workspace", lazy="selectin",
    )
    connections: Mapped[list[Connection]] = relationship(
        back_populates="workspace", lazy="selectin",
    )
    goals: Mapped[list[Goal]] = relationship(
        back_populates="workspace", lazy="selectin",
    )
