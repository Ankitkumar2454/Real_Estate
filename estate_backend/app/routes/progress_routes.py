from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..dependencies import get_db, standard_response
from ..schemas.progress_schema import ProgressBase, ProgressPublic
from ..services.progress_service import ProgressService
from ..utils.file_upload import save_project_media
from ..utils.role_checker import UserRole, require_roles


router = APIRouter()


def get_progress_service(db: AsyncIOMotorDatabase = Depends(get_db)) -> ProgressService:
    return ProgressService(db)


@router.post(
    "/",
    response_model=dict,
    dependencies=[Depends(require_roles(UserRole.PROJECT_MANAGER, UserRole.SITE_ENGINEER))],
)
async def upload_progress(
    project_id: str = Form(...),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    completion_percentage: float = Form(...),
    milestone: Optional[str] = Form(None),
    geo_lat: Optional[float] = Form(None),
    geo_lng: Optional[float] = Form(None),
    media: Optional[UploadFile] = File(None),
    progress_service: ProgressService = Depends(get_progress_service),
):
    payload = ProgressBase(
        project_id=project_id,
        title=title,
        description=description,
        completion_percentage=completion_percentage,
        milestone=milestone,
        geo_lat=geo_lat,
        geo_lng=geo_lng,
    )

    media_path: Optional[str] = None
    if media is not None:
        media_path, _ = await save_project_media(project_id, media)

    try:
        doc = await progress_service.create_progress(payload, media_path)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    public = ProgressPublic(
        id=str(doc["_id"]),
        project_id=str(doc["project_id"]),
        title=doc["title"],
        description=doc.get("description"),
        completion_percentage=doc["completion_percentage"],
        milestone=doc.get("milestone"),
        geo_lat=doc.get("geo_lat"),
        geo_lng=doc.get("geo_lng"),
        media_url=doc.get("media_url"),
    )
    return standard_response(True, "Progress uploaded successfully", public.model_dump())


@router.get("/by-project/{project_id}", response_model=dict)
async def list_progress_by_project(
    project_id: str,
    progress_service: ProgressService = Depends(get_progress_service),
):
    try:
        docs = await progress_service.list_progress_for_project(project_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    updates: List[ProgressPublic] = [
        ProgressPublic(
            id=str(doc["_id"]),
            project_id=str(doc["project_id"]),
            title=doc["title"],
            description=doc.get("description"),
            completion_percentage=doc["completion_percentage"],
            milestone=doc.get("milestone"),
            geo_lat=doc.get("geo_lat"),
            geo_lng=doc.get("geo_lng"),
            media_url=doc.get("media_url"),
        )
        for doc in docs
    ]
    return standard_response(True, "Progress fetched successfully", [u.model_dump() for u in updates])


@router.get("/ping")
async def ping():
    return standard_response(True, "Progress routes alive", None)

