import datetime as dt
import json
import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.models.goal import Goal
from app.models.metric_snapshot import MetricSnapshot
from app.schemas.goal import GoalCreate, GoalResponse, GoalUpdate
from app.utils.exceptions import NotFoundError

logger = logging.getLogger(__name__)


async def create_goal(
    db: AsyncSession,
    workspace_id: int,
    user_id: int,
    data: GoalCreate,
) -> GoalResponse:
    """Create a new goal for a workspace."""
    goal = Goal(
        workspace_id=workspace_id,
        user_id=user_id,
        metric=data.metric,
        target=data.target,
        deadline=dt.date.fromisoformat(data.deadline),
    )
    db.add(goal)
    await db.flush()
    await db.refresh(goal)

    current_value = await compute_progress(db, goal)
    progress_pct = round((current_value / goal.target) * 100, 2) if goal.target > 0 else 0.0

    return GoalResponse(
        id=goal.id,
        metric=goal.metric,
        target=goal.target,
        current_value=current_value,
        progress_percent=progress_pct,
        deadline=goal.deadline.isoformat(),
        created_at=goal.created_at,
    )


async def list_goals(
    db: AsyncSession,
    workspace_id: int,
) -> list[GoalResponse]:
    """List all goals for a workspace with computed progress."""
    stmt = select(Goal).where(Goal.workspace_id == workspace_id)
    result = await db.execute(stmt)
    goals = result.scalars().all()

    responses: list[GoalResponse] = []
    for goal in goals:
        current_value = await compute_progress(db, goal)
        progress_pct = round((current_value / goal.target) * 100, 2) if goal.target > 0 else 0.0
        responses.append(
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

    return responses


async def update_goal(
    db: AsyncSession,
    goal_id: int,
    workspace_id: int,
    data: GoalUpdate,
) -> GoalResponse:
    """Update an existing goal."""
    stmt = select(Goal).where(Goal.id == goal_id, Goal.workspace_id == workspace_id)
    result = await db.execute(stmt)
    goal = result.scalar_one_or_none()

    if goal is None:
        raise NotFoundError(detail=f"Goal {goal_id} not found in workspace {workspace_id}")

    if data.metric is not None:
        goal.metric = data.metric
    if data.target is not None:
        goal.target = data.target
    if data.deadline is not None:
        goal.deadline = dt.date.fromisoformat(data.deadline)

    await db.flush()
    await db.refresh(goal)

    current_value = await compute_progress(db, goal)
    progress_pct = round((current_value / goal.target) * 100, 2) if goal.target > 0 else 0.0

    return GoalResponse(
        id=goal.id,
        metric=goal.metric,
        target=goal.target,
        current_value=current_value,
        progress_percent=progress_pct,
        deadline=goal.deadline.isoformat(),
        created_at=goal.created_at,
    )


async def delete_goal(
    db: AsyncSession,
    goal_id: int,
    workspace_id: int,
) -> None:
    """Delete a goal by id within a workspace."""
    stmt = select(Goal).where(Goal.id == goal_id, Goal.workspace_id == workspace_id)
    result = await db.execute(stmt)
    goal = result.scalar_one_or_none()

    if goal is None:
        raise NotFoundError(detail=f"Goal {goal_id} not found in workspace {workspace_id}")

    await db.delete(goal)
    await db.flush()

    logger.info("Deleted goal %d from workspace %d", goal_id, workspace_id)


async def compute_progress(db: AsyncSession, goal: Goal) -> float:
    """Calculate the current value for a goal from the latest metric snapshots.

    Sums the goal's metric key across the latest snapshot for each
    connection in the goal's workspace.
    """
    # Get connection ids for the workspace
    conn_stmt = select(Connection.id).where(Connection.workspace_id == goal.workspace_id)
    conn_result = await db.execute(conn_stmt)
    connection_ids = [row[0] for row in conn_result.all()]

    if not connection_ids:
        return 0.0

    # Latest snapshot per connection
    latest_date_sub = (
        select(
            MetricSnapshot.connection_id,
            func.max(MetricSnapshot.date).label("max_date"),
        )
        .where(MetricSnapshot.connection_id.in_(connection_ids))
        .group_by(MetricSnapshot.connection_id)
        .subquery()
    )

    snap_stmt = (
        select(MetricSnapshot)
        .join(
            latest_date_sub,
            (MetricSnapshot.connection_id == latest_date_sub.c.connection_id)
            & (MetricSnapshot.date == latest_date_sub.c.max_date),
        )
    )
    snap_result = await db.execute(snap_stmt)
    snapshots = snap_result.scalars().all()

    metric_key = goal.metric.lower().replace(" ", "_")
    total = 0.0
    for snap in snapshots:
        try:
            metrics = json.loads(snap.metrics_json)
        except (json.JSONDecodeError, TypeError):
            continue
        total += metrics.get(metric_key, 0)

    return total
