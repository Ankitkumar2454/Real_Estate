from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field

from ..utils.role_checker import UserRole


class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    roles: List[UserRole] = Field(default_factory=list)


class UserCreate(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserPublic(UserBase):
    id: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic

