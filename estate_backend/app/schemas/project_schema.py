from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    location: Optional[str] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None


class ProjectPublic(ProjectBase):
    id: str
    completion_percentage: float = 0.0
    created_at: datetime
    updated_at: Optional[datetime] = None

