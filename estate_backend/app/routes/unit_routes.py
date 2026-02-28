from typing import List

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..dependencies import get_current_active_user, get_db, standard_response
from ..models.unit_model import UnitStatus
from ..schemas.unit_schema import (
    UnitAssignInvestor,
    UnitCreate,
    UnitPublic,
    UnitStatusUpdate,
)
from ..utils.role_checker import UserRole, require_roles


router = APIRouter()


def _to_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid id format")


@router.post(
    "/",
    response_model=dict,
    dependencies=[Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.BUILDER_ADMIN, UserRole.PROJECT_MANAGER))],
)
async def create_unit(
    payload: UnitCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    project_oid = _to_object_id(payload.project_id)
    project = await db["projects"].find_one({"_id": project_oid})
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    doc = {
        "project_id": project_oid,
        "name": payload.name,
        "description": payload.description,
        "price": payload.price,
        "status": UnitStatus.AVAILABLE,
        "investor_id": None,
    }
    res = await db["units"].insert_one(doc)
    doc["_id"] = res.inserted_id
    unit = UnitPublic(
        id=str(doc["_id"]),
        project_id=str(doc["project_id"]),
        name=doc["name"],
        description=doc.get("description"),
        price=doc["price"],
        status=doc["status"],
        investor_id=None,
    )
    return standard_response(True, "Unit created successfully", unit.model_dump())


@router.get("/by-project/{project_id}", response_model=dict)
async def list_units_by_project(
    project_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    project_oid = _to_object_id(project_id)
    cursor = db["units"].find({"project_id": project_oid})
    units: List[UnitPublic] = []
    async for doc in cursor:
        units.append(
            UnitPublic(
                id=str(doc["_id"]),
                project_id=str(doc["project_id"]),
                name=doc["name"],
                description=doc.get("description"),
                price=doc["price"],
                status=doc["status"],
                investor_id=str(doc["investor_id"]) if doc.get("investor_id") else None,
            )
        )
    return standard_response(True, "Units fetched successfully", [u.model_dump() for u in units])


@router.post(
    "/{unit_id}/assign-investor",
    response_model=dict,
    dependencies=[Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.BUILDER_ADMIN, UserRole.PROJECT_MANAGER))],
)
async def assign_investor_to_unit(
    unit_id: str,
    payload: UnitAssignInvestor,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    unit_oid = _to_object_id(unit_id)
    investor_oid = _to_object_id(payload.investor_id)

    investor = await db["users"].find_one({"_id": investor_oid})
    if not investor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investor not found")

    res = await db["units"].find_one_and_update(
        {"_id": unit_oid},
        {"$set": {"investor_id": investor_oid, "status": UnitStatus.BOOKED}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unit not found")

    unit = UnitPublic(
        id=str(res["_id"]),
        project_id=str(res["project_id"]),
        name=res["name"],
        description=res.get("description"),
        price=res["price"],
        status=res["status"],
        investor_id=str(res["investor_id"]) if res.get("investor_id") else None,
    )
    return standard_response(True, "Investor assigned to unit", unit.model_dump())


@router.patch(
    "/{unit_id}/status",
    response_model=dict,
    dependencies=[Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.BUILDER_ADMIN, UserRole.PROJECT_MANAGER))],
)
async def update_unit_status(
    unit_id: str,
    payload: UnitStatusUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    unit_oid = _to_object_id(unit_id)
    res = await db["units"].find_one_and_update(
        {"_id": unit_oid},
        {"$set": {"status": payload.status}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unit not found")

    unit = UnitPublic(
        id=str(res["_id"]),
        project_id=str(res["project_id"]),
        name=res["name"],
        description=res.get("description"),
        price=res["price"],
        status=res["status"],
        investor_id=str(res["investor_id"]) if res.get("investor_id") else None,
    )
    return standard_response(True, "Unit status updated", unit.model_dump())


@router.get("/ping")
async def ping():
    return standard_response(True, "Unit routes alive", None)

