"""Admin token issuance and verification (single hardcoded admin).

Browsers authenticate with an HttpOnly cookie plus a per-session CSRF token that must be
echoed in the X-CSRF-Token header on every state-changing request. Scripts may still send
`Authorization: Bearer <jwt>` (not CSRF-prone, since a cross-site page cannot set that header).
"""

from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import HTTPException, Request, Response

from app import config
from app.services.admin_user_service import AdminPrincipal

ALGORITHM = "HS256"
SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
CSRF_HEADER = "x-csrf-token"

ADMIN_PERMISSION_CATALOG: list[dict[str, str]] = [
    {"key": "bookings", "label": "Bookings", "group": "Operations"},
    {"key": "themes", "label": "Custom theme", "group": "Website CMS"},
    {"key": "marketing", "label": "Marketing", "group": "Website CMS"},
    {"key": "marketing-video", "label": "Marketing video", "group": "Website CMS"},
    {"key": "inquiries", "label": "Inquiries CRM", "group": "CRM"},
    {"key": "enquiries", "label": "Enquiries", "group": "CRM"},
    {"key": "packages", "label": "Packages", "group": "Inventory"},
    {"key": "customers", "label": "Customers", "group": "Accounts"},
    {"key": "flight-search", "label": "Flight search", "group": "Analytics"},
]

WEBSITE_PERMISSION_MAP = {
    "general": "websites/general",
    "setting": "websites/website",
    "seo": "websites/seo",
    "seo-more": "websites/seo-more",
    "service-pages": "websites/b2c-service",
    "about": "websites/about",
    "about-page": "websites/about",
    "banners": "websites/banners",
    "deals": "websites/deals",
    "visa": "websites/visa",
    "testimonials": "websites/testimonials",
    "blogs": "websites/blog",
    "video-blogs": "websites/video-blog",
    "marquees": "websites/marquee",
    "destinations": "websites/destinations",
    "why": "websites/why-with-us",
    "faqs": "websites/faqs",
    "flight-routes": "websites/flight-routes",
    "airlines": "websites/airlines",
    "bus-routes": "websites/bus-routes",
    "social": "websites/social",
    "homepage": "websites/website",
    "packages-page": "websites/deals",
    "offers-page": "websites/deals",
    "visa-page": "websites/visa",
}
WEBSITE_PERMISSION_LABELS = {
    "general": "General setting",
    "website": "Website setting",
    "seo": "SEO setting",
    "seo-more": "More SEO setting",
    "b2c-service": "B2C service page",
    "about": "Home about us",
    "banners": "Promotional banner",
    "deals": "Deals & offers",
    "visa": "Visa setting",
    "testimonials": "Testimonials",
    "blog": "Blog",
    "video-blog": "Video blog",
    "marquee": "Marquee",
    "destinations": "Popular destination",
    "why-with-us": "Why with us",
    "faqs": "FAQs",
    "flight-routes": "Top flight routes",
    "airlines": "Top airline",
    "bus-routes": "Top bus routes",
    "social": "Social media links",
}
for slug, label in WEBSITE_PERMISSION_LABELS.items():
    ADMIN_PERMISSION_CATALOG.append(
        {"key": f"websites/{slug}", "label": f"Manage websites · {label}", "group": "Website CMS"}
    )


def create_admin_token(principal: AdminPrincipal) -> tuple[str, datetime, str]:
    """Returns (jwt, expires_at, csrf_token)."""
    expires_at = datetime.now(timezone.utc) + timedelta(hours=config.ADMIN_TOKEN_TTL_HOURS)
    csrf = secrets.token_urlsafe(32)
    payload = {
        "sub": principal.user_id,
        "kind": "admin",
        "csrf": csrf,
        "exp": expires_at,
        "username": principal.username,
        "displayName": principal.display_name,
        "position": principal.position,
        "active": principal.active,
        "isSuperAdmin": principal.is_super_admin,
        "permissions": principal.permissions,
    }
    token = jwt.encode(payload, config.ADMIN_JWT_SECRET, algorithm=ALGORITHM)
    return token, expires_at, csrf


def _decode_token(token: str) -> dict:
    return jwt.decode(token, config.ADMIN_JWT_SECRET, algorithms=[ALGORITHM])


def set_admin_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        config.ADMIN_SESSION_COOKIE,
        token,
        max_age=config.ADMIN_TOKEN_TTL_HOURS * 3600,
        httponly=True,
        secure=config.COOKIE_SECURE,
        samesite=config.COOKIE_SAMESITE,  # type: ignore[arg-type]
        path="/api/admin",
    )


def clear_admin_cookie(response: Response) -> None:
    response.delete_cookie(config.ADMIN_SESSION_COOKIE, path="/api/admin")


def _verify(token: str) -> dict:
    try:
        claims = _decode_token(token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Admin session expired. Please log in again.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid admin authorization token.")
    if claims.get("kind") != "admin":
        raise HTTPException(status_code=401, detail="Invalid admin authorization token.")
    return claims


def is_super_admin_claims(claims: dict) -> bool:
    """Supports both new claims and older tokens minted before RBAC fields were added."""
    if bool(claims.get("isSuperAdmin")):
        return True
    return str(claims.get("sub") or "") == "admin"


def _permission_for_path(path: str, method: str) -> str | None:
    if path in {"/api/admin/login", "/api/admin/session", "/api/admin/logout", "/api/admin/permissions", "/api/admin/users"}:
        return None
    if path.startswith("/api/admin/users/"):
        return None
    if path.startswith("/api/admin/inquiries"):
        return "inquiries"
    if path.startswith("/api/admin/bookings") or path.startswith("/api/admin/stats"):
        return "bookings"
    if path.startswith("/api/admin/themes"):
        return "themes"
    if path.startswith("/api/admin/marketing-videos"):
        return "marketing-video"
    if path.startswith("/api/admin/marketing"):
        return "marketing"
    if path.startswith("/api/admin/profile"):
        return None
    if path.startswith("/api/admin/customers"):
        return "customers"
    if path.startswith("/api/admin/flight-searches"):
        return "flight-search"
    if path.startswith("/api/admin/enquiries"):
        return "enquiries"
    if path.startswith("/api/admin/packages") or path.startswith("/api/admin/package-themes"):
        return "packages"
    if path == "/api/admin/website":
        return "websites/general"
    if path.startswith("/api/admin/website/"):
        section = path.removeprefix("/api/admin/website/").split("/", 1)[0]
        return WEBSITE_PERMISSION_MAP.get(section)
    if method in SAFE_METHODS:
        return None
    return "__unknown__"


def admin_claims(request: Request) -> dict:
    """Authenticate the request and enforce CSRF for cookie-authenticated writes."""
    header = request.headers.get("authorization")
    if header and header.lower().startswith("bearer "):
        return _verify(header.split(" ", 1)[1].strip())

    cookie = request.cookies.get(config.ADMIN_SESSION_COOKIE)
    if not cookie:
        raise HTTPException(status_code=401, detail="Missing admin authorization token.")
    claims = _verify(cookie)
    if request.method not in SAFE_METHODS:
        sent = request.headers.get(CSRF_HEADER, "")
        expected = str(claims.get("csrf") or "")
        if not expected or not secrets.compare_digest(sent.encode(), expected.encode()):
            raise HTTPException(status_code=403, detail="Missing or invalid CSRF token.")
    return claims


def require_admin(request: Request) -> None:
    claims = admin_claims(request)
    if is_super_admin_claims(claims):
        return
    if not claims.get("active", True):
        raise HTTPException(status_code=403, detail="Admin user is inactive.")
    permission = _permission_for_path(request.url.path, request.method)
    if permission is None:
        return
    allowed = set(str(item) for item in (claims.get("permissions") or []))
    if permission not in allowed:
        raise HTTPException(status_code=403, detail="You do not have access to this admin page.")


def require_super_admin(request: Request) -> None:
    claims = admin_claims(request)
    if not is_super_admin_claims(claims):
        raise HTTPException(status_code=403, detail="Only primary admin can manage admin users.")
