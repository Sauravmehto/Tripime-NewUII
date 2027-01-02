import type {
  WebsiteAboutPage,
  WebsiteOffersPage,
  WebsitePackagesPage,
  WebsitePromoItem,
  WebsiteVisaPage,
} from "@/types";
import { apiClient } from "./client";

export type PromoBanner = WebsitePromoItem;

/** Active promotional banners managed in Admin → Websites → Promotional banner. */
export async function getPromoBanners(category?: string): Promise<PromoBanner[]> {
  const { data } = await apiClient.get<PromoBanner[]>("/api/website/banners", {
    params: category ? { category } : undefined,
  });
  return data;
}

/** Active deals/offers managed in Admin → Websites → Deals & Offers. */
export async function getPromoDeals(category?: string, includeExpired = false): Promise<PromoBanner[]> {
  const { data } = await apiClient.get<PromoBanner[]>("/api/website/deals", {
    params: { category: category || undefined, includeExpired: includeExpired || undefined },
  });
  return data;
}

/** Public packages-page content managed in Admin → Websites → General setting. */
export async function getPackagesPageContent(): Promise<WebsitePackagesPage> {
  const { data } = await apiClient.get<WebsitePackagesPage>("/api/website/packages-page");
  return data;
}

/** Public offers-page content managed in Admin → Websites → General setting. */
export async function getOffersPageContent(): Promise<WebsiteOffersPage> {
  const { data } = await apiClient.get<WebsiteOffersPage>("/api/website/offers-page");
  return data;
}

/** Public visa-page content managed in Admin → Websites → General setting. */
export async function getVisaPageContent(): Promise<WebsiteVisaPage> {
  const { data } = await apiClient.get<WebsiteVisaPage>("/api/website/visa-page");
  return data;
}

/** Public about-page content managed in Admin → Websites → About. */
export async function getAboutPageContent(): Promise<WebsiteAboutPage> {
  const { data } = await apiClient.get<WebsiteAboutPage>("/api/website/about-page");
  return data;
}
