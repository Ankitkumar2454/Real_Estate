import os
from pathlib import Path
from typing import Tuple

from fastapi import HTTPException, UploadFile, status

from ..config import get_settings


settings = get_settings()


async def save_project_media(
    project_id: str, file: UploadFile
) -> Tuple[str, str]:
    """
    Save an uploaded file under uploads/{project_id}/filename.

    Returns (relative_path, absolute_path).
    """
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file must have a filename",
        )

    upload_root: Path = settings.UPLOAD_DIR
    project_dir = upload_root / project_id
    project_dir.mkdir(parents=True, exist_ok=True)

    sanitized_name = os.path.basename(file.filename)
    dest_path = project_dir / sanitized_name

    try:
        content = await file.read()
        with dest_path.open("wb") as f:
            f.write(content)
    except OSError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save uploaded file: {exc}",
        ) from exc

    relative_path = f"uploads/{project_id}/{sanitized_name}"
    return relative_path, str(dest_path)

