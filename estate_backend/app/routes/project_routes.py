from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..dependencies import get_current_active_user, get_db, standard_response
from ..schemas.project_schema import ProjectCreate, ProjectPublic, ProjectUpdate
from ..services.project_service import ProjectService
from ..utils.role_checker import UserRole, require_roles


router = APIRouter()


def get_project_service(db: AsyncIOMotorDatabase = Depends(get_db)) -> ProjectService:
    return ProjectService(db)


@router.post("/", response_model=dict, dependencies=[Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.BUILDER_ADMIN))])
async def create_project(
    payload: ProjectCreate,
    current_user=Depends(get_current_active_user),
    project_service: ProjectService = Depends(get_project_service),
):
    project_doc = await project_service.create_project(payload, builder_id=str(current_user["_id"]))
    public = ProjectPublic(
        id=str(project_doc["_id"]),
        name=project_doc["name"],
        description=project_doc.get("description"),
        location=project_doc.get("location"),
        completion_percentage=project_doc.get("completion_percentage", 0.0),
        created_at=project_doc["created_at"],
        updated_at=project_doc.get("updated_at"),
    )
    return standard_response(True, "Project created successfully", public.model_dump())


@router.get("/", response_model=dict)
async def list_projects(
    project_service: ProjectService = Depends(get_project_service),
):
    docs = await project_service.list_projects()
    projects: List[ProjectPublic] = [
        ProjectPublic(
            id=str(doc["_id"]),
            name=doc["name"],
            description=doc.get("description"),
            location=doc.get("location"),
            completion_percentage=doc.get("completion_percentage", 0.0),
            created_at=doc["created_at"],
            updated_at=doc.get("updated_at"),
        )
        for doc in docs
    ]
    return standard_response(True, "Projects fetched successfully", [p.model_dump() for p in projects])


@router.get("/{project_id}", response_model=dict)
async def get_project(
    project_id: str,
    project_service: ProjectService = Depends(get_project_service),
):
    doc = await project_service.get_project(project_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    public = ProjectPublic(
        id=str(doc["_id"]),
        name=doc["name"],
        description=doc.get("description"),
        location=doc.get("location"),
        completion_percentage=doc.get("completion_percentage", 0.0),
        created_at=doc["created_at"],
        updated_at=doc.get("updated_at"),
    )
    return standard_response(True, "Project fetched successfully", public.model_dump())


@router.put("/{project_id}", response_model=dict, dependencies=[Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.BUILDER_ADMIN))])
async def update_project(
    project_id: str,
    payload: ProjectUpdate,
    project_service: ProjectService = Depends(get_project_service),
):
    doc = await project_service.update_project(project_id, payload)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    public = ProjectPublic(
        id=str(doc["_id"]),
        name=doc["name"],
        description=doc.get("description"),
        location=doc.get("location"),
        completion_percentage=doc.get("completion_percentage", 0.0),
        created_at=doc["created_at"],
        updated_at=doc.get("updated_at"),
    )
    return standard_response(True, "Project updated successfully", public.model_dump())


@router.delete("/{project_id}", response_model=dict, dependencies=[Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.BUILDER_ADMIN))])
async def delete_project(
    project_id: str,
    project_service: ProjectService = Depends(get_project_service),
):
    deleted = await project_service.delete_project(project_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return standard_response(True, "Project deleted successfully", None)

