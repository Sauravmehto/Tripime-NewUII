"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OfferCard } from "@/components/offers/offer-card";
import { cn } from "@/lib/cn";
import type { OfferItem } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels } from "@/types";

const arrowClass =
  "flex size-11 items-center justify-center rounded-full border border-neutral-300 bg-white text-ink shadow-xs transition hover:border-primary-300 hover:bg-primary-50 active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:border-neutral-300 disabled:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500";

const MAX_DOTS = 8;

/** Scroll positions of each "page" of slides, from the real layout, so it works at any slides-per-view. */
function pageStops(track: HTMLDivElement): number[] {
  const slides = Array.from(track.children) as HTMLElement[];
  if (slides.length === 0) return [0];
  const first = slides[0].offsetLeft;
  const step = slides.length > 1 ? slides[1].offsetLeft - first : slides[0].offsetWidth;
  // round, not floor: the track's own padding makes 3 slides a few pixels wider than clientWidth
  const perView = Math.max(1, Math.round(track.clientWidth / Math.max(1, step)));
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  const stops: number[] = [];
  for (let i = 0; i < slides.length; i += perView) {
    const stop = Math.min(max, slides[i].offsetLeft - first);
    if (stops.length === 0 || stop - stops[stops.length - 1] > 2) stops.push(stop);
  }
  return stops;
}

/** Native scroll-snap carousel: swipe, arrows, dots and arrow keys. It never moves on its own. */
export function OffersCarousel({
  offers,
  header,
  labels,
}: {
  offers: OfferItem[];
  header: ReactNode;
  labels?: WebsiteOfferCategoryLabels;
}) {
  const reduceMotion = !!useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [stops, setStops] = useState<number[]>([0]);
  const [page, setPage] = useState(0);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const next = pageStops(track);
    const nearest = next.reduce(
      (best, stop, i) => (Math.abs(stop - track.scrollLeft) < Math.abs(next[best] - track.scrollLeft) ? i : best),
      0,
    );
    setStops((current) => (current.join() === next.join() ? current : next));
    setPage(nearest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure); // also fires once on observe
    observer.observe(track);
    track.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, [measure, offers.length]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.max(0, Math.min(stops.length - 1, index));
    track.scrollTo({ left: stops[target], behavior: reduceMotion ? "auto" : "smooth" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return; // leave keys alone while a control inside a card has focus
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(page + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(page - 1);
    }
  };

  const paged = stops.length > 1;

  return (
    <section aria-roledescription="carousel" aria-label="Offers">
      <div className="flex flex-wrap items-end justify-between gap-3">
        {header}
        {paged ? (
          <div className="hidden gap-2 sm:flex">
            <button type="button" className={arrowClass} onClick={() => goTo(page - 1)} disabled={page === 0} aria-label="Previous offers">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              className={arrowClass}
              onClick={() => goTo(page + 1)}
              disabled={page >= stops.length - 1}
              aria-label="Next offers"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="Offer slides. Use the left and right arrow keys to browse."
        // vertical padding leaves room for the cards' hover lift and shadow inside the scroll box
        className="no-scrollbar relative -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-1 px-1 pb-4 pt-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        {offers.map((offer, i) => (
          <div
            key={offer.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${offers.length}`}
            className="shrink-0 basis-[86%] snap-start sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
          >
            <OfferCard offer={offer} labels={labels} />
          </div>
        ))}
      </div>

      {/* past MAX_DOTS (many offers on a phone) a row of dots would overflow, so show a counter instead */}
      {paged && stops.length > MAX_DOTS ? (
        <p className="py-3 text-center text-sm font-semibold tabular-nums text-ink-muted" aria-live="polite">
          {page + 1} / {stops.length}
        </p>
      ) : paged ? (
        <div className="flex justify-center">
          {stops.map((stop, i) => (
            <button
              key={stop}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to page ${i + 1} of ${stops.length}`}
              aria-current={i === page}
              className="group/dot flex h-11 min-w-7 items-center justify-center px-1 focus-visible:outline-none"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-300 group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-primary-500 group-focus-visible/dot:ring-offset-2 motion-reduce:transition-none",
                  i === page ? "w-6 bg-primary-700" : "w-2 bg-neutral-300 group-hover/dot:bg-neutral-400",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
