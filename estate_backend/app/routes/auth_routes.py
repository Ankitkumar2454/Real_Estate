from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..dependencies import get_db, standard_response
from ..schemas.user_schema import TokenResponse, UserCreate, UserLogin, UserPublic
from ..services.auth_service import AuthService


router = APIRouter()


def get_auth_service(db: AsyncIOMotorDatabase = Depends(get_db)) -> AuthService:
    return AuthService(db)


@router.post("/register", response_model=dict)
async def register_user(
    payload: UserCreate,
    auth_service: AuthService = Depends(get_auth_service),
):
    try:
        user_doc = await auth_service.create_user(payload)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    public_user = UserPublic(
        id=str(user_doc["_id"]),
        email=user_doc["email"],
        full_name=user_doc.get("full_name"),
        roles=user_doc.get("roles", []),
    )
    return standard_response(True, "User registered successfully", public_user.model_dump())


@router.post("/login", response_model=dict)
async def login_user(
    payload: UserLogin,
    auth_service: AuthService = Depends(get_auth_service),
):
    user = await auth_service.authenticate_user(payload.email, payload.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = await auth_service.create_access_token_for_user(user)
    public_user = UserPublic(
        id=str(user["_id"]),
        email=user["email"],
        full_name=user.get("full_name"),
        roles=user.get("roles", []),
    )
    token_resp = TokenResponse(access_token=token, user=public_user)
    return standard_response(True, "Login successful", token_resp.model_dump())


@router.get("/ping")
async def ping():
    return standard_response(True, "Auth routes alive", None)
