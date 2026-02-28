from typing import Any, Dict, Optional

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..models.user_model import UserInDB
from ..schemas.user_schema import UserCreate
from ..utils.role_checker import UserRole
from ..utils.security import get_password_hash, verify_password, create_access_token


class AuthService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db["users"]

    async def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        return await self.collection.find_one({"email": email})

    async def create_user(self, payload: UserCreate) -> Dict[str, Any]:
        existing = await self.get_user_by_email(payload.email)
        if existing:
            raise ValueError("User with this email already exists")

        user = UserInDB(
            email=payload.email,
            full_name=payload.full_name,
            hashed_password=get_password_hash(payload.password),
            roles=[UserRole.INVESTOR],
            is_active=True,
        )
        doc = user.model_dump(by_alias=True, exclude_none=True)
        res = await self.collection.insert_one(doc)
        user.id = res.inserted_id  # type: ignore[assignment]
        return user.model_dump(by_alias=True)

    async def authenticate_user(self, email: str, password: str) -> Optional[Dict[str, Any]]:
        user = await self.get_user_by_email(email)
        if not user:
            return None
        if not verify_password(password, user.get("hashed_password", "")):
            return None
        return user

    async def create_access_token_for_user(self, user: Dict[str, Any]) -> str:
        subject = str(user["_id"])
        roles = [str(r) for r in user.get("roles", [])]
        return create_access_token(subject=subject, additional_claims={"roles": roles})

