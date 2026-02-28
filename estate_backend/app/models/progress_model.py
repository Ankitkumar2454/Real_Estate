from datetime import datetime

from pydantic import Field

from .common import MongoModel, PyObjectId


class ProgressInDB(MongoModel):
    project_id: PyObjectId = Field(...)
    title: str = Field(...)
    description: str | None = None
    completion_percentage: float = Field(..., ge=0, le=100)
    milestone: str | None = None
    geo_lat: float | None = None
    geo_lng: float | None = None
    media_url: str | None = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

