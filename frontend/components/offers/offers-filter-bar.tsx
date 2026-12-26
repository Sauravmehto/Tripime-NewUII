"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Bus, Hotel, Landmark, LayoutGrid, Luggage, Plane, Ticket, type LucideIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Chip } from "@/components/ui/pill";
import { VISIBLE_OFFER_CATEGORIES, type OfferCategory, type OfferItem } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels } from "@/types";

const ICONS: Record<OfferCategory, LucideIcon> = {
  all: LayoutGrid,
  holidays: Luggage,
  hotels: Hotel,
  flights: Plane,
  bus: Bus,
  "bank-offers": Landmark,
  activities: Ticket,
};

interface OffersFilterBarProps {
  offers: OfferItem[] | null;
  category: OfferCategory;
  counts: Map<OfferCategory, number>;
  onSelect: (category: OfferCategory) => void;
  labels?: WebsiteOfferCategoryLabels;
}

/** The single, sticky category filter. Once offers load, categories with nothing in them are left out. */
export function OffersFilterBar({ offers, category, counts, onSelect, labels }: OffersFilterBarProps) {
  const reduceMotion = !!useReducedMotion();
  const rowRef = useRef<HTMLDivElement | null>(null);
  const labelFor = (id: OfferCategory, fallback: string) => {
    if (!labels) return fallback;
    if (id === "all") return labels.all || fallback;
    if (id === "holidays") return labels.holidays || fallback;
    if (id === "hotels") return labels.hotels || fallback;
    if (id === "flights") return labels.flights || fallback;
    if (id === "bus") return labels.bus || fallback;
    if (id === "bank-offers") return labels.bankOffers || fallback;
    if (id === "activities") return labels.activities || fallback;
    return fallback;
  };
  const items = VISIBLE_OFFER_CATEGORIES.filter(
    // keep the selected one, so a deep link to an empty category still shows which filter is on
    (item) => !offers || item.id === "all" || item.id === category || (counts.get(item.id) ?? 0) > 0,
  );
  const resultCount = offers ? (counts.get(category) ?? 0) : null;

  // On narrow screens, bring the selected chip into view by scrolling the row itself, never the page.
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (!row || !chip) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2, behavior: "auto" });
  }, [category, items.length]);

  return (
    <div className="sticky top-14 z-30 border-b border-neutral-200 bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/85">
      <Container className="flex items-center gap-4">
        <div
          ref={rowRef}
          role="group"
          aria-label="Offer categories"
          className="no-scrollbar relative flex min-w-0 flex-1 gap-2 overflow-x-auto px-0.5 py-2.5"
        >
          {items.map((item) => {
            const Icon = ICONS[item.id];
            const count = counts.get(item.id) ?? 0;
            const active = category === item.id;
            return (
              <Chip
                key={item.id}
                scroll
                active={active}
                onClick={() => onSelect(item.id)}
                className={
                  active
                    ? "relative isolate gap-1.5 bg-transparent px-4 lg:py-2"
                    : "relative isolate gap-1.5 px-4 lg:py-2"
                }
              >
                {active ? (
                  <motion.span
                    layoutId={reduceMotion ? undefined : "offer-filter-pill"}
                    className="absolute inset-0 -z-10 rounded-full bg-primary-700"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    aria-hidden
                  />
                ) : null}
                <Icon className="size-3.5 shrink-0" aria-hidden />
                <span className="whitespace-nowrap">{labelFor(item.id, item.label)}</span>
                {offers && count > 0 ? <span className="text-[11px] font-bold opacity-70">{count}</span> : null}
              </Chip>
            );
          })}
        </div>
        <p className="hidden shrink-0 text-xs font-medium text-ink-muted md:block" aria-live="polite">
          {resultCount === null ? "" : `${resultCount} ${resultCount === 1 ? "offer" : "offers"}`}
        </p>
      </Container>
    </div>
  );
}
