import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy import select

from app.core.config import settings
from app.core.database import async_session_factory
from app.models.workspace import Workspace
from app.services.sync_engine import PlatformSyncEngine
from app.services.digest_service import send_daily_digest

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def sync_job() -> None:
    """Periodic job: sync all connections for every workspace."""
    logger.info("Scheduler: starting platform sync job")
    engine = PlatformSyncEngine()
    async with async_session_factory() as session:
        try:
            result = await session.execute(select(Workspace))
            workspaces = result.scalars().all()
            for ws in workspaces:
                try:
                    await engine.sync_all_connections(session, ws.id)
                except Exception as exc:
                    logger.error(
                        "Sync failed for workspace %d: %s", ws.id, str(exc),
                    )
            await session.commit()
            logger.info("Scheduler: platform sync job complete")
        except Exception as exc:
            await session.rollback()
            logger.error("Scheduler: sync job error — %s", str(exc))


async def digest_job() -> None:
    """Periodic job: send daily digest emails to opted-in users."""
    logger.info("Scheduler: starting daily digest job")
    async with async_session_factory() as session:
        try:
            await send_daily_digest(session)
            await session.commit()
            logger.info("Scheduler: daily digest job complete")
        except Exception as exc:
            await session.rollback()
            logger.error("Scheduler: digest job error — %s", str(exc))


def start_scheduler() -> None:
    """Register jobs and start the async scheduler."""
    scheduler.add_job(
        sync_job,
        "interval",
        hours=settings.SYNC_INTERVAL_HOURS,
        id="platform_sync",
        replace_existing=True,
    )
    scheduler.add_job(
        digest_job,
        "cron",
        hour=settings.DIGEST_CRON_HOUR,
        id="daily_digest",
        replace_existing=True,
    )
    scheduler.start()
    logger.info(
        "Scheduler started — sync every %dh, digest at %02d:00",
        settings.SYNC_INTERVAL_HOURS,
        settings.DIGEST_CRON_HOUR,
    )


def stop_scheduler() -> None:
    """Shut down the scheduler without waiting for running jobs."""
    scheduler.shutdown(wait=False)
    logger.info("Scheduler stopped")
