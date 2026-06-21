import datetime as dt

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token
from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RegisterResponse,
    WorkspaceInfo,
)
from app.utils.exceptions import AuthenticationError, ConflictError
from app.utils.security import hash_password, verify_password


async def register(db: AsyncSession, data: RegisterRequest) -> RegisterResponse:
    """Register a new user, create a default workspace, and return the user info."""
    result = await db.execute(select(User).where(User.email == data.email))
    existing = result.scalar_one_or_none()
    if existing is not None:
        raise ConflictError(detail="A user with this email already exists")

    user = User(
        email=data.email,
        password_hash=hash_password(data.password),
        display_name=data.display_name,
    )
    db.add(user)
    await db.flush()

    workspace = Workspace(name=f"{data.display_name}'s Workspace")
    db.add(workspace)
    await db.flush()

    member = WorkspaceMember(
        workspace_id=workspace.id,
        user_id=user.id,
        role="admin",
    )
    db.add(member)
    await db.flush()

    return RegisterResponse(
        user_id=user.id,
        email=user.email,
        display_name=user.display_name,
    )


async def login(db: AsyncSession, data: LoginRequest) -> LoginResponse:
    """Authenticate a user and return a JWT along with their workspace list."""
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if user is None or not verify_password(data.password, user.password_hash):
        raise AuthenticationError(detail="Invalid email or password")

    user.last_login = dt.datetime.now(dt.timezone.utc)
    await db.flush()

    token = create_access_token(data={"sub": str(user.id)})

    workspaces: list[WorkspaceInfo] = []
    for membership in user.workspace_memberships:
        workspaces.append(
            WorkspaceInfo(
                workspace_id=membership.workspace_id,
                name=membership.workspace.name,
            )
        )

    return LoginResponse(
        token=token,
        user_id=user.id,
        workspaces=workspaces,
    )


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    """Return a user by primary key, or ``None`` if not found."""
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()
