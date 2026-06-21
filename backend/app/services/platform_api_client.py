import logging
import random
from abc import ABC, abstractmethod

logger = logging.getLogger(__name__)


class PlatformAPIClient(ABC):
    """Abstract base class for platform API integrations."""

    @abstractmethod
    async def fetch_metrics(self, connection_id: int) -> dict:
        """Fetch current metrics for a connection."""

    @abstractmethod
    async def fetch_content(self, connection_id: int) -> list[dict]:
        """Fetch recent content items for a connection."""


class YouTubeClient(PlatformAPIClient):
    """Stub YouTube API client returning realistic mock data."""

    async def fetch_metrics(self, connection_id: int) -> dict:
        return {
            "followers": random.randint(50000, 500000),
            "views": random.randint(200000, 2000000),
            "engagement": round(random.uniform(2.0, 6.5), 2),
            "subscribers": random.randint(40000, 450000),
        }

    async def fetch_content(self, connection_id: int) -> list[dict]:
        return [
            {
                "platform_content_id": f"yt-{connection_id}-{i}",
                "title": f"YouTube Video #{i}",
                "url": f"https://youtube.com/watch?v=mock{connection_id}{i}",
                "type": "video",
                "engagement": round(random.uniform(2.0, 8.0), 2),
            }
            for i in range(1, 6)
        ]


class TikTokClient(PlatformAPIClient):
    """Stub TikTok API client returning realistic mock data."""

    async def fetch_metrics(self, connection_id: int) -> dict:
        return {
            "followers": random.randint(100000, 500000),
            "views": random.randint(500000, 2000000),
            "engagement": round(random.uniform(3.5, 8.5), 2),
            "subscribers": 0,
        }

    async def fetch_content(self, connection_id: int) -> list[dict]:
        return [
            {
                "platform_content_id": f"tt-{connection_id}-{i}",
                "title": f"TikTok Video #{i}",
                "url": f"https://tiktok.com/@user/video/mock{connection_id}{i}",
                "type": "video",
                "engagement": round(random.uniform(3.0, 8.5), 2),
            }
            for i in range(1, 6)
        ]


class InstagramClient(PlatformAPIClient):
    """Stub Instagram API client returning realistic mock data."""

    async def fetch_metrics(self, connection_id: int) -> dict:
        return {
            "followers": random.randint(10000, 300000),
            "views": random.randint(50000, 1000000),
            "engagement": round(random.uniform(1.5, 5.0), 2),
            "subscribers": 0,
        }

    async def fetch_content(self, connection_id: int) -> list[dict]:
        return [
            {
                "platform_content_id": f"ig-{connection_id}-{i}",
                "title": f"Instagram Post #{i}",
                "url": f"https://instagram.com/p/mock{connection_id}{i}",
                "type": random.choice(["image", "reel", "carousel"]),
                "engagement": round(random.uniform(1.5, 6.0), 2),
            }
            for i in range(1, 6)
        ]


class XClient(PlatformAPIClient):
    """Stub X (Twitter) API client returning realistic mock data."""

    async def fetch_metrics(self, connection_id: int) -> dict:
        return {
            "followers": random.randint(10000, 400000),
            "views": random.randint(100000, 1500000),
            "engagement": round(random.uniform(1.5, 4.5), 2),
            "subscribers": 0,
        }

    async def fetch_content(self, connection_id: int) -> list[dict]:
        return [
            {
                "platform_content_id": f"x-{connection_id}-{i}",
                "title": f"Post #{i}",
                "url": f"https://x.com/user/status/mock{connection_id}{i}",
                "type": "tweet",
                "engagement": round(random.uniform(1.5, 5.0), 2),
            }
            for i in range(1, 6)
        ]


class NewsletterClient(PlatformAPIClient):
    """Stub Newsletter API client returning realistic mock data."""

    async def fetch_metrics(self, connection_id: int) -> dict:
        return {
            "followers": 0,
            "views": random.randint(5000, 50000),
            "engagement": round(random.uniform(3.0, 7.0), 2),
            "subscribers": random.randint(10000, 200000),
        }

    async def fetch_content(self, connection_id: int) -> list[dict]:
        return [
            {
                "platform_content_id": f"nl-{connection_id}-{i}",
                "title": f"Newsletter Issue #{i}",
                "url": f"https://newsletter.example.com/issue/mock{connection_id}{i}",
                "type": "newsletter",
                "engagement": round(random.uniform(3.0, 7.0), 2),
            }
            for i in range(1, 4)
        ]


_PLATFORM_CLIENTS: dict[str, type[PlatformAPIClient]] = {
    "youtube": YouTubeClient,
    "tiktok": TikTokClient,
    "instagram": InstagramClient,
    "x": XClient,
    "newsletter": NewsletterClient,
}


def get_platform_client(platform: str) -> PlatformAPIClient:
    """Factory function that returns the appropriate platform client.

    Args:
        platform: Platform identifier string (e.g. 'youtube', 'tiktok').

    Returns:
        An instance of the corresponding PlatformAPIClient subclass.

    Raises:
        ValueError: If the platform is not supported.
    """
    client_cls = _PLATFORM_CLIENTS.get(platform.lower())
    if client_cls is None:
        raise ValueError(f"Unsupported platform: {platform}")
    return client_cls()
