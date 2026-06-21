import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.digest_opt_in import DigestOptIn
from app.schemas.digest import DigestResponse
from app.utils.exceptions import NotFoundError

logger = logging.getLogger(__name__)


async def opt_in(
    db: AsyncSession,
    workspace_id: int,
    user_id: int,
    email: str,
) -> DigestResponse:
    """Upsert a DigestOptIn record, setting opted_in=True.

    If a record already exists for the workspace/user/email combination,
    it is updated; otherwise a new record is created.
    """
    stmt = select(DigestOptIn).where(
        DigestOptIn.workspace_id == workspace_id,
        DigestOptIn.user_id == user_id,
        DigestOptIn.email == email,
    )
    result = await db.execute(stmt)
    record = result.scalar_one_or_none()

    if record is not None:
        record.opted_in = True
    else:
        record = DigestOptIn(
            workspace_id=workspace_id,
            user_id=user_id,
            email=email,
            opted_in=True,
        )
        db.add(record)

    await db.flush()

    logger.info(
        "User %d opted in to digest for workspace %d (email=%s)",
        user_id,
        workspace_id,
        email,
    )

    return DigestResponse(status="opted_in", email=email)


async def opt_out(
    db: AsyncSession,
    workspace_id: int,
    user_id: int,
    email: str,
) -> DigestResponse:
    """Set opted_in=False for an existing DigestOptIn record.

    Raises NotFoundError if no matching record exists.
    """
    stmt = select(DigestOptIn).where(
        DigestOptIn.workspace_id == workspace_id,
        DigestOptIn.user_id == user_id,
        DigestOptIn.email == email,
    )
    result = await db.execute(stmt)
    record = result.scalar_one_or_none()

    if record is None:
        raise NotFoundError(
            detail=f"No digest opt-in found for user {user_id} in workspace {workspace_id}",
        )

    record.opted_in = False
    await db.flush()

    logger.info(
        "User %d opted out of digest for workspace %d (email=%s)",
        user_id,
        workspace_id,
        email,
    )

    return DigestResponse(status="opted_out", email=email)


async def send_daily_digest(db: AsyncSession) -> None:
    """Stub: query opted-in users and log digest content instead of sending email.

    In production this would compose a digest email from recent metrics
    and content, then send it via an email service.
    """
    stmt = select(DigestOptIn).where(DigestOptIn.opted_in.is_(True))
    result = await db.execute(stmt)
    opted_in_records = result.scalars().all()

    if not opted_in_records:
        logger.info("No opted-in users for daily digest — skipping")
        return

    for record in opted_in_records:
        digest_content = (
            f"Daily Digest for workspace {record.workspace_id}\n"
            f"Recipient: {record.email}\n"
            f"Summary: Your platforms are performing well. "
            f"Check the dashboard for detailed metrics."
        )
        logger.info(
            "Would send digest to %s (workspace=%d, user=%d):\n%s",
            record.email,
            record.workspace_id,
            record.user_id,
            digest_content,
        )

    logger.info("Daily digest run complete — %d recipients processed", len(opted_in_records))
