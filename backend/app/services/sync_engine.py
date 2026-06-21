import datetime as dt
import json
import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.models.content_item import ContentItem
from app.models.metric_snapshot import MetricSnapshot
from app.services.platform_api_client import get_platform_client
from app.utils.exceptions import PlatformAPIError, SyncFailureError

logger = logging.getLogger(__name__)


class PlatformSyncEngine:
    """Orchestrates data synchronisation from connected platforms."""

    async def sync_connection(self, db: AsyncSession, connection: Connection) -> dict:
        """Sync metrics and content for a single connection.

        Fetches metrics from the platform API, upserts a MetricSnapshot for
        today, fetches content items and upserts them.

        Returns:
            A dict summarising the sync result.
        """
        try:
            client = get_platform_client(connection.platform)
        except ValueError as exc:
            raise PlatformAPIError(
                detail=f"Unsupported platform: {connection.platform}",
            ) from exc

        try:
            metrics = await client.fetch_metrics(connection.id)
        except Exception as exc:
            raise PlatformAPIError(
                detail=f"Failed to fetch metrics for connection {connection.id}: {exc}",
            ) from exc

        today = dt.date.today()

        # Upsert MetricSnapshot by connection_id + date
        stmt = select(MetricSnapshot).where(
            MetricSnapshot.connection_id == connection.id,
            MetricSnapshot.date == today,
        )
        result = await db.execute(stmt)
        snapshot = result.scalar_one_or_none()

        if snapshot is not None:
            snapshot.metrics_json = json.dumps(metrics)
        else:
            snapshot = MetricSnapshot(
                connection_id=connection.id,
                date=today,
                metrics_json=json.dumps(metrics),
            )
            db.add(snapshot)

        # Fetch and upsert content items
        try:
            content_list = await client.fetch_content(connection.id)
        except Exception as exc:
            raise PlatformAPIError(
                detail=f"Failed to fetch content for connection {connection.id}: {exc}",
            ) from exc

        for item_data in content_list:
            content_stmt = select(ContentItem).where(
                ContentItem.connection_id == connection.id,
                ContentItem.platform_content_id == item_data["platform_content_id"],
            )
            content_result = await db.execute(content_stmt)
            existing = content_result.scalar_one_or_none()

            if existing is not None:
                existing.title = item_data.get("title", existing.title)
                existing.url = item_data.get("url", existing.url)
                existing.type = item_data.get("type", existing.type)
                existing.engagement = item_data.get("engagement", existing.engagement)
                existing.date = today
            else:
                content_item = ContentItem(
                    connection_id=connection.id,
                    platform_content_id=item_data["platform_content_id"],
                    title=item_data.get("title", ""),
                    url=item_data.get("url", ""),
                    type=item_data.get("type", "post"),
                    engagement=item_data.get("engagement", 0.0),
                    date=today,
                )
                db.add(content_item)

        await db.flush()

        logger.info(
            "Synced connection %d (%s): metrics=%s, content_items=%d",
            connection.id,
            connection.platform,
            metrics,
            len(content_list),
        )

        return {
            "connection_id": connection.id,
            "platform": connection.platform,
            "metrics_synced": True,
            "content_items_synced": len(content_list),
        }

    async def sync_all_connections(
        self, db: AsyncSession, workspace_id: int,
    ) -> list[dict]:
        """Sync all connections for a workspace with per-connection error isolation.

        Each connection is synced independently; a failure in one does not
        prevent the others from completing.
        """
        stmt = select(Connection).where(
            Connection.workspace_id == workspace_id,
            Connection.status == "connected",
        )
        result = await db.execute(stmt)
        connections = result.scalars().all()

        if not connections:
            logger.warning("No active connections found for workspace %d", workspace_id)
            return []

        results: list[dict] = []
        for conn in connections:
            try:
                sync_result = await self.sync_connection(db, conn)
                results.append(sync_result)
            except (PlatformAPIError, SyncFailureError) as exc:
                logger.error(
                    "Sync failed for connection %d (%s): %s",
                    conn.id,
                    conn.platform,
                    exc.detail,
                )
                results.append({
                    "connection_id": conn.id,
                    "platform": conn.platform,
                    "metrics_synced": False,
                    "error": exc.detail,
                })
            except Exception as exc:
                logger.error(
                    "Unexpected error syncing connection %d (%s): %s",
                    conn.id,
                    conn.platform,
                    str(exc),
                )
                results.append({
                    "connection_id": conn.id,
                    "platform": conn.platform,
                    "metrics_synced": False,
                    "error": str(exc),
                })

        return results
