from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.digest_opt_in import DigestOptIn
    from app.models.goal import Goal
    from app.models.workspace_member import WorkspaceMember


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    display_name: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[dt.datetime] = mapped_column(default=dt.datetime.utcnow)
    last_login: Mapped[dt.datetime | None] = mapped_column(nullable=True)

    workspace_memberships: Mapped[list[WorkspaceMember]] = relationship(
        back_populates="user", lazy="selectin",
    )
    goals: Mapped[list[Goal]] = relationship(
        back_populates="user", lazy="selectin",
    )
    digest_opt_ins: Mapped[list[DigestOptIn]] = relationship(
        back_populates="user", lazy="selectin",
    )
