from enum import Enum
from typing import Iterable, List

from fastapi import Depends, HTTPException, status

from ..dependencies import get_current_user


class UserRole(str, Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    BUILDER_ADMIN = "BUILDER_ADMIN"
    PROJECT_MANAGER = "PROJECT_MANAGER"
    SITE_ENGINEER = "SITE_ENGINEER"
    INVESTOR = "INVESTOR"
    AUDITOR = "AUDITOR"


def ensure_role_allowed(user_roles: Iterable[str], allowed_roles: Iterable[UserRole]) -> None:
    roles_set = {r for r in user_roles}
    allowed_set = {r.value for r in allowed_roles}
    if roles_set.isdisjoint(allowed_set):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action",
        )


def require_roles(*roles: UserRole):
    """
    Dependency factory enforcing that current user has at least one of the given roles.
    Intended to be used together with get_current_user.
    """

    async def dependency(current_user=Depends(get_current_user)):
        user_roles: List[str] = current_user.get("roles", [])
        ensure_role_allowed(user_roles, roles)
        return current_user

    return dependency

