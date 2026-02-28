from datetime import datetime
from typing import List

from pydantic import Field

from .common import MongoModel, PyObjectId


class ProjectInDB(MongoModel):
    name: str = Field(...)
    description: str | None = None
    location: str | None = None
    builder_id: PyObjectId | None = None
    completion_percentage: float = 0.0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime | None = None
    managers: List[PyObjectId] = Field(default_factory=list)

