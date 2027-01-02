"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, History, LayoutGrid, Rows3 } from "lucide-react";
import { Skeleton } from "@/components/ui/card";
import { OfferCard } from "@/components/offers/offer-card";
import { OffersCarousel } from "@/components/offers/offers-carousel";
import { cn } from "@/lib/cn";
import type { OfferItem } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels, WebsiteOffersList } from "@/types";

/** Two full rows on desktop; anything beyond goes under "More offers". */
const LEAD_COUNT = 6;
const EXPIRED_LIMIT = 6;
const gridClass = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";

export function OffersGridSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading offers" className={gridClass}>
      {[0, 1, 2].map((i) => (
        <div key={i} className={cn("overflow-hidden rounded-2xl border border-neutral-200 bg-white", i === 2 && "hidden lg:block")}>
          <Skeleton className="aspect-[16/10] rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function CardGrid({ offers, labels }: { offers: OfferItem[]; labels?: WebsiteOfferCategoryLabels }) {
  return (
    <ul className={gridClass}>
      {offers.map((offer, i) => (
        <motion.li
          key={offer.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: Math.min(i, 5) * 0.04, ease: "easeOut" }}
          className="min-w-0"
        >
          <OfferCard offer={offer} labels={labels} />
        </motion.li>
      ))}
    </ul>
  );
}

export function OffersGrid({
  offers,
  labels,
  copy,
}: {
  offers: OfferItem[];
  labels?: WebsiteOfferCategoryLabels;
  copy?: WebsiteOffersList;
}) {
  const [asGrid, setAsGrid] = useState(false);
  const more = offers.slice(LEAD_COUNT);
  const header = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <h3 className="text-lg font-bold text-ink sm:text-xl">{copy?.moreOffersTitle || "More offers"}</h3>
      <button
        type="button"
        onClick={() => setAsGrid((value) => !value)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        {asGrid ? <Rows3 className="size-4" aria-hidden /> : <LayoutGrid className="size-4" aria-hidden />}
        {asGrid ? copy?.viewAsSliderLabel || "View as slider" : copy?.viewAllAsGridLabel || "View all as grid"}
      </button>
    </div>
  );

  return (
    <div>
      <CardGrid offers={offers.slice(0, LEAD_COUNT)} labels={labels} />
      {more.length > 0 ? (
        <div className="mt-10">
          {asGrid ? (
            <div className="space-y-4">
              {header}
              <CardGrid offers={more} labels={labels} />
            </div>
          ) : (
            <OffersCarousel offers={more} header={header} labels={labels} />
          )}
        </div>
      ) : null}
    </div>
  );
}

/** Ended offers, kept apart from the live ones and collapsed by default. */
export function ExpiredOffers({ offers, labels }: { offers: OfferItem[]; labels?: WebsiteOfferCategoryLabels }) {
  const [open, setOpen] = useState(false);
  if (offers.length === 0) return null;
  const shown = offers.slice(0, EXPIRED_LIMIT);
  return (
    <div className="mt-10 border-t border-neutral-200 pt-6">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="expired-offers"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink-muted transition hover:bg-neutral-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        <History className="size-4" aria-hidden />
        {open ? "Hide" : "Show"} recently expired offers ({shown.length})
        <ChevronDown className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden />
      </button>
      <div id="expired-offers" hidden={!open} className="mt-4">
        {open ? <CardGrid offers={shown} labels={labels} /> : null}
      </div>
    </div>
  );
}
