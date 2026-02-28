from enum import Enum

from pydantic import Field

from .common import MongoModel, PyObjectId


class UnitStatus(str, Enum):
    AVAILABLE = "AVAILABLE"
    BOOKED = "BOOKED"
    SOLD = "SOLD"


class UnitInDB(MongoModel):
    project_id: PyObjectId = Field(...)
    name: str = Field(...)
    description: str | None = None
    price: float = Field(...)
    status: UnitStatus = UnitStatus.AVAILABLE
    investor_id: PyObjectId | None = None

