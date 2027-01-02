"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, TicketPercent } from "lucide-react";
import { CopyCode } from "@/components/ui/copy-code";
import { OFFER_CATEGORY_ICONS, offerDateText } from "@/components/offers/offer-parts";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { categoryTitle, offerDetailsHref, type OfferItem } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels } from "@/types";

const TONES = [
  { body: "from-primary-100/80 via-primary-50 to-white", stub: "bg-white", line: "border-primary-200", icon: "bg-primary-700" },
  { body: "from-accent-soft via-accent-soft/40 to-white", stub: "bg-white", line: "border-accent/30", icon: "bg-accent-dark" },
  { body: "from-warning-50 via-warning-50/50 to-white", stub: "bg-white", line: "border-warning-500/40", icon: "bg-primary-900" },
];

// Half-circle cut-outs where the stub meets the ticket body.
const BODY_NOTCH =
  "[mask:radial-gradient(circle_at_0_100%,transparent_11px,black_11.5px)_left/51%_100%_no-repeat,radial-gradient(circle_at_100%_100%,transparent_11px,black_11.5px)_right/51%_100%_no-repeat]";
const STUB_NOTCH =
  "[mask:radial-gradient(circle_at_0_0,transparent_11px,black_11.5px)_left/51%_100%_no-repeat,radial-gradient(circle_at_100%_0,transparent_11px,black_11.5px)_right/51%_100%_no-repeat]";

const arrowClass =
  "flex size-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-ink shadow-xs transition hover:border-primary-300 hover:bg-primary-50 disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500";

function CouponCard({
  offer,
  tone,
  labels,
}: {
  offer: OfferItem;
  tone: (typeof TONES)[number];
  labels?: WebsiteOfferCategoryLabels;
}) {
  const Icon = OFFER_CATEGORY_ICONS[offer.category];
  const description = offer.subtitle || offer.description;
  const date = offerDateText(offer);

  return (
    // drop-shadow follows the notched outline, which a box shadow can't
    <li className="flex shrink-0 basis-[85%] snap-start only:basis-full [filter:drop-shadow(0_2px_6px_rgb(16_16_16/0.09))] sm:basis-[calc((100%-1rem)/2)] sm:only:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)] lg:only:basis-[calc((100%-2rem)/3)]">
      <article className="flex w-full min-w-0 flex-col">
        <div className={cn("relative flex-1 overflow-hidden rounded-t-2xl bg-linear-to-br p-5", tone.body, BODY_NOTCH)}>
          <Icon className="pointer-events-none absolute -right-4 -top-4 size-24 text-ink/[0.04]" aria-hidden />
          <div className="relative flex items-center gap-2">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-white", tone.icon)}>
              <Icon className="size-4" aria-hidden />
            </span>
            <span className="truncate text-xs font-semibold text-ink-muted">
              {offer.bankName || categoryTitle(offer.category, labels)}
            </span>
          </div>
          {offer.discountText ? (
            <p className="relative mt-3 line-clamp-2 break-words text-xl font-extrabold leading-tight text-primary-900">
              {offer.discountText}
            </p>
          ) : offer.priceFrom > 0 ? (
            <p className="relative mt-3 text-xs font-medium text-ink-muted">
              From <span className="text-xl font-extrabold tabular-nums text-primary-900">{formatINR(offer.priceFrom)}</span>
              {offer.priceNote ? ` ${offer.priceNote}` : ""}
            </p>
          ) : null}
          <h3
            className={cn(
              "relative line-clamp-2 break-words font-bold leading-snug text-ink",
              offer.discountText || offer.priceFrom > 0 ? "mt-1 text-sm" : "mt-3 text-lg",
            )}
          >
            {offer.title}
          </h3>
          {description ? <p className="relative mt-1 line-clamp-2 text-sm text-ink-muted">{description}</p> : null}
        </div>

        <div className={cn("rounded-b-2xl px-5 pb-2 pt-4", tone.stub, STUB_NOTCH, "relative")}>
          <span aria-hidden className={cn("absolute inset-x-4 top-0 border-t-2 border-dashed", tone.line)} />
          {offer.couponCode ? <CopyCode code={offer.couponCode} prominent className="mb-1 bg-primary-50" /> : null}
          <div className="flex min-h-11 items-center justify-between gap-2">
            <p className="flex min-w-0 items-center gap-1.5 text-xs text-ink-muted">
              {date ? (
                <>
                  <CalendarDays className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{date}</span>
                </>
              ) : offer.terms ? (
                "T&C apply"
              ) : null}
            </p>
            <Link
              href={offerDetailsHref(offer)}
              aria-label={`View Details: ${offer.title}`}
              className="group/link inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md text-sm font-semibold text-primary-700 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              View Details
              <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </Link>
          </div>
        </div>
      </article>
    </li>
  );
}

/** Horizontally scrolling row of ticket-style coupons. */
export function CouponOffersSection({ offers, labels }: { offers: OfferItem[]; labels?: WebsiteOfferCategoryLabels }) {
  const reduceMotion = !!useReducedMotion();
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const start = track.scrollLeft <= 4;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    setEdges((current) => (current.start === start && current.end === end ? current : { start, end }));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure, offers.length]);

  if (offers.length === 0) return null;

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? track.clientWidth;
    track.scrollBy({ left: direction * (step + 16), behavior: reduceMotion ? "auto" : "smooth" });
  };
  const hasCodes = offers.some((offer) => offer.couponCode);

  return (
    <section aria-labelledby="coupon-offers-title">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="coupon-offers-title" className="flex items-center gap-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            <TicketPercent className="size-6 shrink-0 text-accent" aria-hidden />
            Offers &amp; Discounts
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {hasCodes ? "Copy a code and use it when you book." : "Handpicked savings for your next trip."}
          </p>
        </div>
        {!(edges.start && edges.end) ? (
          <div className="hidden shrink-0 gap-2 sm:flex">
            <button type="button" className={arrowClass} onClick={() => scroll(-1)} disabled={edges.start} aria-label="Previous coupons">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" className={arrowClass} onClick={() => scroll(1)} disabled={edges.end} aria-label="Next coupons">
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
      <ul
        ref={trackRef}
        onScroll={measure}
        className="no-scrollbar -mx-4 mt-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 py-4 sm:-mx-2 sm:scroll-px-2 sm:px-2"
      >
        {offers.map((offer, i) => (
          <CouponCard key={offer.id} offer={offer} tone={TONES[i % TONES.length]} labels={labels} />
        ))}
      </ul>
    </section>
  );
}
