import { apiClient } from "./client";
import { clearAdminSession, getAdminCsrf, setAdminCsrf } from "@/lib/admin-auth";
import type {
  AdminLoginResponse,
  AdminStats,
  Booking,
  Enquiry,
  EnquirySource,
  EnquiryStats,
  EnquiryStatus,
  InvoiceUpdateInput,
  PackageCatalog,
  PackageInput,
  PackageTheme,
  PackageThemeInput,
  TravelPackage,
  AgencyProfile,
  AgencyProfileInput,
  WebsiteAbout,
  WebsiteAboutPage,
  WebsiteAirlines,
  WebsiteBanners,
  WebsiteBlogs,
  WebsiteBusRoutes,
  WebsiteCms,
  WebsiteDeals,
  WebsiteDestinations,
  WebsiteFaqs,
  WebsiteFlightRoutes,
  WebsiteGeneral,
  WebsiteMarquees,
  WebsiteSeo,
  WebsiteSeoMore,
  WebsiteServicePages,
  WebsiteSetting,
  WebsiteSitemapCheckResult,
  WebsiteSocial,
  WebsiteTestimonials,
  WebsiteVideoBlogs,
  WebsiteVisa,
  WebsiteWhy,
  WebsiteHomepage,
  WebsitePackagesPage,
  WebsiteOffersPage,
  WebsiteVisaPage,
  CustomTheme,
  CustomerLogin,
  FlightSearchLog,
  MarketingBanner,
  MarketingVideo,
  AdminManagedUser,
  AdminPermissionDefinition,
} from "@/types";

/** The session cookie is sent by the browser; writes also need the CSRF token held in memory. */
function authHeaders(): Record<string, string> {
  const csrf = getAdminCsrf();
  return csrf ? { "X-CSRF-Token": csrf } : {};
}

export async function adminLogin(
  username: string,
  password: string,
): Promise<AdminLoginResponse> {
  const { data } = await apiClient.post<AdminLoginResponse>(
    "/api/admin/login",
    { username, password },
  );
  setAdminCsrf(data.csrfToken);
  return data;
}

export async function adminLogout(): Promise<void> {
  try {
    await apiClient.post("/api/admin/logout", undefined, { headers: authHeaders() });
  } finally {
    clearAdminSession();
  }
}

export async function listAdminBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get<Booking[]>("/api/admin/bookings", {
    headers: authHeaders(),
  });
  return data;
}

export async function getAdminStats(): Promise<AdminStats> {
  const { data } = await apiClient.get<AdminStats>("/api/admin/stats", {
    headers: authHeaders(),
  });
  return data;
}

async function adminPost(path: string, body: unknown): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(`/api/admin/bookings/${path}`, body, { headers: authHeaders() });
  return data;
}

export interface ManualPaymentInput {
  reference: string;
  method: "upi" | "bank_transfer" | "card_link" | "other";
  amount: number;
  note?: string;
}

/** Record a payment the admin has verified (bank statement / UPI app). */
export function confirmAdminPayment(bookingId: string, input: ManualPaymentInput): Promise<Booking> {
  return adminPost(`${bookingId}/payment/confirm`, input);
}

export function failAdminPayment(bookingId: string, note: string): Promise<Booking> {
  return adminPost(`${bookingId}/payment/fail`, { note });
}

export function reopenAdminPayment(bookingId: string, note: string): Promise<Booking> {
  return adminPost(`${bookingId}/payment/reopen`, { note });
}

/** Record the airline's confirmation PNR. */
export function confirmAdminBooking(bookingId: string, airlinePnr: string, note = ""): Promise<Booking> {
  return adminPost(`${bookingId}/confirm`, { airlinePnr, note });
}

/** Record the airline's ticket numbers; the e-ticket becomes available. */
export function issueAdminTicket(bookingId: string, ticketNumbers: string[], note = ""): Promise<Booking> {
  return adminPost(`${bookingId}/ticket`, { ticketNumbers, note });
}

export function failAdminBooking(bookingId: string, note: string): Promise<Booking> {
  return adminPost(`${bookingId}/fail`, { note });
}

export async function updateAdminInvoice(
  bookingId: string,
  payload: InvoiceUpdateInput,
): Promise<Booking> {
  const { data } = await apiClient.put<Booking>(
    `/api/admin/bookings/${bookingId}/invoice`,
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function sendAdminInvoice(bookingId: string): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(
    `/api/admin/bookings/${bookingId}/invoice/send`,
    {},
    { headers: authHeaders() },
  );
  return data;
}

export async function downloadAdminInvoice(bookingId: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/api/admin/bookings/${bookingId}/invoice`, {
    headers: authHeaders(),
    responseType: "blob",
  });
  return data;
}

export async function downloadAdminTicket(bookingId: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/api/admin/bookings/${bookingId}/ticket.pdf`, {
    headers: authHeaders(),
    responseType: "blob",
  });
  return data;
}

/** Cancels the booking and releases its seats (refunds for paid bookings are handled offline). */
export async function cancelAdminBooking(bookingId: string, reason: string): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(
    `/api/admin/bookings/${bookingId}/cancel`,
    { reason },
    { headers: authHeaders() },
  );
  return data;
}

/** Re-attempts notifications that failed or weren't configured; returns the updated log. */
export async function retryAdminNotifications(bookingId: string): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(
    `/api/admin/bookings/${bookingId}/notifications/retry`,
    {},
    { headers: authHeaders() },
  );
  return data;
}

export async function listAdminPackages(
  catalog?: PackageCatalog,
): Promise<TravelPackage[]> {
  const { data } = await apiClient.get<TravelPackage[]>("/api/admin/packages", {
    headers: authHeaders(),
    params: catalog ? { catalog } : undefined,
  });
  return data;
}

export async function createAdminPackage(
  payload: PackageInput,
): Promise<TravelPackage> {
  const { data } = await apiClient.post<TravelPackage>(
    "/api/admin/packages",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminPackage(
  packageId: string,
  payload: PackageInput,
): Promise<TravelPackage> {
  const { data } = await apiClient.put<TravelPackage>(
    `/api/admin/packages/${packageId}`,
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function deleteAdminPackage(packageId: string): Promise<void> {
  await apiClient.delete(`/api/admin/packages/${packageId}`, {
    headers: authHeaders(),
  });
}

export async function listAdminEnquiries(
  source?: EnquirySource,
): Promise<Enquiry[]> {
  const { data } = await apiClient.get<Enquiry[]>("/api/admin/enquiries", {
    headers: authHeaders(),
    params: source ? { source } : undefined,
  });
  return data;
}

export async function getAdminEnquiryStats(): Promise<EnquiryStats> {
  const { data } = await apiClient.get<EnquiryStats>("/api/admin/enquiries/stats", {
    headers: authHeaders(),
  });
  return data;
}

export async function listAdminPackageThemes(): Promise<PackageTheme[]> {
  const { data } = await apiClient.get<PackageTheme[]>("/api/admin/package-themes", {
    headers: authHeaders(),
  });
  return data;
}

export async function createAdminPackageTheme(
  payload: PackageThemeInput,
): Promise<PackageTheme> {
  const { data } = await apiClient.post<PackageTheme>(
    "/api/admin/package-themes",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminPackageTheme(
  themeId: string,
  payload: PackageThemeInput,
): Promise<PackageTheme> {
  const { data } = await apiClient.put<PackageTheme>(
    `/api/admin/package-themes/${themeId}`,
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function deleteAdminPackageTheme(themeId: string): Promise<void> {
  await apiClient.delete(`/api/admin/package-themes/${themeId}`, {
    headers: authHeaders(),
  });
}

export async function updateAdminEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus,
): Promise<Enquiry> {
  const { data } = await apiClient.post<Enquiry>(
    `/api/admin/enquiries/${enquiryId}/status`,
    { status },
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminProfile(): Promise<AgencyProfile> {
  const { data } = await apiClient.get<AgencyProfile>("/api/admin/profile", {
    headers: authHeaders(),
  });
  return data;
}

export async function updateAdminProfile(
  payload: AgencyProfileInput,
): Promise<AgencyProfile> {
  const { data } = await apiClient.put<AgencyProfile>(
    "/api/admin/profile",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminWebsite(): Promise<WebsiteCms> {
  const { data } = await apiClient.get<WebsiteCms>("/api/admin/website", {
    headers: authHeaders(),
  });
  return data;
}

export async function updateAdminWebsiteGeneral(
  payload: WebsiteGeneral,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/general",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteSetting(
  payload: WebsiteSetting,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/setting",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteSeo(payload: WebsiteSeo): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/seo",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteSeoMore(payload: WebsiteSeoMore): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/seo-more",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function checkAdminSitemap(url: string): Promise<WebsiteSitemapCheckResult> {
  const { data } = await apiClient.post<WebsiteSitemapCheckResult>(
    "/api/admin/website/seo-more/check-sitemap",
    { url },
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteServicePages(
  payload: WebsiteServicePages,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/service-pages",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteAbout(payload: WebsiteAbout): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/about",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteAboutPage(payload: WebsiteAboutPage): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/about-page",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteBanners(payload: WebsiteBanners): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/banners",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteDeals(payload: WebsiteDeals): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/deals",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteVisa(payload: WebsiteVisa): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/visa",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteTestimonials(
  payload: WebsiteTestimonials,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/testimonials",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteBlogs(payload: WebsiteBlogs): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/blogs",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteVideoBlogs(
  payload: WebsiteVideoBlogs,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/video-blogs",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteMarquees(payload: WebsiteMarquees): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/marquees",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteDestinations(
  payload: WebsiteDestinations,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/destinations",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteWhy(payload: WebsiteWhy): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/why",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteFaqs(payload: WebsiteFaqs): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/faqs",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteFlightRoutes(
  payload: WebsiteFlightRoutes,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/flight-routes",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteAirlines(payload: WebsiteAirlines): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/airlines",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteBusRoutes(payload: WebsiteBusRoutes): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/bus-routes",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteSocial(payload: WebsiteSocial): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/social",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteHomepage(
  payload: WebsiteHomepage,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/homepage",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsitePackagesPage(
  payload: WebsitePackagesPage,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/packages-page",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteOffersPage(
  payload: WebsiteOffersPage,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/offers-page",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminWebsiteVisaPage(
  payload: WebsiteVisaPage,
): Promise<WebsiteCms> {
  const { data } = await apiClient.put<WebsiteCms>(
    "/api/admin/website/visa-page",
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminThemes(): Promise<CustomTheme[]> {
  const { data } = await apiClient.get<CustomTheme[]>("/api/admin/themes", {
    headers: authHeaders(),
  });
  return data;
}

export async function updateAdminThemes(items: CustomTheme[]): Promise<CustomTheme[]> {
  const { data } = await apiClient.put<CustomTheme[]>(
    "/api/admin/themes",
    { items },
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminMarketing(): Promise<MarketingBanner[]> {
  const { data } = await apiClient.get<MarketingBanner[]>("/api/admin/marketing", {
    headers: authHeaders(),
  });
  return data;
}

export async function updateAdminMarketing(
  items: MarketingBanner[],
): Promise<MarketingBanner[]> {
  const { data } = await apiClient.put<MarketingBanner[]>(
    "/api/admin/marketing",
    { items },
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminMarketingVideos(): Promise<MarketingVideo[]> {
  const { data } = await apiClient.get<MarketingVideo[]>("/api/admin/marketing-videos", {
    headers: authHeaders(),
  });
  return data;
}

export async function updateAdminMarketingVideos(
  items: MarketingVideo[],
): Promise<MarketingVideo[]> {
  const { data } = await apiClient.put<MarketingVideo[]>(
    "/api/admin/marketing-videos",
    { items },
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminCustomers(): Promise<CustomerLogin[]> {
  const { data } = await apiClient.get<CustomerLogin[]>("/api/admin/customers", {
    headers: authHeaders(),
  });
  return data;
}

export interface TemporaryPasswordResult {
  customerId: string;
  email: string;
  /** Shown once; the server keeps only its hash. */
  temporaryPassword: string;
}

/** Gives a customer a one-time password; they must choose their own after signing in. */
export async function resetAdminCustomerPassword(customerId: string): Promise<TemporaryPasswordResult> {
  const { data } = await apiClient.post<TemporaryPasswordResult>(
    `/api/admin/customers/${encodeURIComponent(customerId)}/password`,
    undefined,
    { headers: authHeaders() },
  );
  return data;
}

export async function getAdminFlightSearches(): Promise<FlightSearchLog[]> {
  const { data } = await apiClient.get<FlightSearchLog[]>("/api/admin/flight-searches", {
    headers: authHeaders(),
  });
  return data;
}

export interface AdminCreateUserInput {
  username: string;
  displayName: string;
  position: string;
  password: string;
  active?: boolean;
  permissions?: string[];
}

export interface AdminUpdateUserInput {
  displayName?: string;
  position?: string;
  password?: string;
  active?: boolean;
}

export async function listAdminUsers(): Promise<AdminManagedUser[]> {
  const { data } = await apiClient.get<AdminManagedUser[]>("/api/admin/users", {
    headers: authHeaders(),
  });
  return data;
}

export async function createAdminUser(payload: AdminCreateUserInput): Promise<AdminManagedUser> {
  const { data } = await apiClient.post<AdminManagedUser>("/api/admin/users", payload, {
    headers: authHeaders(),
  });
  return data;
}

export async function updateAdminUser(userId: string, payload: AdminUpdateUserInput): Promise<AdminManagedUser> {
  const { data } = await apiClient.patch<AdminManagedUser>(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    payload,
    { headers: authHeaders() },
  );
  return data;
}

export async function updateAdminUserPermissions(
  userId: string,
  permissions: string[],
): Promise<AdminManagedUser> {
  const { data } = await apiClient.put<AdminManagedUser>(
    `/api/admin/users/${encodeURIComponent(userId)}/permissions`,
    { permissions },
    { headers: authHeaders() },
  );
  return data;
}

export async function listAdminPermissions(): Promise<AdminPermissionDefinition[]> {
  const { data } = await apiClient.get<{ pages: AdminPermissionDefinition[] }>(
    "/api/admin/permissions",
    { headers: authHeaders() },
  );
  return data.pages;
}
