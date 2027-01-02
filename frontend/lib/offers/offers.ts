import { getPromoDeals, type PromoBanner } from "@/lib/api/website";
import { listPackages } from "@/lib/api/packages";
import { FLIGHTS_ENABLED } from "@/lib/features";
import type { WebsiteOfferCategoryLabels } from "@/types";

export type OfferCategory =
  | "all"
  | "holidays"
  | "hotels"
  | "flights"
  | "bus"
  | "group"
  | "bank-offers"
  | "activities";

export interface OfferCategoryMeta {
  id: OfferCategory;
  label: string;
  /** Not offered yet: kept so existing offers and links still resolve, but not shown as a filter. */
  hidden?: boolean;
}

export const OFFER_CATEGORIES: OfferCategoryMeta[] = [
  { id: "all", label: "All Offers" },
  { id: "holidays", label: "Holidays" },
  { id: "hotels", label: "Hotels" },
  { id: "flights", label: "Flights", hidden: true }, // flights are not offered yet
  { id: "bus", label: "Bus" },
  { id: "group", label: "Group Travel" },
  { id: "bank-offers", label: "Bank Offers" },
  { id: "activities", label: "Activities" },
];

/** Categories shown to visitors as filters and tiles. */
export const VISIBLE_OFFER_CATEGORIES = OFFER_CATEGORIES.filter((category) => !category.hidden);

const URL_ALIASES: Record<string, OfferCategory> = {
  holiday: "holidays",
  hotel: "hotels",
  flight: "flights",
  buses: "bus",
  group: "group",
  "group-travel": "group",
  bank: "bank-offers",
  activity: "activities",
};

/** Reads `?category=` safely: anything unknown falls back to All Offers. */
export function parseOfferCategory(value: string | null | undefined): OfferCategory {
  const key = (value ?? "").trim().toLowerCase();
  if (URL_ALIASES[key]) return URL_ALIASES[key];
  return OFFER_CATEGORIES.find((category) => category.id === key)?.id ?? "all";
}

export function offersHref(category: OfferCategory): string {
  return category === "all" ? "/offers" : `/offers?category=${category}`;
}

export function categoryLabel(category: OfferCategory): string {
  return OFFER_CATEGORIES.find((item) => item.id === category)?.label ?? "Offers";
}

/** The admin-set label for a category, falling back to the built-in one. */
export function categoryTitle(category: OfferCategory, labels?: WebsiteOfferCategoryLabels): string {
  const custom = category === "bank-offers" ? labels?.bankOffers : labels?.[category];
  return custom || categoryLabel(category);
}

/** Always shown on the Offers page, in this order. */
export const PRIMARY_OFFER_TABS: OfferCategory[] = ["all", "flights", "hotels", "bus", "holidays", "group"];
/** Shown on the Offers page only while they have offers or are selected. */
export const EXTRA_OFFER_TABS: OfferCategory[] = ["bank-offers", "activities"];

/* ----------------------------- dates (strict ISO) ----------------------------- */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Today's date in India (YYYY-MM-DD), the timezone offers are valid in. */
export function todayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Whole days from today to `iso` (0 = today, negative = past). `null` when `iso` is not a real ISO date. */
export function daysUntil(iso: string, today: string = todayIST()): number | null {
  if (!isValidIsoDate(iso) || !isValidIsoDate(today)) return null;
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}

/** Valid through the whole of the end date; only a strictly earlier date is expired. */
export function isExpired(iso: string, today?: string): boolean {
  const days = daysUntil(iso, today);
  return days !== null && days < 0;
}

export function formatIsoDate(iso: string): string {
  if (!isValidIsoDate(iso)) return "";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Short urgency badge shown only for offers ending within a week. */
export function expiryBadge(iso: string, today?: string): string | null {
  const days = daysUntil(iso, today);
  if (days === null || days < 0 || days > 7) return null;
  if (days === 0) return "Ends today";
  if (days === 1) return "Ends tomorrow";
  return `Ends in ${days} days`;
}

/* --------------------------------- offers --------------------------------- */

export interface OfferItem {
  id: string;
  source: "deals" | "package";
  category: Exclude<OfferCategory, "all">;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  discountText: string;
  couponCode: string;
  /** ISO date, "" when the offer has no end date. */
  validUntil: string;
  /** Display-ready event date for event packages. */
  eventDate: string;
  terms: string;
  minBookingValue: number;
  /** Package offers only: "starting from" price and its note. */
  priceFrom: number;
  priceNote: string;
  ctaLabel: string;
  /** True when `ctaLabel` was set by an admin or comes from a package. */
  hasCustomCta?: boolean;
  /** Past its end date. Expired offers carry no coupon and no booking link. */
  expired?: boolean;
  /** null when the offer has nowhere to go (or would link back to /offers itself). */
  ctaHref: string | null;
  ctaExternal: boolean;
  bankName: string;
  bankLogoUrl: string;
}

function categoryFromRaw(raw: string): Exclude<OfferCategory, "all"> | null {
  switch (raw.trim().toLowerCase()) {
    case "holiday":
    case "holidays":
      return "holidays";
    case "hotel":
    case "hotels":
      return "hotels";
    case "flight":
    case "flights":
      return "flights";
    case "bus":
    case "buses":
      return "bus";
    case "group":
    case "group-travel":
      return "group";
    case "bank":
    case "bank-offers":
      return "bank-offers";
    case "activity":
    case "activities":
      return "activities";
    default:
      return null; // popup slots and anything unrecognised are not offers
  }
}

function resolveLink(
  linkType: PromoBanner["linkType"],
  linkUrl: string,
): { href: string | null; external: boolean } {
  const url = (linkUrl ?? "").trim();
  if (!url) return { href: null, external: false };
  if (linkType === "external" || /^https:\/\//i.test(url)) return { href: url, external: true };
  const href = linkType === "package" ? `/packages/${url}` : url;
  if (!href.startsWith("/") || href.startsWith("//")) return { href: null, external: false };
  // An offer must never point back at the Offers Zone it is already shown in.
  if (href === "/offers" || href.startsWith("/offers/") || href.startsWith("/offers?")) {
    return { href: null, external: false };
  }
  return { href, external: false };
}

function normalizeDeal(item: PromoBanner, includeExpired: boolean): OfferItem | null {
  const category = categoryFromRaw(item.category);
  if (!category) return null;
  const validUntil = item.validUntil ?? "";
  const expired = isExpired(validUntil);
  if (expired && !includeExpired) return null;
  const link = expired ? { href: null, external: false } : resolveLink(item.linkType, item.linkUrl);
  return {
    id: item.id,
    source: "deals",
    category,
    title: item.title.trim() || "Travel offer",
    subtitle: item.subtitle?.trim() ?? "",
    description: item.description?.trim() ?? "",
    imageUrl: item.imageUrl,
    discountText: item.discountText?.trim() ?? "",
    couponCode: expired ? "" : (item.couponCode?.trim() ?? ""),
    validUntil,
    eventDate: "",
    terms: item.terms?.trim() ?? "",
    minBookingValue: item.minBookingValue ?? 0,
    priceFrom: 0,
    priceNote: "",
    ctaLabel: item.ctaLabel?.trim() || "View offer",
    hasCustomCta: Boolean(item.ctaLabel?.trim()),
    expired,
    ctaHref: link.href,
    ctaExternal: link.external,
    bankName: item.bankName?.trim() ?? "",
    bankLogoUrl: item.bankLogoUrl?.trim() ?? "",
  };
}

async function listPackageOffers(includeExpired: boolean): Promise<OfferItem[]> {
  const packages = await listPackages();
  const offers: OfferItem[] = [];
  for (const pkg of packages) {
    if (pkg.category !== "offer" && pkg.category !== "upcoming_event") continue;
    // A dated event that has already happened is not a live promotion.
    const expired = Boolean(pkg.eventDate && isExpired(pkg.eventDate));
    if (expired && !includeExpired) continue;
    offers.push({
      id: `pkg_offer_${pkg.id}`,
      source: "package",
      category: "holidays",
      title: pkg.title,
      subtitle: pkg.tagline || pkg.destination,
      description: "",
      imageUrl: pkg.imageUrl,
      discountText: "",
      couponCode: "",
      validUntil: "",
      eventDate: pkg.eventDate ? formatIsoDate(pkg.eventDate) || pkg.eventDate : "",
      terms: "Final pricing and availability are confirmed by a Tripime travel expert.",
      minBookingValue: 0,
      priceFrom: pkg.price,
      priceNote: pkg.priceNote,
      ctaLabel: "View package",
      hasCustomCta: true,
      expired,
      ctaHref: expired ? null : `/packages/${pkg.id}`,
      ctaExternal: false,
      bankName: "",
      bankLogoUrl: "",
    });
  }
  return offers;
}

/**
 * Live offers: CMS deals (admin-managed) first, then packages flagged as offers/events.
 * With `includeExpired`, ended offers are returned too, flagged `expired`.
 */
export async function listOffers(includeExpired = false): Promise<OfferItem[]> {
  const [deals, packages] = await Promise.allSettled([
    getPromoDeals(undefined, includeExpired),
    listPackageOffers(includeExpired),
  ]);
  if (deals.status === "rejected" && packages.status === "rejected") throw deals.reason;
  const dealOffers =
    deals.status === "fulfilled"
      ? deals.value
          .map((item) => normalizeDeal(item, includeExpired))
          .filter((offer): offer is OfferItem => offer !== null)
      : [];
  return [...dealOffers, ...(packages.status === "fulfilled" ? packages.value : [])];
}

export function filterOffersByCategory(offers: OfferItem[], category: OfferCategory): OfferItem[] {
  return category === "all" ? offers : offers.filter((offer) => offer.category === category);
}

export function offerDetailsHref(offer: OfferItem): string {
  return `/offers/${encodeURIComponent(offer.id)}`;
}

/** Offers for the ticket strip: coupon codes first, then discounts. Priced packages fill in when neither exists. */
export function couponOffers(offers: OfferItem[]): OfferItem[] {
  const live = offers.filter((offer) => !offer.expired);
  const withCode = live.filter((offer) => offer.couponCode);
  const withDiscount = live.filter((offer) => !offer.couponCode && offer.discountText);
  const picked = [...withCode, ...withDiscount];
  return picked.length > 0 ? picked : live.filter((offer) => offer.priceFrom > 0);
}

/** Up to `limit` banner offers. Package deals stay first so the Dubai banner is unchanged, then flights and savings. */
export function featuredOffers(offers: OfferItem[], limit = 3): OfferItem[] {
  const rank = (offer: OfferItem) =>
    (offer.source === "package" ? 0 : 4) +
    (offer.category === "flights" ? 0 : 3) +
    (offer.discountText || offer.couponCode ? 0 : offer.priceFrom > 0 ? 1 : 2);
  return offers
    .filter((offer) => !offer.expired && offer.imageUrl && offer.category !== "bank-offers")
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, limit);
}

const CATEGORY_ROUTES: Partial<Record<OfferItem["category"], { href: string; label: string }>> = {
  flights: { href: "/flights", label: "Explore Flights" },
  hotels: { href: "/hotels", label: "Explore Hotels" },
  bus: { href: "/buses", label: "Explore Buses" },
  holidays: { href: "/packages", label: "Explore Holidays" },
  group: { href: "/packages", label: "Explore Holidays" },
  activities: { href: "/activities", label: "Explore Activities" },
};

/** Where an offer's main button goes: its own link, else its category's booking page. */
export function offerBookingAction(offer: OfferItem): { href: string; label: string; external: boolean } | null {
  if (offer.expired) return null;
  const route = CATEGORY_ROUTES[offer.category];
  if (offer.ctaHref) {
    const useRouteLabel = !offer.hasCustomCta && route && offer.ctaHref === route.href;
    return { href: offer.ctaHref, label: useRouteLabel ? route.label : offer.ctaLabel, external: offer.ctaExternal };
  }
  return route ? { ...route, external: false } : null;
}

/** /flights redirects away while online flight booking is off, so callers offer an expert instead. */
export function isFlightBookingClosed(href: string | null): boolean {
  return !FLIGHTS_ENABLED && href?.split(/[?#]/)[0] === "/flights";
}
