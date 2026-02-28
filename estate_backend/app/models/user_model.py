from typing import List

from pydantic import EmailStr, Field

from .common import MongoModel
from ..utils.role_checker import UserRole


class UserInDB(MongoModel):
    email: EmailStr = Field(...)
    hashed_password: str = Field(...)
    full_name: str | None = None
    roles: List[UserRole] = Field(default_factory=list)
    is_active: bool = True

