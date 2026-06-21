import datetime as dt
import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.models.content_item import ContentItem
from app.schemas.content import TopContentItem, TopContentResponse

logger = logging.getLogger(__name__)


def _parse_date(value: str | None) -> dt.date | None:
    """Parse an ISO date string into a date object, returning None on failure."""
    if value is None:
        return None
    try:
        return dt.date.fromisoformat(value)
    except (ValueError, TypeError):
        return None


async def get_top_content(
    db: AsyncSession,
    workspace_id: int,
    start_date: str | None = None,
    end_date: str | None = None,
    platform: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> TopContentResponse:
    """Query top-performing content items for a workspace.

    Joins content_items with connections, filters by date range and
    platform, orders by engagement descending, and paginates.
    """
    parsed_start = _parse_date(start_date)
    parsed_end = _parse_date(end_date)

    # Base query: content items joined with connections for the workspace
    base_stmt = (
        select(ContentItem, Connection.platform)
        .join(Connection, ContentItem.connection_id == Connection.id)
        .where(Connection.workspace_id == workspace_id)
    )

    if parsed_start:
        base_stmt = base_stmt.where(ContentItem.date >= parsed_start)
    if parsed_end:
        base_stmt = base_stmt.where(ContentItem.date <= parsed_end)
    if platform:
        base_stmt = base_stmt.where(Connection.platform == platform.lower())

    # Total count for pagination
    count_stmt = select(func.count()).select_from(base_stmt.subquery())
    count_result = await db.execute(count_stmt)
    total = count_result.scalar() or 0

    # Paginated results ordered by engagement
    offset = (page - 1) * page_size
    items_stmt = (
        base_stmt
        .order_by(ContentItem.engagement.desc())
        .offset(offset)
        .limit(page_size)
    )
    items_result = await db.execute(items_stmt)
    rows = items_result.all()

    items = [
        TopContentItem(
            id=row.ContentItem.id,
            title=row.ContentItem.title,
            platform=row.platform,
            url=row.ContentItem.url,
            type=row.ContentItem.type,
            engagement=row.ContentItem.engagement,
            date=row.ContentItem.date.isoformat() if row.ContentItem.date else None,
        )
        for row in rows
    ]

    return TopContentResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )
