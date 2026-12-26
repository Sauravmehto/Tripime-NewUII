"""Public, read-only slices of the admin-managed website content."""

from fastapi import APIRouter, Query

from app.models.website_cms import (
    WebsiteAboutPage,
    WebsiteOffersPage,
    WebsitePackagesPage,
    WebsitePromoItem,
    WebsiteVisaPage,
    promo_is_expired,
)
from app.services.website_cms_service import get_website_cms_service

router = APIRouter()


@router.get("/banners", response_model=list[WebsitePromoItem])
def list_banners(category: str | None = Query(None, max_length=40)) -> list[WebsitePromoItem]:
    """Active promotional banners (Admin → Websites → Promotional banner), optionally by category."""
    items = get_website_cms_service().get_cms().banners.items
    return [b for b in items if b.active and (category is None or b.category == category)]


@router.get("/deals", response_model=list[WebsitePromoItem])
def list_deals(category: str | None = Query(None, max_length=40)) -> list[WebsitePromoItem]:
    """Live deals/offers managed in Admin → Websites → Deals & Offers.

    Inactive and expired (past validUntil) offers are never returned; order follows sortOrder."""
    items = get_website_cms_service().get_cms().deals.items
    live = [
        d
        for d in items
        if d.active
        and not promo_is_expired(d.validUntil)
        and (category is None or d.category == category)
    ]
    return sorted(live, key=lambda d: d.sortOrder)


@router.get("/packages-page", response_model=WebsitePackagesPage)
def get_packages_page_content() -> WebsitePackagesPage:
    """Public packages page content managed in Admin → Websites → General setting → Packages page."""
    return get_website_cms_service().get_cms().packagesPage


@router.get("/offers-page", response_model=WebsiteOffersPage)
def get_offers_page_content() -> WebsiteOffersPage:
    """Public offers page content managed in Admin → Websites → General setting → Offers page."""
    return get_website_cms_service().get_cms().offersPage


@router.get("/visa-page", response_model=WebsiteVisaPage)
def get_visa_page_content() -> WebsiteVisaPage:
    """Public visa page content managed in Admin → Websites → General setting → Visa page."""
    return get_website_cms_service().get_cms().visaPage


@router.get("/about-page", response_model=WebsiteAboutPage)
def get_about_page_content() -> WebsiteAboutPage:
    """Public about page content managed in Admin → Websites → About."""
    return get_website_cms_service().get_cms().aboutPage
