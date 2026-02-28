from typing import AsyncGenerator

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from .config import get_settings


settings = get_settings()

_client: AsyncIOMotorClient | None = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(settings.MONGODB_URI)
    return _client


def get_db() -> AsyncIOMotorDatabase:
    client = get_client()
    return client[settings.MONGODB_DB_NAME]


async def get_db_dependency() -> AsyncGenerator[AsyncIOMotorDatabase, None]:
    db = get_db()
    try:
        yield db
    finally:
        # Motor client is intended to be long-lived; do not close here.
        pass


async def ensure_indexes() -> None:
    """
    Create commonly used indexes. This is idempotent.
    """
    db = get_db()
    await db["users"].create_index("email", unique=True)
    await db["projects"].create_index("builder_id")
    await db["units"].create_index([("project_id", 1)])
    await db["progress"].create_index([("project_id", 1), ("created_at", -1)])
    await db["investments"].create_index([("investor_id", 1)])


