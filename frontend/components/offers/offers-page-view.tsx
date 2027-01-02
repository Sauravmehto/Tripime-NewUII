"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { MessageCircle, RotateCw } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button, buttonClasses } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/card";
import { CouponOffersSection } from "@/components/offers/coupon-offers-section";
import { FeaturedOfferBanner } from "@/components/offers/featured-offer-banner";
import { OfferCategoryTabs, OFFERS_PANEL_ID, offerTabId } from "@/components/offers/offer-category-tabs";
import { OFFER_CATEGORY_ICONS } from "@/components/offers/offer-parts";
import { OffersAnnouncementBar } from "@/components/offers/offers-announcement-bar";
import { OffersContent } from "@/components/offers/offers-content";
import { ExpiredOffers, OffersGrid, OffersGridSkeleton } from "@/components/offers/offers-grid";
import { offerBackdrops, OffersHero } from "@/components/offers/offers-hero";
import { getOffersPageContent } from "@/lib/api/website";
import {
  categoryTitle,
  couponOffers,
  featuredOffers,
  filterOffersByCategory,
  OFFER_CATEGORIES,
  offersHref,
  parseOfferCategory,
  type OfferCategory,
} from "@/lib/offers/offers";
import { useOffers } from "@/lib/offers/use-offers";
import { whatsappLink } from "@/lib/contact";
import type { WebsiteOfferCategoryLabels, WebsiteOffersList, WebsiteOffersPage } from "@/types";

const LOAD_ERROR = "We couldn’t load offers right now. Please try again.";

const packagesLink = buttonClasses({ size: "lg", className: "h-11 bg-primary-700 hover:bg-primary-800" });
const whatsappButton = buttonClasses({ variant: "outline", size: "lg", className: "h-11" });

function HelpLinks({ message }: { message: string }) {
  return (
    <>
      <Link href="/packages" className={packagesLink}>
        Explore packages
      </Link>
      <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
        <MessageCircle className="size-4" aria-hidden />
        Ask an expert on WhatsApp
      </a>
    </>
  );
}

function EmptyState({
  category,
  onShowAll,
  labels,
  copy,
}: {
  category: OfferCategory;
  onShowAll: () => void;
  labels?: WebsiteOfferCategoryLabels;
  copy?: WebsiteOffersList;
}) {
  // "Flights" reads as "No flight offers"
  const label = categoryTitle(category, labels).toLowerCase().replace(/^(flight|hotel|holiday)s$/, "$1").replace(/^activities$/, "activity");
  const Icon = OFFER_CATEGORY_ICONS[category];
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-10 text-center">
      <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="text-lg font-bold text-ink">
        {category === "all"
          ? copy?.emptyAllTitle || "No offers are live right now"
          : `No ${label}${label.endsWith("offers") ? "" : " offers"} ${copy?.emptyCategorySuffix || "right now"}`}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
        {copy?.emptyDescription ||
          "We add new offers regularly. Meanwhile, explore our holiday packages or ask an expert for the best current price."}
      </p>
      <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row sm:flex-wrap">
        {category !== "all" ? (
          <Button variant="outline" size="lg" className="h-11" onClick={onShowAll}>
            {copy?.viewAllButtonLabel || "View all offers"}
          </Button>
        ) : null}
        <HelpLinks message="Hi Tripime, which travel offers are live right now? I'd like the best current price." />
      </div>
    </div>
  );
}

export function OffersPageView() {
  const searchParams = useSearchParams();
  const category = parseOfferCategory(searchParams.get("category"));
  const reduceMotion = !!useReducedMotion();
  const listRef = useRef<HTMLElement | null>(null);
  const [pageCms, setPageCms] = useState<WebsiteOffersPage | null>(null);

  const { offers, expired, error, retry } = useOffers(LOAD_ERROR, true);
  useEffect(() => {
    let cancelled = false;
    async function loadPageCms() {
      const data = await getOffersPageContent().catch(() => null);
      if (!cancelled) setPageCms(data);
    }
    void loadPageCms();
    return () => {
      cancelled = true;
    };
  }, []);

  // Native history keeps useSearchParams in sync without a server round trip, so filtering is instant.
  const selectCategory = useCallback((next: OfferCategory) => {
    window.history.replaceState(null, "", offersHref(next));
  }, []);
  const browse = useCallback(
    () => listRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }),
    [reduceMotion],
  );

  const coupons = useMemo(() => couponOffers(offers ?? []), [offers]);
  const featured = useMemo(() => featuredOffers(offers ?? []), [offers]);
  const filtered = useMemo(() => filterOffersByCategory(offers ?? [], category), [offers, category]);
  const filteredExpired = useMemo(() => filterOffersByCategory(expired, category), [expired, category]);
  const counts = useMemo(() => {
    if (!offers) return null;
    return new Map(OFFER_CATEGORIES.map((item) => [item.id, filterOffersByCategory(offers, item.id).length]));
  }, [offers]);

  const loading = offers === null && !error;
  const labels = pageCms?.categoryLabels;

  return (
    // reducedMotion="user": for those visitors every motion element on this page skips transform and layout animation
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip bg-canvas">
        <div className="tp-dusk">
          <Container className="space-y-8 pb-10 pt-4 sm:space-y-10 sm:pb-14 sm:pt-6">
            <div className="space-y-6 sm:space-y-8">
              <OffersAnnouncementBar offers={offers} />
              <OffersHero liveCount={offers?.length ?? 0} onBrowse={browse} content={pageCms?.hero} />
            </div>

            {loading ? (
              <Skeleton className="h-[26rem] rounded-3xl md:h-96" />
            ) : (
              <>
                <CouponOffersSection offers={coupons} labels={labels} />
                <FeaturedOfferBanner offers={featured} backdrops={offerBackdrops(pageCms?.hero)} labels={labels} />
              </>
            )}

            <section ref={listRef} aria-labelledby="deals-title" className="scroll-mt-24">
              <h2 id="deals-title" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Deals &amp; Offers
              </h2>
              <p className="mt-1 min-h-5 text-sm text-ink-muted" aria-live="polite">
                {offers
                  ? `${categoryTitle(category, labels)} · ${filtered.length} ${filtered.length === 1 ? "offer" : "offers"} ${pageCms?.list.listCountSuffix || "you can use or ask about today"}`
                  : "Find the right deal for your trip."}
              </p>

              <div className="mb-6 mt-3 border-b border-neutral-200">
                <OfferCategoryTabs category={category} counts={counts} onSelect={selectCategory} labels={labels} />
              </div>

              <div id={OFFERS_PANEL_ID} role="tabpanel" aria-labelledby={offerTabId(category)}>
                {error ? (
                  <div role="alert" className="rounded-2xl border border-neutral-200 bg-white px-5 py-10 text-center shadow-xs">
                    <h3 className="text-lg font-bold text-ink">{error}</h3>
                    <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
                      You can still browse packages, or ask a Tripime expert about current offers.
                    </p>
                    <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row sm:flex-wrap">
                      <Button variant="outline" size="lg" className="h-11" onClick={retry}>
                        <RotateCw className="size-4" aria-hidden />
                        Try again
                      </Button>
                      <HelpLinks message="Hi Tripime, the offers page didn't load. Which offers are live right now?" />
                    </div>
                  </div>
                ) : null}

                {loading ? <OffersGridSkeleton /> : null}

                {offers && filtered.length === 0 ? (
                  <motion.div
                    key={`empty-${category}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <EmptyState
                      category={category}
                      onShowAll={() => {
                        selectCategory("all");
                        document.getElementById(offerTabId("all"))?.focus({ preventScroll: true });
                      }}
                      labels={labels}
                      copy={pageCms?.list}
                    />
                  </motion.div>
                ) : null}
                {filtered.length > 0 ? (
                  <OffersGrid key={category} offers={filtered} labels={labels} copy={pageCms?.list} />
                ) : null}
                <ExpiredOffers offers={filteredExpired} labels={labels} />
              </div>
            </section>
          </Container>
        </div>

        <OffersContent how={pageCms?.how} faq={pageCms?.faq} contactBand={pageCms?.contactBand} />
      </div>
    </MotionConfig>
  );
}
