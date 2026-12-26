from __future__ import annotations

from pydantic import BaseModel, Field


class AdminLoginRequest(BaseModel):
    username: str = Field(max_length=256)
    password: str = Field(max_length=256)


class AdminLoginResponse(BaseModel):
    # Browsers use the HttpOnly cookie + csrfToken; `token` is only returned outside production.
    token: str | None = None
    csrfToken: str
    expiresAt: str


class AdminSessionUser(BaseModel):
    userId: str
    username: str
    displayName: str
    position: str
    active: bool
    isSuperAdmin: bool
    permissions: list[str]


class AdminSessionResponse(BaseModel):
    authenticated: bool
    csrfToken: str | None = None
    expiresAt: str | None = None
    user: AdminSessionUser | None = None


class AdminManagedUser(BaseModel):
    userId: str
    username: str = Field(min_length=3, max_length=64)
    displayName: str = Field(min_length=1, max_length=120)
    position: str = Field(min_length=1, max_length=120)
    active: bool
    isSuperAdmin: bool
    permissions: list[str]
    createdAt: str
    updatedAt: str
    lastLoginAt: str | None = None


class AdminCreateUserRequest(BaseModel):
    username: str = Field(min_length=3, max_length=64)
    displayName: str = Field(min_length=1, max_length=120)
    position: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=8, max_length=256)
    active: bool = True
    permissions: list[str] = Field(default_factory=list)


class AdminUpdateUserRequest(BaseModel):
    displayName: str | None = Field(default=None, min_length=1, max_length=120)
    position: str | None = Field(default=None, min_length=1, max_length=120)
    password: str | None = Field(default=None, min_length=8, max_length=256)
    active: bool | None = None


class AdminUpdateUserPermissionsRequest(BaseModel):
    permissions: list[str] = Field(default_factory=list)


class AdminPermissionDefinition(BaseModel):
    key: str
    label: str
    group: str


class AdminPermissionCatalogResponse(BaseModel):
    pages: list[AdminPermissionDefinition]


class AdminStats(BaseModel):
    totalBookings: int
    confirmedBookings: int
    pendingBookings: int
    bookingsToday: int
    totalRevenue: int
