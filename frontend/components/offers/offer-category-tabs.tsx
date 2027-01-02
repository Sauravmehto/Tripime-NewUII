"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { OFFER_CATEGORY_ICONS } from "@/components/offers/offer-parts";
import { cn } from "@/lib/cn";
import { categoryTitle, EXTRA_OFFER_TABS, PRIMARY_OFFER_TABS, type OfferCategory } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels } from "@/types";

export const OFFERS_PANEL_ID = "offers-panel";
export const offerTabId = (category: OfferCategory) => `offer-tab-${category}`;

interface OfferCategoryTabsProps {
  category: OfferCategory;
  /** Live offers per category; null until loaded. */
  counts: Map<OfferCategory, number> | null;
  onSelect: (category: OfferCategory) => void;
  labels?: WebsiteOfferCategoryLabels;
}

/** Icon tabs that filter the grid. Arrow keys, Home and End move between tabs. */
export function OfferCategoryTabs({ category, counts, onSelect, labels }: OfferCategoryTabsProps) {
  const reduceMotion = !!useReducedMotion();
  const rowRef = useRef<HTMLDivElement | null>(null);
  const items = [
    ...PRIMARY_OFFER_TABS,
    ...EXTRA_OFFER_TABS.filter((id) => id === category || (counts?.get(id) ?? 0) > 0),
  ];

  // Keep the selected tab visible by scrolling the row itself, never the page.
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>("[aria-selected='true']");
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.clientWidth) / 2, behavior: "auto" });
  }, [category, items.length]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    const target =
      e.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : e.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (target < 0) return;
    e.preventDefault();
    document.getElementById(offerTabId(items[target]))?.focus();
    onSelect(items[target]);
  };

  return (
    <div
      ref={rowRef}
      role="tablist"
      aria-label="Offer categories"
      className="no-scrollbar relative -mx-4 flex overflow-x-auto px-2 py-2 sm:mx-0 sm:gap-3 sm:px-1"
    >
      {items.map((id, i) => {
        const Icon = OFFER_CATEGORY_ICONS[id];
        const active = id === category;
        const count = counts?.get(id) ?? 0;
        const label = categoryTitle(id, labels);
        return (
          <button
            key={id}
            id={offerTabId(id)}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={OFFERS_PANEL_ID}
            aria-label={counts ? `${label}, ${count} ${count === 1 ? "offer" : "offers"}` : label}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className="group relative flex min-w-[5.25rem] shrink-0 flex-col items-center gap-2 rounded-2xl px-1 pb-3 pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 sm:min-w-24"
          >
            <span
              className={cn(
                "relative flex size-12 items-center justify-center rounded-full border transition-all duration-300 motion-reduce:transition-none sm:size-14",
                active
                  ? "border-primary-700 bg-primary-700 text-white shadow-[0_8px_20px_-6px_rgb(29_78_216/0.6)] ring-4 ring-primary-100"
                  : "border-neutral-200 bg-white text-primary-800 shadow-xs group-hover:border-primary-300 group-hover:bg-primary-50",
              )}
            >
              <Icon className="size-5 sm:size-6" aria-hidden />
              {count > 0 ? (
                <span
                  aria-hidden
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-dark px-1 text-[10px] font-bold text-white ring-2 ring-white"
                >
                  {count}
                </span>
              ) : null}
            </span>
            <span
              className={cn(
                "whitespace-nowrap text-xs font-semibold transition-colors sm:text-sm",
                active ? "text-primary-700" : "text-ink-muted group-hover:text-ink",
              )}
            >
              {label}
            </span>
            {active ? (
              <motion.span
                layoutId={reduceMotion ? undefined : "offer-tab-indicator"}
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute bottom-0 h-1 w-8 rounded-full bg-primary-700"
                aria-hidden
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
