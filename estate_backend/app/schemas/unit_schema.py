from typing import Optional

from pydantic import BaseModel, Field

from ..models.unit_model import UnitStatus


class UnitBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float


class UnitCreate(UnitBase):
    project_id: str = Field(description="Related project id")


class UnitAssignInvestor(BaseModel):
    investor_id: str


class UnitStatusUpdate(BaseModel):
    status: UnitStatus


class UnitPublic(UnitBase):
    id: str
    project_id: str
    status: UnitStatus
    investor_id: Optional[str] = None

