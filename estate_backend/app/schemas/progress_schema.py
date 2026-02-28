from typing import Optional

from pydantic import BaseModel, Field


class ProgressBase(BaseModel):
    project_id: str = Field(description="Related project id")
    title: str
    description: Optional[str] = None
    completion_percentage: float = Field(ge=0, le=100)
    milestone: Optional[str] = None
    geo_lat: Optional[float] = None
    geo_lng: Optional[float] = None


class ProgressPublic(ProgressBase):
    id: str
    media_url: Optional[str] = None

