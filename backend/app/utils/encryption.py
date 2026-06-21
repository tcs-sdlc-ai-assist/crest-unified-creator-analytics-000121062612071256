import base64
import hashlib

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


def _derive_fernet_key(raw_key: str) -> bytes:
    """Derive a URL-safe base64-encoded 32-byte key from the raw config value.

    Fernet requires exactly 32 url-safe-base64-encoded bytes.  We SHA-256 hash
    the raw key to guarantee a consistent 32-byte value, then base64-encode it.
    """
    digest = hashlib.sha256(raw_key.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest)


_fernet = Fernet(_derive_fernet_key(settings.AES_ENCRYPTION_KEY))


def encrypt_token(token: str) -> str:
    """Encrypt a plaintext token string and return the ciphertext as a UTF-8 string."""
    return _fernet.encrypt(token.encode("utf-8")).decode("utf-8")


def decrypt_token(encrypted: str) -> str:
    """Decrypt a Fernet-encrypted token string back to plaintext.

    Raises ``ValueError`` if the token is invalid or has been tampered with.
    """
    try:
        return _fernet.decrypt(encrypted.encode("utf-8")).decode("utf-8")
    except InvalidToken as exc:
        raise ValueError("Invalid or corrupted encrypted token") from exc
