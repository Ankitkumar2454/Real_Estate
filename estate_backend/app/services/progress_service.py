from typing import Any, Dict, List, Optional

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..models.progress_model import ProgressInDB
from ..schemas.progress_schema import ProgressBase
from ..utils.file_upload import save_project_media
from .project_service import ProjectService


class ProgressService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db["progress"]
        self.project_service = ProjectService(db)

    async def create_progress(
        self,
        payload: ProgressBase,
        media_relative_path: Optional[str],
    ) -> Dict[str, Any]:
        try:
            project_oid = ObjectId(payload.project_id)
        except Exception:
            raise ValueError("Invalid project id")

        project = await self.db["projects"].find_one({"_id": project_oid})
        if not project:
            raise ValueError("Project not found")

        progress = ProgressInDB(
            project_id=project_oid,
            title=payload.title,
            description=payload.description,
            completion_percentage=payload.completion_percentage,
            milestone=payload.milestone,
            geo_lat=payload.geo_lat,
            geo_lng=payload.geo_lng,
            media_url=media_relative_path,
        )
        doc = progress.model_dump(by_alias=True, exclude_none=True)
        res = await self.collection.insert_one(doc)
        progress.id = res.inserted_id  # type: ignore[assignment]

        # Recalculate project completion
        await self.project_service.recalculate_completion_from_progress(str(project_oid))

        return progress.model_dump(by_alias=True)

    async def list_progress_for_project(self, project_id: str) -> List[Dict[str, Any]]:
        try:
            project_oid = ObjectId(project_id)
        except Exception:
            raise ValueError("Invalid project id")

        cursor = self.collection.find({"project_id": project_oid}).sort("created_at", -1)
        return [doc async for doc in cursor]

