import { packageTrip } from "@/lib/packages/search-options";
import type { TravelPackage } from "@/types";

/** Region and theme searches that should match a group of packages, not only an exact place name. */
const QUERY_ALIASES: Record<string, string[]> = {
  india: [],
  europe: [
    "europe",
    "france",
    "paris",
    "switzerland",
    "lucerne",
    "italy",
    "rome",
    "united kingdom",
    "london",
    "russia",
  ],
  spiritual: [
    "spiritual",
    "varanasi",
    "char dham",
    "kedarnath",
    "puri",
    "madurai",
    "dwarka",
    "ujjain",
    "tirupati",
    "shirdi",
    "rameswaram",
    "amritsar",
  ],
  honeymoon: ["honeymoon", "maldives", "bali", "kerala", "romance"],
  "south india": ["south india", "kerala", "tamil nadu", "andaman", "madurai", "rameswaram"],
  "north east": ["north east", "darjeeling", "meghalaya", "sikkim"],
  himachal: ["himachal", "manali", "shimla"],
  "char dham": ["char dham", "chardham", "kedarnath", "badrinath"],
  chardham: ["char dham", "chardham", "kedarnath", "badrinath"],
};

function haystack(pkg: TravelPackage): string {
  return `${pkg.title} ${pkg.destination} ${pkg.tagline} ${pkg.highlights.join(" ")}`.toLowerCase();
}

/** True when a package should appear for a /packages?q= search. */
export function matchesPackageQuery(pkg: TravelPackage, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const text = haystack(pkg);
  if (text.includes(q)) return true;

  if (q === "india") return packageTrip(pkg) === "domestic";

  const aliases = QUERY_ALIASES[q];
  if (aliases?.some((term) => text.includes(term))) return true;
  if (q === "spiritual" && pkg.category === "upcoming_event") return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.length > 1 && tokens.every((token) => text.includes(token));
}
