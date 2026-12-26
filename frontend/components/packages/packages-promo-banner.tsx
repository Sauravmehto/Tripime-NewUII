"use client";

import { OfficialTourismCarousel } from "@/components/packages/official-tourism-carousel";
import { TOURISM_STATES } from "@/lib/packages/tourism-states";
import type { WebsitePackagesSectionHeading } from "@/types";

interface PackagesPromoBannerProps {
  onExploreState: (state: string) => void;
  heading?: WebsitePackagesSectionHeading;
}

export function PackagesPromoBanner({ onExploreState, heading }: PackagesPromoBannerProps) {
  return <OfficialTourismCarousel states={TOURISM_STATES} onExploreState={onExploreState} heading={heading} />;
}
