import os
from cryptography.fernet import Fernet

_key = os.getenv("ENCRYPTION_KEY", "")


def _get_fernet() -> Fernet:
    global _key
    if not _key:
        _key = Fernet.generate_key().decode()
        key_path = os.path.join(
            os.path.dirname(__file__), "..", "data", ".encryption_key"
        )
        os.makedirs(os.path.dirname(key_path), exist_ok=True)
        with open(key_path, "w") as f:
            f.write(_key)
    if isinstance(_key, str):
        _key_bytes = _key.encode()
    else:
        _key_bytes = _key
    return Fernet(_key_bytes)


def encrypt(plaintext: str) -> str:
    if not plaintext:
        return ""
    f = _get_fernet()
    return f.encrypt(plaintext.encode()).decode()


def decrypt(ciphertext: str) -> str:
    if not ciphertext:
        return ""
    try:
        f = _get_fernet()
        return f.decrypt(ciphertext.encode()).decode()
    except Exception:
        return ""
