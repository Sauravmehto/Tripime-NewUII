export const FLIGHTS_ENABLED = false;
export const HOTELS_ENABLED = false;
export const ACTIVITIES_ENABLED = false;
export const OFFERS_ENABLED = false;

/** Site sections that are not live yet: links to them render greyed out and unclickable. */
const COMING_SOON: Record<string, boolean> = {
  "/flights": !FLIGHTS_ENABLED,
  "/hotels": !HOTELS_ENABLED,
  "/activities": !ACTIVITIES_ENABLED,
  "/offers": !OFFERS_ENABLED,
};

export function isComingSoon(href: string): boolean {
  return COMING_SOON[href.split(/[?#]/)[0]] ?? false;
}
