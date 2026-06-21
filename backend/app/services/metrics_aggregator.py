import datetime as dt
import json
import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.models.content_item import ContentItem
from app.models.goal import Goal
from app.models.metric_snapshot import MetricSnapshot
from app.schemas.content import TopContentItem
from app.schemas.dashboard import DashboardResponse, KPICard
from app.schemas.goal import GoalResponse
from app.schemas.trend import PlatformTrendResponse, TrendPoint

logger = logging.getLogger(__name__)


def _parse_date(value: str | None) -> dt.date | None:
    """Parse an ISO date string into a date object, returning None on failure."""
    if value is None:
        return None
    try:
        return dt.date.fromisoformat(value)
    except (ValueError, TypeError):
        return None


async def get_dashboard_metrics(
    db: AsyncSession,
    workspace_id: int,
    start_date: str | None = None,
    end_date: str | None = None,
) -> DashboardResponse:
    """Aggregate dashboard metrics for a workspace.

    Computes KPI cards (Total Followers, Total Views, Avg Engagement,
    Total Content), top 3 content items, and active goals with progress.
    """
    parsed_start = _parse_date(start_date)
    parsed_end = _parse_date(end_date)

    # Get all connections for the workspace
    conn_stmt = select(Connection).where(Connection.workspace_id == workspace_id)
    conn_result = await db.execute(conn_stmt)
    connections = conn_result.scalars().all()
    connection_ids = [c.id for c in connections]

    if not connection_ids:
        return DashboardResponse(
            total_audience=0,
            kpi_cards=[],
            top_content=[],
            goals=[],
        )

    # ---- Latest snapshots per connection ----
    # Subquery: max date per connection
    latest_date_sub = (
        select(
            MetricSnapshot.connection_id,
            func.max(MetricSnapshot.date).label("max_date"),
        )
        .where(MetricSnapshot.connection_id.in_(connection_ids))
        .group_by(MetricSnapshot.connection_id)
        .subquery()
    )

    latest_stmt = (
        select(MetricSnapshot)
        .join(
            latest_date_sub,
            (MetricSnapshot.connection_id == latest_date_sub.c.connection_id)
            & (MetricSnapshot.date == latest_date_sub.c.max_date),
        )
    )
    latest_result = await db.execute(latest_stmt)
    latest_snapshots = latest_result.scalars().all()

    total_followers = 0
    total_views = 0
    total_engagement = 0.0
    snapshot_count = 0

    for snap in latest_snapshots:
        try:
            metrics = json.loads(snap.metrics_json)
        except (json.JSONDecodeError, TypeError):
            continue
        total_followers += metrics.get("followers", 0)
        total_views += metrics.get("views", 0)
        total_engagement += metrics.get("engagement", 0.0)
        snapshot_count += 1

    avg_engagement = round(total_engagement / snapshot_count, 2) if snapshot_count > 0 else 0.0

    # ---- Previous period snapshots for delta computation ----
    prev_followers = 0
    prev_views = 0
    prev_engagement = 0.0
    prev_count = 0

    if parsed_start and parsed_end:
        period_length = (parsed_end - parsed_start).days
        prev_end = parsed_start - dt.timedelta(days=1)
        prev_start = prev_end - dt.timedelta(days=period_length)

        prev_date_sub = (
            select(
                MetricSnapshot.connection_id,
                func.max(MetricSnapshot.date).label("max_date"),
            )
            .where(
                MetricSnapshot.connection_id.in_(connection_ids),
                MetricSnapshot.date >= prev_start,
                MetricSnapshot.date <= prev_end,
            )
            .group_by(MetricSnapshot.connection_id)
            .subquery()
        )

        prev_stmt = (
            select(MetricSnapshot)
            .join(
                prev_date_sub,
                (MetricSnapshot.connection_id == prev_date_sub.c.connection_id)
                & (MetricSnapshot.date == prev_date_sub.c.max_date),
            )
        )
        prev_result = await db.execute(prev_stmt)
        prev_snapshots = prev_result.scalars().all()

        for snap in prev_snapshots:
            try:
                metrics = json.loads(snap.metrics_json)
            except (json.JSONDecodeError, TypeError):
                continue
            prev_followers += metrics.get("followers", 0)
            prev_views += metrics.get("views", 0)
            prev_engagement += metrics.get("engagement", 0.0)
            prev_count += 1

    prev_avg_engagement = round(prev_engagement / prev_count, 2) if prev_count > 0 else 0.0

    def _compute_delta(current: float, previous: float) -> tuple[float, float | None]:
        delta = round(current - previous, 2)
        if previous > 0:
            delta_pct = round((delta / previous) * 100, 2)
        else:
            delta_pct = None
        return delta, delta_pct

    followers_delta, followers_delta_pct = _compute_delta(total_followers, prev_followers)
    views_delta, views_delta_pct = _compute_delta(total_views, prev_views)
    engagement_delta, engagement_delta_pct = _compute_delta(avg_engagement, prev_avg_engagement)

    # ---- Total content count ----
    content_count_stmt = (
        select(func.count(ContentItem.id))
        .join(Connection, ContentItem.connection_id == Connection.id)
        .where(Connection.workspace_id == workspace_id)
    )
    if parsed_start:
        content_count_stmt = content_count_stmt.where(ContentItem.date >= parsed_start)
    if parsed_end:
        content_count_stmt = content_count_stmt.where(ContentItem.date <= parsed_end)

    content_count_result = await db.execute(content_count_stmt)
    total_content = content_count_result.scalar() or 0

    kpi_cards = [
        KPICard(
            metric="Total Followers",
            value=float(total_followers),
            previous_value=float(prev_followers) if prev_followers else None,
            delta=followers_delta,
            delta_percent=followers_delta_pct,
        ),
        KPICard(
            metric="Total Views",
            value=float(total_views),
            previous_value=float(prev_views) if prev_views else None,
            delta=views_delta,
            delta_percent=views_delta_pct,
        ),
        KPICard(
            metric="Avg Engagement",
            value=avg_engagement,
            previous_value=prev_avg_engagement if prev_avg_engagement else None,
            delta=engagement_delta,
            delta_percent=engagement_delta_pct,
        ),
        KPICard(
            metric="Total Content",
            value=float(total_content),
        ),
    ]

    # ---- Top 3 content items ----
    top_content_stmt = (
        select(ContentItem, Connection.platform)
        .join(Connection, ContentItem.connection_id == Connection.id)
        .where(Connection.workspace_id == workspace_id)
        .order_by(ContentItem.engagement.desc())
        .limit(3)
    )
    top_content_result = await db.execute(top_content_stmt)
    top_content_rows = top_content_result.all()

    top_content = [
        TopContentItem(
            id=row.ContentItem.id,
            title=row.ContentItem.title,
            platform=row.platform,
            url=row.ContentItem.url,
            type=row.ContentItem.type,
            engagement=row.ContentItem.engagement,
            date=row.ContentItem.date.isoformat() if row.ContentItem.date else None,
        )
        for row in top_content_rows
    ]

    # ---- Active goals with progress ----
    goals_stmt = select(Goal).where(Goal.workspace_id == workspace_id)
    goals_result = await db.execute(goals_stmt)
    goals = goals_result.scalars().all()

    goal_responses: list[GoalResponse] = []
    for goal in goals:
        current_value = await _compute_goal_progress(db, goal, connection_ids)
        progress_pct = round((current_value / goal.target) * 100, 2) if goal.target > 0 else 0.0
        goal_responses.append(
            GoalResponse(
                id=goal.id,
                metric=goal.metric,
                target=goal.target,
                current_value=current_value,
                progress_percent=progress_pct,
                deadline=goal.deadline.isoformat(),
                created_at=goal.created_at,
            ),
        )

    return DashboardResponse(
        total_audience=total_followers,
        kpi_cards=kpi_cards,
        top_content=[item.model_dump() for item in top_content],
        goals=[g.model_dump() for g in goal_responses],
    )


async def _compute_goal_progress(
    db: AsyncSession,
    goal: Goal,
    connection_ids: list[int],
) -> float:
    """Compute the current value for a goal metric from latest snapshots."""
    if not connection_ids:
        return 0.0

    latest_date_sub = (
        select(
            MetricSnapshot.connection_id,
            func.max(MetricSnapshot.date).label("max_date"),
        )
        .where(MetricSnapshot.connection_id.in_(connection_ids))
        .group_by(MetricSnapshot.connection_id)
        .subquery()
    )

    stmt = (
        select(MetricSnapshot)
        .join(
            latest_date_sub,
            (MetricSnapshot.connection_id == latest_date_sub.c.connection_id)
            & (MetricSnapshot.date == latest_date_sub.c.max_date),
        )
    )
    result = await db.execute(stmt)
    snapshots = result.scalars().all()

    metric_key = goal.metric.lower().replace(" ", "_")
    total = 0.0
    for snap in snapshots:
        try:
            metrics = json.loads(snap.metrics_json)
        except (json.JSONDecodeError, TypeError):
            continue
        total += metrics.get(metric_key, 0)

    return total


async def get_platform_trends(
    db: AsyncSession,
    connection_id: int,
    start_date: str | None = None,
    end_date: str | None = None,
) -> PlatformTrendResponse:
    """Return time-series trend data for a specific connection.

    Queries metric_snapshots within the optional date range and returns
    a list of TrendPoint objects.
    """
    parsed_start = _parse_date(start_date)
    parsed_end = _parse_date(end_date)

    stmt = select(MetricSnapshot).where(MetricSnapshot.connection_id == connection_id)

    if parsed_start:
        stmt = stmt.where(MetricSnapshot.date >= parsed_start)
    if parsed_end:
        stmt = stmt.where(MetricSnapshot.date <= parsed_end)

    stmt = stmt.order_by(MetricSnapshot.date.asc())

    result = await db.execute(stmt)
    snapshots = result.scalars().all()

    # Determine platform from connection
    conn_stmt = select(Connection).where(Connection.id == connection_id)
    conn_result = await db.execute(conn_stmt)
    connection = conn_result.scalar_one_or_none()
    platform = connection.platform if connection else "unknown"

    data_points: list[TrendPoint] = []
    for snap in snapshots:
        try:
            metrics = json.loads(snap.metrics_json)
        except (json.JSONDecodeError, TypeError):
            continue
        data_points.append(
            TrendPoint(
                date=snap.date.isoformat(),
                followers=metrics.get("followers"),
                views=metrics.get("views"),
                engagement=metrics.get("engagement"),
            ),
        )

    return PlatformTrendResponse(
        platform=platform,
        connection_id=connection_id,
        data=data_points,
    )
