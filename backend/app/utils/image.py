import os
from pathlib import Path
from uuid import uuid4

from PIL import Image

from app.core.config import settings

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}


def save_profile_image(file_bytes: bytes, content_type: str) -> str:
    """Resize, compress, and save a profile image. Returns the relative URL path."""
    if content_type not in ALLOWED_TYPES:
        raise ValueError("Unsupported image type")

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid4().hex}.webp"
    dest = upload_dir / filename

    from io import BytesIO
    img = Image.open(BytesIO(file_bytes)).convert("RGB")

    # Resize keeping aspect ratio
    max_dim = settings.IMAGE_MAX_DIMENSION
    img.thumbnail((max_dim, max_dim), Image.LANCZOS)

    img.save(dest, format="WEBP", quality=82, optimize=True)
    return f"/uploads/{filename}"
