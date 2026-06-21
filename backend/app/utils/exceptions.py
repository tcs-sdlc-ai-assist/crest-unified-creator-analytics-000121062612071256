class AppException(Exception):
    """Base application exception with HTTP status code and detail message."""

    def __init__(self, status_code: int = 500, detail: str = "Internal server error") -> None:
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


class ValidationError(AppException):
    """400 Bad Request — invalid or missing input."""

    def __init__(self, detail: str = "Validation error") -> None:
        super().__init__(status_code=400, detail=detail)


class AuthenticationError(AppException):
    """401 Unauthorized — missing or invalid credentials."""

    def __init__(self, detail: str = "Authentication required") -> None:
        super().__init__(status_code=401, detail=detail)


class AuthorizationError(AppException):
    """403 Forbidden — insufficient permissions."""

    def __init__(self, detail: str = "Permission denied") -> None:
        super().__init__(status_code=403, detail=detail)


class NotFoundError(AppException):
    """404 Not Found — requested resource does not exist."""

    def __init__(self, detail: str = "Resource not found") -> None:
        super().__init__(status_code=404, detail=detail)


class ConflictError(AppException):
    """409 Conflict — duplicate or conflicting resource."""

    def __init__(self, detail: str = "Resource conflict") -> None:
        super().__init__(status_code=409, detail=detail)


class PlatformAPIError(AppException):
    """502 Bad Gateway — upstream platform API failure."""

    def __init__(self, detail: str = "Platform API error") -> None:
        super().__init__(status_code=502, detail=detail)


class SyncFailureError(AppException):
    """500 Internal Server Error — data sync operation failed."""

    def __init__(self, detail: str = "Sync operation failed") -> None:
        super().__init__(status_code=500, detail=detail)


class ExportGenerationError(AppException):
    """500 Internal Server Error — export file generation failed."""

    def __init__(self, detail: str = "Export generation failed") -> None:
        super().__init__(status_code=500, detail=detail)
