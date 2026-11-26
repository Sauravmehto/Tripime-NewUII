"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, MessageCircle } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Section } from "@/components/layout/section";
import { Atmosphere } from "@/components/home/section-atmosphere";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/home/section-heading";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/contact";
import { SHOWCASE_DESTINATIONS } from "@/lib/home/showcase-destinations";
import styles from "./trending-slider.module.css";

const SLIDES = SHOWCASE_DESTINATIONS;
const COUNT = SLIDES.length;
const AUTO_MS = 6000;
const SWIPE_PX = 50;

/** Where slide `i` sits relative to the active one. Drives the CSS positions via data-offset. */
function offsetOf(i: number, active: number): string {
  const d = (i - active + COUNT) % COUNT;
  if (d <= 4) return String(d);
  if (d === COUNT - 1) return "prev";
  return "far";
}

export function TrendingHolidayPackages() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const drag = useRef({ x: 0, moved: false, down: false });

  const paused = hovering || focused || tabHidden;
  const autoplay = !reduceMotion && !paused;

  const go = (index: number) => setActive(((index % COUNT) + COUNT) % COUNT);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Auto-advance. Depending on `active` restarts the timer after any manual change.
  useEffect(() => {
    if (!autoplay) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % COUNT), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [autoplay, active]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(active + 1);
    if (e.key === "ArrowLeft") go(active - 1);
  };

  // Swipe or drag sideways to change slide; a drag never counts as a click on a card.
  const onPointerDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, moved: false, down: true };
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > SWIPE_PX) {
      d.moved = true;
      go(active + (dx < 0 ? 1 : -1));
    }
  };

  return (
    <Section className="relative isolate overflow-hidden tp-grad-trending">
      <Atmosphere variant="glow" />
      <Reveal>
        <SectionHeading
          eyebrow="Trending holiday packages"
          title="Handpicked journeys travelers are booking now"
          subtitle="Domestic escapes and international holidays our travellers love, with transparent starting prices."
        />
      </Reveal>

      <div id="all-packages" className="mt-6">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Trending holiday destinations"
          className={styles.stage}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
          }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          {SLIDES.map((s, i) => {
            const offset = offsetOf(i, active);
            const isActive = offset === "0";
            const isUpcoming = ["1", "2", "3", "4"].includes(offset);
            // Only the slides that are visible or about to be get a photo; the rest load when they get close.
            const showImage = isActive || isUpcoming || offset === "prev";
            return (
              <div
                key={s.id}
                data-offset={offset}
                className={styles.item}
                role={isUpcoming ? "button" : undefined}
                tabIndex={isUpcoming ? 0 : -1}
                aria-label={isUpcoming ? `Show ${s.name}, ${s.country}` : undefined}
                aria-hidden={isActive ? undefined : !isUpcoming}
                onClick={() => {
                  if (isUpcoming && !drag.current.moved) go(i);
                }}
                onKeyDown={(e) => {
                  if (isUpcoming && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    go(i);
                  }
                }}
              >
                {showImage && (
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes={isActive || offset === "1" || offset === "prev" ? "(min-width: 1280px) 1216px, 100vw" : "200px"}                    className={styles.photo}
                    draggable={false}
                  />
                )}
                <div className={styles.shade} aria-hidden />
                <div className={styles.shadeLeft} aria-hidden />

                {/* label on the small upcoming cards */}
                <div className={styles.label} aria-hidden>
                  <span className={styles.labelName}>{s.name}</span>
                  <span className={styles.labelSub}>{s.country}</span>
                </div>

                {/* full content on the active slide */}
                <div className={styles.content}>
                  <p className={cn("flex flex-wrap items-center gap-2 text-xs font-semibold", styles.rise1)}>
                    <span className="uppercase tracking-[0.16em] text-white/85">{s.country}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                        s.region === "domestic" ? "bg-accent text-white" : "bg-white/20 text-white",
                      )}
                    >
                      {s.region === "domestic" ? "Domestic" : "International"}
                    </span>
                  </p>
                  <h3 className={cn(styles.name, "mt-2", styles.rise2)}>{s.name}</h3>
                  <p className={cn("mt-2 max-w-md text-sm leading-relaxed text-white/90 sm:text-base", styles.rise3)}>
                    {s.tagline}
                  </p>
                  <ul className={cn("mt-3 flex flex-wrap gap-1.5", styles.rise4)} aria-label="Famous places">
                    {s.places.slice(0, 3).map((place) => (
                      <li
                        key={place}
                        className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm"
                      >
                        <MapPin className="size-3 shrink-0" aria-hidden />
                        {place}
                      </li>
                    ))}
                  </ul>
                  <div className={cn("mt-4 flex flex-wrap items-center gap-x-4 gap-y-2", styles.rise5)}>
                    <div className="mr-1">
                      {s.startingPrice ? (
                        <>
                          <p className="text-[11px] text-white/75">Starting from</p>
                          <p className="text-lg font-bold leading-none tabular-nums">{s.startingPrice}</p>
                        </>
                      ) : (
                        <p className="text-sm font-semibold">Price on request</p>
                      )}
                    </div>
                    <Link
                      href={s.href}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-ink transition hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      View packages
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                    <a
                      href={whatsappLink(`Hi Tripime, I'd like to plan a trip to ${s.name}.`)}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={isActive ? 0 : -1}
                      aria-label={`Plan a ${s.name} trip on WhatsApp`}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/50 transition hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <MessageCircle className="size-4" aria-hidden />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}

          <div className={styles.controls}>
            <span className="mr-1 rounded-full bg-ink/50 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
              {String(active + 1).padStart(2, "0")} / {String(COUNT).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous destination"
              className="flex size-10 items-center justify-center rounded-full bg-white/90 text-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next destination"
              className="flex size-10 items-center justify-center rounded-full bg-white/90 text-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>

          {!reduceMotion && (
            <div className={styles.progress} aria-hidden>
              <div
                key={active}
                className={cn(styles.progressBar, paused && styles.paused)}
                style={{ "--dur": `${AUTO_MS}ms` } as CSSProperties}
              />
            </div>
          )}
        </div>
      </div>

      <Reveal className="mt-6" delayMs={100}>
        <Link
          href="/packages"
          className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-4 text-sm font-semibold text-primary-700 transition hover:border-primary-300 hover:bg-primary-50"
        >
          View all holiday packages
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Reveal>
    </Section>
  );
}
