from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class PaymentScheduleItemIn(BaseModel):
    due_date: datetime
    amount: float
    paid: bool = False


class InvestmentCreate(BaseModel):
    project_id: str
    unit_id: str
    total_amount: float
    payment_schedule: List[PaymentScheduleItemIn] = Field(default_factory=list)


class InvestmentPublic(BaseModel):
    id: str
    project_id: str
    unit_id: str
    total_amount: float
    payment_schedule: List[PaymentScheduleItemIn]
    created_at: datetime


class InvestmentDashboard(BaseModel):
    project: dict
    unit: dict
    investment: dict
    latest_progress: List[dict]

