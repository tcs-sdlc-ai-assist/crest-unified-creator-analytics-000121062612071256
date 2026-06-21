import logging
from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.database import create_tables, engine
from app.routers import (
    auth,
    connections,
    content,
    dashboard,
    digest,
    export,
    goals,
    health,
    sync,
    trends,
    workspaces,
)
from app.scheduler import start_scheduler, stop_scheduler
from app.utils.exceptions import AppException

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan: startup and shutdown hooks."""
    # Startup
    await create_tables()
    start_scheduler()
    logger.info("Crest API started")
    yield
    # Shutdown
    stop_scheduler()
    await engine.dispose()
    logger.info("Crest API shut down")


app = FastAPI(
    title="Crest API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    """Global handler that converts AppException into a JSON error response."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )


# --- Routers ---
app.include_router(auth.router)
app.include_router(workspaces.router)
app.include_router(connections.router)
app.include_router(dashboard.router)
app.include_router(trends.router)
app.include_router(content.router)
app.include_router(goals.router)
app.include_router(export.router)
app.include_router(digest.router)
app.include_router(sync.router)
app.include_router(health.router)
