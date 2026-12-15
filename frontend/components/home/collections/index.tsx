import { DOMESTIC_REGIONS, INTERNATIONAL_REGIONS } from "@/lib/home/home-collections";
import { RegionDestinations } from "./region-destinations";

export { TrendingArches } from "./trending-arches";
export { PromoBannerCarousel } from "./promo-banner-carousel";
export { FestivePackages } from "./festive-packages";
export { SpiritualPackages } from "./spiritual-packages";

export function DomesticDestinations() {
  return (
    <RegionDestinations
      title="Experience Domestic Destinations"
      regions={DOMESTIC_REGIONS}
      viewAllHref="/packages?q=India"
      viewAllLabel="View domestic packages"
      className="bg-linear-to-b from-sky-50/80 via-white to-amber-50/40"
    />
  );
}

export function InternationalDestinations() {
  return (
    <RegionDestinations
      title="Experience International Destinations"
      regions={INTERNATIONAL_REGIONS}
      viewAllHref="/packages"
      viewAllLabel="View international packages"
      className="bg-linear-to-b from-amber-50/50 to-white"
    />
  );
}
