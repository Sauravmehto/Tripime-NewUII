import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { HomeHero } from "@/components/home/home-hero";
import {
  DomesticDestinations,
  FestivePackages,
  InternationalDestinations,
  PromoBannerCarousel,
  SpiritualPackages,
  TrendingArches,
} from "@/components/home/collections";
import { DestinationExplorer } from "@/components/home/destination-explorer";
import { TrendingHolidayPackages } from "@/components/home/trending-holiday-packages";
import { TravelCategories } from "@/components/home/travel-categories";
import { SpecialOffersSection } from "@/components/home/special-offers-section";
import { WhyTripime } from "@/components/home/why-tripime";
import { DestinationShowcase } from "@/components/home/destination-showcase";
import { InspirationGrid } from "@/components/home/inspiration-grid";
import { HomeFaqs } from "@/components/home/home-faqs";
import { CityCarousel } from "@/components/home/city-carousel";
import { RingGallery } from "@/components/home/ring-gallery";
import { FinalCta } from "@/components/home/final-cta";

export const metadata: Metadata = {
  title: "Discover More. Travel Better.",
  description:
    "Explore premium destinations, curated holiday packages, and expert-led travel planning on Tripime.",
};

export default function HomePage() {
  return (
    <PageTransition>
      <HomeHero />
      <TrendingArches />
      <PromoBannerCarousel />
      <DomesticDestinations />
      <FestivePackages />
      <InternationalDestinations />
      <SpiritualPackages />
      <DestinationExplorer />
      <TrendingHolidayPackages />
      <TravelCategories />
      <SpecialOffersSection />
      <WhyTripime />
      <DestinationShowcase />
      <InspirationGrid />
      <div className="grid lg:grid-cols-2">
        <CityCarousel />
        <RingGallery />
      </div>
      <HomeFaqs />
      <FinalCta />
    </PageTransition>
  );
}
