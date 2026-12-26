from __future__ import annotations

import hashlib
import json
import os
import secrets
import tempfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from uuid import uuid4

from fastapi import HTTPException

from app import config
from app.models.admin import (
    AdminCreateUserRequest,
    AdminManagedUser,
    AdminUpdateUserPermissionsRequest,
    AdminUpdateUserRequest,
)
from app.paths import DATA_DIR

USERS_PATH = DATA_DIR / "admin_users.json"
PBKDF2_ITERATIONS = 160_000
DEFAULT_EMPLOYEE_USERNAME = "employee1"
DEFAULT_EMPLOYEE_PASSWORD = "Employee@123"
_service: AdminUserService | None = None


@dataclass(frozen=True)
class AdminPrincipal:
    user_id: str
    username: str
    display_name: str
    position: str
    active: bool
    is_super_admin: bool
    permissions: list[str]


class AdminUserService:
    def __init__(self, path: Path = USERS_PATH) -> None:
        self._path = path
        self._lock = Lock()
        self._users = self._load()
        self._ensure_default_employee_user()

    def _load(self) -> list[dict]:
        if not self._path.exists():
            self._path.parent.mkdir(parents=True, exist_ok=True)
            self._save_raw([])
            return []
        raw = json.loads(self._path.read_text(encoding="utf-8-sig"))
        if not isinstance(raw, dict) or not isinstance(raw.get("users"), list):
            raise RuntimeError(f"Invalid admin user store: {self._path}")
        return [item for item in raw["users"] if isinstance(item, dict)]

    def _save_raw(self, rows: list[dict]) -> None:
        payload = json.dumps({"users": rows}, indent=2, ensure_ascii=False)
        self._path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp_name = tempfile.mkstemp(prefix=".admin_users_", suffix=".tmp", dir=str(self._path.parent))
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as handle:
                handle.write(payload)
                handle.flush()
                os.fsync(handle.fileno())
            os.replace(tmp_name, self._path)
        except Exception:
            try:
                os.unlink(tmp_name)
            except OSError:
                pass
            raise

    def _save(self) -> None:
        self._save_raw(self._users)

    def _hash_password(self, password: str, salt: str) -> str:
        return hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            PBKDF2_ITERATIONS,
        ).hex()

    def _new_password_fields(self, password: str) -> tuple[str, str]:
        salt = secrets.token_urlsafe(16)
        return self._hash_password(password, salt), salt

    def _row_to_model(self, row: dict) -> AdminManagedUser:
        return AdminManagedUser(
            userId=str(row.get("userId", "")),
            username=str(row.get("username", "")),
            displayName=str(row.get("displayName", "")),
            position=str(row.get("position", "Employee")),
            active=bool(row.get("active", True)),
            isSuperAdmin=bool(row.get("isSuperAdmin", False)),
            permissions=[str(p) for p in (row.get("permissions") or [])],
            createdAt=str(row.get("createdAt", "")),
            updatedAt=str(row.get("updatedAt", "")),
            lastLoginAt=row.get("lastLoginAt"),
        )

    def _find_by_username(self, username: str) -> dict | None:
        needle = username.strip().lower()
        for row in self._users:
            if str(row.get("username", "")).strip().lower() == needle:
                return row
        return None

    def _find_by_user_id(self, user_id: str) -> dict | None:
        for row in self._users:
            if str(row.get("userId")) == user_id:
                return row
        return None

    def _principal_from_row(self, row: dict) -> AdminPrincipal:
        return AdminPrincipal(
            user_id=str(row["userId"]),
            username=str(row["username"]),
            display_name=str(row.get("displayName") or row["username"]),
            position=str(row.get("position") or "Employee"),
            active=bool(row.get("active", True)),
            is_super_admin=bool(row.get("isSuperAdmin", False)),
            permissions=[str(p) for p in (row.get("permissions") or [])],
        )

    def super_admin_principal(self) -> AdminPrincipal:
        return AdminPrincipal(
            user_id="admin",
            username=config.ADMIN_USERNAME,
            display_name="Primary Admin",
            position="Admin",
            active=True,
            is_super_admin=True,
            permissions=[],
        )

    def _ensure_default_employee_user(self) -> None:
        with self._lock:
            existing = self._find_by_username(DEFAULT_EMPLOYEE_USERNAME)
            if existing is not None:
                return
            now = datetime.now(timezone.utc).isoformat()
            password_hash, password_salt = self._new_password_fields(DEFAULT_EMPLOYEE_PASSWORD)
            self._users.append(
                {
                    "userId": "user-employee1",
                    "username": DEFAULT_EMPLOYEE_USERNAME,
                    "displayName": "Employee 1",
                    "position": "Employee",
                    "passwordHash": password_hash,
                    "passwordSalt": password_salt,
                    "active": True,
                    "isSuperAdmin": False,
                    "permissions": [],
                    "createdAt": now,
                    "updatedAt": now,
                    "lastLoginAt": None,
                }
            )
            self._save()

    def authenticate(self, username: str, password: str) -> AdminPrincipal | None:
        if (
            secrets.compare_digest(username.encode(), config.ADMIN_USERNAME.encode())
            and secrets.compare_digest(password.encode(), config.ADMIN_PASSWORD.encode())
        ):
            return self.super_admin_principal()

        row = self._find_by_username(username)
        if row is None:
            return None
        if not bool(row.get("active", True)):
            return None
        salt = str(row.get("passwordSalt") or "")
        expected = str(row.get("passwordHash") or "")
        if not salt or not expected:
            return None
        valid = secrets.compare_digest(self._hash_password(password, salt), expected)
        if not valid:
            return None
        principal = self._principal_from_row(row)
        self.touch_last_login(principal.user_id)
        return principal

    def list_users(self) -> list[AdminManagedUser]:
        users = [self._row_to_model(row) for row in self._users]
        users.sort(key=lambda item: item.createdAt, reverse=True)
        super_admin = AdminManagedUser(
            userId="admin",
            username=config.ADMIN_USERNAME,
            displayName="Primary Admin",
            position="Admin",
            active=True,
            isSuperAdmin=True,
            permissions=[],
            createdAt="",
            updatedAt="",
            lastLoginAt=None,
        )
        return [super_admin, *users]

    def create_user(self, payload: AdminCreateUserRequest) -> AdminManagedUser:
        username = payload.username.strip().lower()
        if username == config.ADMIN_USERNAME.strip().lower():
            raise HTTPException(status_code=409, detail="This username is reserved for primary admin.")
        now = datetime.now(timezone.utc).isoformat()
        with self._lock:
            if self._find_by_username(username) is not None:
                raise HTTPException(status_code=409, detail="Username already exists.")
            password_hash, password_salt = self._new_password_fields(payload.password)
            row = {
                "userId": f"user-{uuid4().hex[:10]}",
                "username": username,
                "displayName": payload.displayName.strip(),
                "position": payload.position.strip(),
                "passwordHash": password_hash,
                "passwordSalt": password_salt,
                "active": payload.active,
                "isSuperAdmin": False,
                "permissions": sorted({p for p in payload.permissions}),
                "createdAt": now,
                "updatedAt": now,
                "lastLoginAt": None,
            }
            self._users.append(row)
            self._save()
            return self._row_to_model(row)

    def update_user(self, user_id: str, payload: AdminUpdateUserRequest) -> AdminManagedUser:
        with self._lock:
            row = self._find_by_user_id(user_id)
            if row is None:
                raise HTTPException(status_code=404, detail="User not found.")
            if payload.displayName is not None:
                row["displayName"] = payload.displayName.strip()
            if payload.position is not None:
                row["position"] = payload.position.strip()
            if payload.active is not None:
                row["active"] = payload.active
            if payload.password is not None and payload.password.strip():
                password_hash, password_salt = self._new_password_fields(payload.password)
                row["passwordHash"] = password_hash
                row["passwordSalt"] = password_salt
            row["updatedAt"] = datetime.now(timezone.utc).isoformat()
            self._save()
            return self._row_to_model(row)

    def update_user_permissions(
        self, user_id: str, payload: AdminUpdateUserPermissionsRequest
    ) -> AdminManagedUser:
        with self._lock:
            row = self._find_by_user_id(user_id)
            if row is None:
                raise HTTPException(status_code=404, detail="User not found.")
            row["permissions"] = sorted({p for p in payload.permissions})
            row["updatedAt"] = datetime.now(timezone.utc).isoformat()
            self._save()
            return self._row_to_model(row)

    def touch_last_login(self, user_id: str) -> None:
        with self._lock:
            row = self._find_by_user_id(user_id)
            if row is None:
                return
            row["lastLoginAt"] = datetime.now(timezone.utc).isoformat()
            row["updatedAt"] = datetime.now(timezone.utc).isoformat()
            self._save()


def get_admin_user_service() -> AdminUserService:
    global _service
    if _service is None:
        _service = AdminUserService()
    return _service
