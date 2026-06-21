from fastapi import APIRouter

router = APIRouter(prefix="/api", tags=["health"])


@router.get(
    "/health",
    response_model=dict,
    status_code=200,
)
async def health_check() -> dict:
    """Return a simple health-check response. No authentication required."""
    return {"status": "ok", "version": "1.0.0"}
