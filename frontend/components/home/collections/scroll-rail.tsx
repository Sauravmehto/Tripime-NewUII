"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Horizontal rail: native swipe and scroll-snap on touch, arrow buttons from `md` up.
 * Arrows hide themselves at either end, and edge fades hint that there is more to scroll.
 */
export function ScrollRail({
  children,
  label,
  className,
  trackClassName,
  tone = "light",
}: {
  children: ReactNode;
  /** Accessible name for the scroll region. */
  label: string;
  className?: string;
  trackClassName?: string;
  /** "dark" for rails sitting on a dark panel. */
  tone?: "light" | "dark";
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update, children]);

  function scroll(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  }

  const arrow =
    tone === "dark"
      ? "bg-white text-primary-800 shadow-elevated hover:bg-primary-50"
      : "border border-neutral-200 bg-white text-ink shadow-medium hover:border-primary-300 hover:text-primary-700";

  return (
    <div className={cn("group/rail relative", className)}>
      <div
        ref={trackRef}
        onScroll={update}
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn(
          "no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 sm:gap-4",
          "touch-pan-x overscroll-x-contain [-webkit-overflow-scrolling:touch]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 rounded-lg",
          trackClassName,
        )}
      >
        {children}
      </div>

      <button
        type="button"
        aria-label="Scroll left"
        onClick={() => scroll(-1)}
        tabIndex={canPrev ? 0 : -1}
        className={cn(
          "absolute left-0 top-1/2 z-10 hidden size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition md:flex",
          arrow,
          canPrev ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Scroll right"
        onClick={() => scroll(1)}
        tabIndex={canNext ? 0 : -1}
        className={cn(
          "absolute right-0 top-1/2 z-10 hidden size-10 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition md:flex",
          arrow,
          canNext ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </div>
  );
}
