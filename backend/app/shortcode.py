"""Short code generation.

Mimics the base64-like style used in the reference UI (e.g. "NDQ=", "Mzk=")
by base64-encoding the zero-padded row id. This keeps codes short, unique
(derived from the primary key) and visually consistent with the mockup.
"""
import base64


def encode_id(row_id: int) -> str:
    raw = str(row_id).encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("utf-8")


def decode_code(code: str) -> int | None:
    try:
        raw = base64.urlsafe_b64decode(code.encode("utf-8"))
        return int(raw.decode("utf-8"))
    except Exception:
        return None
