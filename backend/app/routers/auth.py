from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RegisterResponse,
)
from app.services import user_service
from app.utils.exceptions import AppException

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=201,
)
async def register(
    data: RegisterRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RegisterResponse:
    """Register a new user account."""
    try:
        return await user_service.register(db, data)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.post(
    "/login",
    response_model=LoginResponse,
    status_code=200,
)
async def login(
    data: LoginRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LoginResponse:
    """Authenticate a user and return a JWT."""
    try:
        return await user_service.login(db, data)
    except AppException as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)


@router.post(
    "/logout",
    response_model=dict,
    status_code=200,
)
async def logout() -> dict:
    """Logout endpoint (stateless JWT — just acknowledge)."""
    return {"message": "Logged out"}
