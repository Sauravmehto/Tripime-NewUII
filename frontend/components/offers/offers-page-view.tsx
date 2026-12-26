"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { LayoutGrid, MessageCircle, RotateCw, Rows3 } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button, buttonClasses } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/card";
import { OfferCard } from "@/components/offers/offer-card";
import { OffersCarousel } from "@/components/offers/offers-carousel";
import { OffersFilterBar } from "@/components/offers/offers-filter-bar";
import { OffersHero } from "@/components/offers/offers-hero";
import { OffersContent } from "@/components/offers/offers-content";
import { getOffersPageContent } from "@/lib/api/website";
import {
  categoryLabel,
  filterOffersByCategory,
  OFFER_CATEGORIES,
  offersHref,
  parseOfferCategory,
  type OfferCategory,
  type OfferItem,
} from "@/lib/offers/offers";
import { useOffers } from "@/lib/offers/use-offers";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/contact";
import type { WebsiteOfferCategoryLabels, WebsiteOffersPage } from "@/types";

const LOAD_ERROR = "We couldn’t load offers right now. Please try again.";
const EASE = [0.16, 1, 0.3, 1] as const;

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

function categoryTitle(category: OfferCategory, labels?: WebsiteOfferCategoryLabels): string {
  if (!labels) return categoryLabel(category);
  if (category === "all") return labels.all || "All Offers";
  if (category === "holidays") return labels.holidays || "Holidays";
  if (category === "hotels") return labels.hotels || "Hotels";
  if (category === "flights") return labels.flights || "Flights";
  if (category === "bus") return labels.bus || "Bus";
  if (category === "bank-offers") return labels.bankOffers || "Bank Offers";
  if (category === "activities") return labels.activities || "Activities";
  return categoryLabel(category);
}

function EmptyState({
  category,
  onShowAll,
  labels,
  emptyTitle,
  emptyCategorySuffix,
  emptyDescription,
  viewAllButtonLabel,
}: {
  category: OfferCategory;
  onShowAll: () => void;
  labels?: WebsiteOfferCategoryLabels;
  emptyTitle?: string;
  emptyCategorySuffix?: string;
  emptyDescription?: string;
  viewAllButtonLabel?: string;
}) {
  const label = categoryTitle(category, labels).toLowerCase();
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-10 text-center">
      <h2 className="text-h4 font-bold text-ink">
        {category === "all"
          ? emptyTitle || "No offers are live right now"
          : `No ${label}${label.endsWith("offers") ? "" : " offers"} ${emptyCategorySuffix || "right now"}`}
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
        {emptyDescription ||
          "We add new offers regularly. Meanwhile, explore our holiday packages or ask an expert for the best current price."}
      </p>
      <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row sm:flex-wrap">
        {category !== "all" ? (
          <Button variant="outline" size="lg" className="h-11" onClick={onShowAll}>
            {viewAllButtonLabel || "View all offers"}
          </Button>
        ) : null}
        <HelpLinks message="Hi Tripime, which travel offers are live right now? I'd like the best current price." />
      </div>
    </div>
  );
}

function LoadingList() {
  return (
    <div aria-busy="true" aria-label="Loading offers" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className={cn("overflow-hidden rounded-2xl border border-neutral-200 bg-white", i === 2 && "hidden lg:block")}>
          <Skeleton className="aspect-[16/10] rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-6 w-2/5" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ListHeading({
  category,
  count,
  labels,
  countSuffix,
}: {
  category: OfferCategory;
  count: number;
  labels?: WebsiteOfferCategoryLabels;
  countSuffix?: string;
}) {
  return (
    <div>
      <h2 className="text-xl font-bold text-ink sm:text-2xl">{categoryTitle(category, labels)}</h2>
      <p className="mt-0.5 text-sm text-ink-muted">
        {count} {count === 1 ? "offer" : "offers"} {countSuffix || "you can use or ask about today"}
      </p>
    </div>
  );
}

/** Grid cell for the bento: the first offer leads, the layout depends on how many lead offers there are. */
function bentoCell(count: number, index: number): string {
  if (count === 1) return "sm:col-span-2 lg:col-span-3";
  if (count === 2) return index === 0 ? "lg:col-span-2" : "";
  return index === 0 ? "sm:col-span-2 lg:col-span-2 lg:row-span-2" : "";
}

/** "More offers": the rest after the bento, as a slider or (on request) a grid. */
function MoreOffers({
  offers,
  title,
  viewAsGridLabel,
  viewAsSliderLabel,
}: {
  offers: OfferItem[];
  title?: string;
  viewAsGridLabel?: string;
  viewAsSliderLabel?: string;
}) {
  const [asGrid, setAsGrid] = useState(false);
  const header = (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
      <h3 className="text-lg font-bold text-ink sm:text-xl">{title || "More offers"}</h3>
      <button
        type="button"
        onClick={() => setAsGrid((value) => !value)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        {asGrid ? <Rows3 className="size-4" aria-hidden /> : <LayoutGrid className="size-4" aria-hidden />}
        {asGrid ? viewAsSliderLabel || "View as slider" : viewAsGridLabel || "View all as grid"}
      </button>
    </div>
  );
  return (
    <div className="mt-10">
      {asGrid ? (
        <>
          {header}
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        </>
      ) : (
        <OffersCarousel offers={offers} header={header} />
      )}
    </div>
  );
}

/**
 * Bento of up to three lead offers (first in admin order is the large one), then the rest in a slider.
 * Cards keep their identity across filter changes, so they glide to their new places.
 */
function OfferList({
  offers,
  category,
  labels,
  countSuffix,
  moreOffersTitle,
  viewAllAsGridLabel,
  viewAsSliderLabel,
}: {
  offers: OfferItem[];
  category: OfferCategory;
  labels?: WebsiteOfferCategoryLabels;
  countSuffix?: string;
  moreOffersTitle?: string;
  viewAllAsGridLabel?: string;
  viewAsSliderLabel?: string;
}) {
  const reduceMotion = !!useReducedMotion();
  const lead = offers.slice(0, 3);
  const more = offers.slice(3);
  return (
    <div>
      <ListHeading category={category} count={offers.length} labels={labels} countSuffix={countSuffix} />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {lead.map((offer, i) => (
            <motion.div
              key={offer.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, delay: reduceMotion ? 0 : i * 0.06, ease: EASE }}
              className={bentoCell(lead.length, i)}
            >
              <OfferCard
                offer={offer}
                wide={lead.length === 1}
                size={lead.length > 1 && i === 0 ? "large" : "default"}
                fill={lead.length === 2 && i === 1}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {more.length > 0 ? (
        <MoreOffers
          offers={more}
          title={moreOffersTitle}
          viewAsGridLabel={viewAllAsGridLabel}
          viewAsSliderLabel={viewAsSliderLabel}
        />
      ) : null}
    </div>
  );
}

export function OffersPageView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = parseOfferCategory(searchParams.get("category"));
  const reduceMotion = !!useReducedMotion();
  const listRef = useRef<HTMLDivElement | null>(null);
  const [pageCms, setPageCms] = useState<WebsiteOffersPage | null>(null);

  const { offers, error, retry } = useOffers(LOAD_ERROR);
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

  const selectCategory = useCallback(
    (next: OfferCategory) => router.replace(offersHref(next), { scroll: false }),
    [router],
  );
  const browse = useCallback(
    () => listRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }),
    [reduceMotion],
  );

  const filtered = useMemo(() => (offers ? filterOffersByCategory(offers, category) : []), [offers, category]);
  const counts = useMemo(() => {
    const map = new Map<OfferCategory, number>();
    for (const item of OFFER_CATEGORIES) {
      map.set(item.id, offers ? filterOffersByCategory(offers, item.id).length : 0);
    }
    return map;
  }, [offers]);

  const loading = offers === null && !error;

  return (
    // reducedMotion="user": for those visitors every motion element on this page skips transform and layout animation
    <MotionConfig reducedMotion="user">
    <div className="bg-canvas">
      <OffersHero offers={offers} loading={loading} onBrowse={browse} content={pageCms?.hero} />
      <OffersFilterBar
        offers={offers}
        category={category}
        counts={counts}
        onSelect={selectCategory}
        labels={pageCms?.categoryLabels}
      />

      {/* scroll margin clears the site header plus the sticky filter bar */}
      <div ref={listRef} className="scroll-mt-28">
        <Container className="py-7 sm:py-10">
          {error ? (
            <div role="alert" className="rounded-2xl border border-neutral-200 bg-white px-5 py-10 text-center shadow-xs">
              <h2 className="text-h4 font-bold text-ink">{error}</h2>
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

          {loading ? <LoadingList /> : null}

          {offers && filtered.length === 0 ? (
            <motion.div
              key={`empty-${category}`}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <EmptyState
                category={category}
                onShowAll={() => selectCategory("all")}
                labels={pageCms?.categoryLabels}
                emptyTitle={pageCms?.list.emptyAllTitle}
                emptyCategorySuffix={pageCms?.list.emptyCategorySuffix}
                emptyDescription={pageCms?.list.emptyDescription}
                viewAllButtonLabel={pageCms?.list.viewAllButtonLabel}
              />
            </motion.div>
          ) : null}
          {offers && filtered.length > 0 ? (
            <OfferList
              offers={filtered}
              category={category}
              labels={pageCms?.categoryLabels}
              countSuffix={pageCms?.list.listCountSuffix}
              moreOffersTitle={pageCms?.list.moreOffersTitle}
              viewAllAsGridLabel={pageCms?.list.viewAllAsGridLabel}
              viewAsSliderLabel={pageCms?.list.viewAsSliderLabel}
            />
          ) : null}
        </Container>
      </div>

      <OffersContent how={pageCms?.how} faq={pageCms?.faq} contactBand={pageCms?.contactBand} />
    </div>
    </MotionConfig>
  );
}
