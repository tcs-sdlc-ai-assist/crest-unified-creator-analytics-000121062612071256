"""Seed script: populates the database with demo data for local development."""

import asyncio
import datetime as dt
import json
import logging
import random

from app.core.database import async_session_factory, create_tables
from app.models.connection import Connection
from app.models.content_item import ContentItem
from app.models.metric_snapshot import MetricSnapshot
from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember
from app.utils.security import hash_password

logger = logging.getLogger(__name__)

DEMO_EMAIL = "demo@crest.com"
DEMO_PASSWORD = "Demo123!"


async def seed() -> None:
    """Create demo user, workspace, connections, snapshots, and content items."""
    await create_tables()

    async with async_session_factory() as session:
        try:
            # --- Demo user ---
            user = User(
                email=DEMO_EMAIL,
                password_hash=hash_password(DEMO_PASSWORD),
                display_name="Demo User",
            )
            session.add(user)
            await session.flush()

            # --- Workspace ---
            workspace = Workspace(name="Demo User's Workspace")
            session.add(workspace)
            await session.flush()

            # --- Workspace membership ---
            member = WorkspaceMember(
                workspace_id=workspace.id,
                user_id=user.id,
                role="admin",
            )
            session.add(member)
            await session.flush()

            # --- Connections ---
            platforms = ["youtube", "instagram", "tiktok"]
            connections: list[Connection] = []
            for platform in platforms:
                conn = Connection(
                    workspace_id=workspace.id,
                    platform=platform,
                    encrypted_token="demo-token-encrypted",
                    status="connected",
                )
                session.add(conn)
                connections.append(conn)
            await session.flush()

            # --- Metric snapshots (last 30 days) ---
            today = dt.date.today()
            for conn in connections:
                base_followers = random.randint(5000, 50000)
                base_views = random.randint(10000, 100000)
                base_engagement = round(random.uniform(1.5, 8.0), 2)
                for day_offset in range(30):
                    snapshot_date = today - dt.timedelta(days=29 - day_offset)
                    followers = base_followers + day_offset * random.randint(10, 100)
                    views = base_views + day_offset * random.randint(50, 500)
                    engagement = round(
                        base_engagement + random.uniform(-0.5, 0.5), 2,
                    )
                    likes = random.randint(100, 5000)
                    comments = random.randint(10, 500)
                    metrics = {
                        "followers": followers,
                        "views": views,
                        "engagement_rate": engagement,
                        "likes": likes,
                        "comments": comments,
                    }
                    snapshot = MetricSnapshot(
                        connection_id=conn.id,
                        date=snapshot_date,
                        metrics_json=json.dumps(metrics),
                    )
                    session.add(snapshot)

            # --- Content items ---
            content_templates = [
                {
                    "platform": "youtube",
                    "items": [
                        ("How to Grow Your Channel", "https://youtube.com/watch?v=demo1", "video"),
                        ("Top 10 Tips for Creators", "https://youtube.com/watch?v=demo2", "video"),
                        ("Behind the Scenes Vlog", "https://youtube.com/watch?v=demo3", "video"),
                    ],
                },
                {
                    "platform": "instagram",
                    "items": [
                        ("Summer Collection Launch", "https://instagram.com/p/demo1", "post"),
                        ("Brand Collaboration Reel", "https://instagram.com/reel/demo2", "reel"),
                        ("Q&A Story Highlights", "https://instagram.com/stories/demo3", "story"),
                    ],
                },
                {
                    "platform": "tiktok",
                    "items": [
                        ("Viral Dance Challenge", "https://tiktok.com/@demo/video/1", "video"),
                        ("Product Review", "https://tiktok.com/@demo/video/2", "video"),
                        ("Day in My Life", "https://tiktok.com/@demo/video/3", "video"),
                    ],
                },
            ]

            for conn in connections:
                template = next(
                    t for t in content_templates if t["platform"] == conn.platform
                )
                for idx, (title, url, content_type) in enumerate(template["items"]):
                    content_item = ContentItem(
                        connection_id=conn.id,
                        platform_content_id=f"{conn.platform}-demo-{idx + 1}",
                        title=title,
                        url=url,
                        type=content_type,
                        engagement=round(random.uniform(500.0, 50000.0), 1),
                        date=today - dt.timedelta(days=random.randint(0, 14)),
                    )
                    session.add(content_item)

            await session.commit()
            print(f"Seed complete. Login: {DEMO_EMAIL} / {DEMO_PASSWORD}")

        except Exception:
            await session.rollback()
            logger.exception("Seed failed")
            raise


if __name__ == "__main__":
    asyncio.run(seed())
