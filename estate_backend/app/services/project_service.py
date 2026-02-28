from datetime import datetime
from typing import Any, Dict, List, Optional

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..models.project_model import ProjectInDB
from ..schemas.project_schema import ProjectCreate, ProjectUpdate


class ProjectService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db["projects"]

    async def list_projects(self) -> List[Dict[str, Any]]:
        cursor = self.collection.find()
        return [doc async for doc in cursor]

    async def get_project(self, project_id: str) -> Optional[Dict[str, Any]]:
        try:
            oid = ObjectId(project_id)
        except Exception:
            return None
        return await self.collection.find_one({"_id": oid})

    async def create_project(self, payload: ProjectCreate, builder_id: str) -> Dict[str, Any]:
        project = ProjectInDB(
            name=payload.name,
            description=payload.description,
            location=payload.location,
            builder_id=ObjectId(builder_id),
            completion_percentage=0.0,
        )
        doc = project.model_dump(by_alias=True, exclude_none=True)
        res = await self.collection.insert_one(doc)
        project.id = res.inserted_id  # type: ignore[assignment]
        return project.model_dump(by_alias=True)

    async def update_project(self, project_id: str, payload: ProjectUpdate) -> Optional[Dict[str, Any]]:
        try:
            oid = ObjectId(project_id)
        except Exception:
            return None

        update_data = {k: v for k, v in payload.model_dump(exclude_none=True).items()}
        if not update_data:
            doc = await self.collection.find_one({"_id": oid})
            return doc

        update_data["updated_at"] = datetime.utcnow()
        res = await self.collection.find_one_and_update(
            {"_id": oid},
            {"$set": update_data},
            return_document=True,
        )
        return res

    async def delete_project(self, project_id: str) -> bool:
        try:
            oid = ObjectId(project_id)
        except Exception:
            return False
        res = await self.collection.delete_one({"_id": oid})
        return res.deleted_count == 1

    async def recalculate_completion_from_progress(self, project_id: str) -> None:
        try:
            oid = ObjectId(project_id)
        except Exception:
            return

        cursor = self.db["progress"].find({"project_id": oid})
        values: List[float] = [doc["completion_percentage"] async for doc in cursor]
        if not values:
            return
        avg_completion = sum(values) / len(values)
        await self.collection.update_one(
            {"_id": oid},
            {"$set": {"completion_percentage": avg_completion, "updated_at": datetime.utcnow()}},
        )

