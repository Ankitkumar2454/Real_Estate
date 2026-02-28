from typing import List

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..dependencies import get_current_active_user, get_db, standard_response
from ..schemas.investment_schema import (
    InvestmentCreate,
    InvestmentDashboard,
    InvestmentPublic,
    PaymentScheduleItemIn,
)
from ..utils.role_checker import UserRole, require_roles


router = APIRouter()


def _oid(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id format")


@router.post(
    "/book-unit",
    response_model=dict,
    dependencies=[Depends(require_roles(UserRole.INVESTOR))],
)
async def book_unit(
    payload: InvestmentCreate,
    current_user=Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    project_oid = _oid(payload.project_id)
    unit_oid = _oid(payload.unit_id)
    investor_oid = current_user["_id"]

    project = await db["projects"].find_one({"_id": project_oid})
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    unit = await db["units"].find_one({"_id": unit_oid, "project_id": project_oid})
    if not unit:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unit not found")
    if unit.get("status") not in ("AVAILABLE", "BOOKED"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unit is not available")

    schedule_docs = [item.model_dump() for item in payload.payment_schedule]

    inv_doc = {
        "investor_id": investor_oid,
        "project_id": project_oid,
        "unit_id": unit_oid,
        "total_amount": payload.total_amount,
        "payment_schedule": schedule_docs,
        "created_at": payload.payment_schedule[0].due_date if payload.payment_schedule else None,
    }
    res = await db["investments"].insert_one(inv_doc)
    inv_doc["_id"] = res.inserted_id

    # mark unit as BOOKED
    await db["units"].update_one(
        {"_id": unit_oid},
        {"$set": {"status": "BOOKED", "investor_id": investor_oid}},
    )

    inv_public = InvestmentPublic(
        id=str(inv_doc["_id"]),
        project_id=str(inv_doc["project_id"]),
        unit_id=str(inv_doc["unit_id"]),
        total_amount=inv_doc["total_amount"],
        payment_schedule=[PaymentScheduleItemIn(**item) for item in inv_doc["payment_schedule"]],
        created_at=inv_doc["created_at"],
    )
    return standard_response(True, "Unit booked successfully", inv_public.model_dump())


@router.get(
    "/dashboard",
    response_model=dict,
    dependencies=[Depends(require_roles(UserRole.INVESTOR))],
)
async def investor_dashboard(
    current_user=Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    investor_oid = current_user["_id"]

    investment = await db["investments"].find_one({"investor_id": investor_oid})
    if not investment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No investment found")

    project = await db["projects"].find_one({"_id": investment["project_id"]})
    unit = await db["units"].find_one({"_id": investment["unit_id"]})

    cursor = db["progress"].find({"project_id": investment["project_id"]}).sort("created_at", -1).limit(5)
    latest_progress: List[dict] = []
    async for doc in cursor:
        latest_progress.append(
            {
                "id": str(doc["_id"]),
                "title": doc["title"],
                "description": doc.get("description"),
                "completion_percentage": doc["completion_percentage"],
                "milestone": doc.get("milestone"),
                "media_url": doc.get("media_url"),
                "geo_lat": doc.get("geo_lat"),
                "geo_lng": doc.get("geo_lng"),
                "created_at": doc["created_at"],
            }
        )

    dashboard = InvestmentDashboard(
        project={
            "id": str(project["_id"]),
            "name": project["name"],
            "description": project.get("description"),
            "location": project.get("location"),
            "completion_percentage": project.get("completion_percentage", 0.0),
        }
        if project
        else {},
        unit={
            "id": str(unit["_id"]),
            "name": unit["name"],
            "description": unit.get("description"),
            "price": unit["price"],
            "status": unit["status"],
        }
        if unit
        else {},
        investment={
            "id": str(investment["_id"]),
            "total_amount": investment["total_amount"],
            "payment_schedule": investment.get("payment_schedule", []),
            "created_at": investment.get("created_at"),
        },
        latest_progress=latest_progress,
    )
    return standard_response(True, "Investor dashboard", dashboard.model_dump())


@router.get("/ping")
async def ping():
    return standard_response(True, "Investment routes alive", None)

