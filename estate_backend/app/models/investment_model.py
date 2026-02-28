from datetime import datetime
from typing import List

from pydantic import BaseModel, Field

from .common import MongoModel, PyObjectId


class PaymentScheduleItem(BaseModel):
    due_date: datetime
    amount: float
    paid: bool = False


class InvestmentInDB(MongoModel):
    investor_id: PyObjectId = Field(...)
    project_id: PyObjectId = Field(...)
    unit_id: PyObjectId = Field(...)
    total_amount: float = Field(...)
    payment_schedule: List[PaymentScheduleItem] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)

