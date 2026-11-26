"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, MessageCircle } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/home/section-heading";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/contact";
import { SHOWCASE_DESTINATIONS, type ShowcaseRegion } from "@/lib/home/showcase-destinations";
import styles from "./destination-showcase.module.css";

type Filter = "all" | ShowcaseRegion;

const AUTO_MS = 7000;

const TABS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "domestic", label: "Domestic" },
  { id: "international", label: "International" },
];

const countFor = (filter: Filter) =>
  filter === "all"
    ? SHOWCASE_DESTINATIONS.length
    : SHOWCASE_DESTINATIONS.filter((d) => d.region === filter).length;

const listFor = (filter: Filter) =>
  filter === "all" ? SHOWCASE_DESTINATIONS : SHOWCASE_DESTINATIONS.filter((d) => d.region === filter);

/** Ids whose photos may load now: the current one and its neighbours (so the crossfade never shows a gap). */
function nearby(list: typeof SHOWCASE_DESTINATIONS, index: number): string[] {
  const n = list.length;
  return [index, index + 1, index - 1].map((i) => list[(i + n) % n].id);
}

export function DestinationShowcase() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState<string[]>(() => nearby(listFor("all"), 0));
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);

  const list = listFor(filter);
  const current = list[active] ?? list[0];
  const paused = hovering || focused || tabHidden;
  const autoplay = !reduceMotion && !paused && list.length > 1;

  const select = (index: number, from = list) => {
    const n = from.length;
    const next = (index + n) % n;
    setActive(next);
    setVisited((v) => Array.from(new Set([...v, ...nearby(from, next)])));
  };

  const changeFilter = (next: Filter) => {
    if (next === filter) return;
    const nextList = listFor(next);
    setFilter(next);
    setActive(0);
    setVisited((v) => Array.from(new Set([...v, ...nearby(nextList, 0)])));
  };

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Autoplay; depending on `active` restarts the timer after any manual change.
  useEffect(() => {
    if (!autoplay) return;
    const id = window.setTimeout(() => select(active + 1), AUTO_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, active, filter]);

  // Keep the active thumbnail visible by scrolling the rail itself (never the page).
  useEffect(() => {
    const rail = railRef.current;
    const item = rail?.querySelector<HTMLElement>("[data-active='true']");
    if (!rail || !item) return;
    if (window.matchMedia("(min-width: 1024px)").matches) {
      rail.scrollTo({ top: item.offsetTop - rail.clientHeight / 2 + item.clientHeight / 2, behavior: "smooth" });
    } else {
      rail.scrollTo({ left: item.offsetLeft - rail.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
    }
  }, [active, filter]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") select(active + 1);
    if (e.key === "ArrowLeft") select(active - 1);
  };

  return (
    <Section className="relative isolate overflow-hidden">
      <Reveal>
        <SectionHeading
          eyebrow="Destinations worldwide"
          title="From the Himalayas to the Maldives"
          subtitle="Domestic getaways and international holidays, planned end to end by Tripime experts."
        />
      </Reveal>

      <div role="tablist" aria-label="Destination type" className="mt-5 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => changeFilter(tab.id)}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
              filter === tab.id
                ? "border-primary-600 bg-primary-600 text-white"
                : "border-neutral-200 bg-white text-ink hover:border-primary-300 hover:bg-primary-50",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular-nums",
                filter === tab.id ? "bg-white/20 text-white" : "bg-neutral-100 text-ink-muted",
              )}
            >
              {countFor(tab.id)}
            </span>
          </button>
        ))}
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured destinations"
        onKeyDown={onKeyDown}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
        className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_17rem]"
      >
        {/* Stage */}
        <div className="relative isolate h-[26rem] overflow-hidden rounded-2xl bg-primary-900 shadow-medium sm:h-[30rem] lg:h-[34rem]">
          {list.map((d, i) => {
            const isActive = i === active;
            return (
              <div
                key={d.id}
                aria-hidden
                className={cn("absolute inset-0", styles.layer, isActive && styles.layerActive)}
              >
                {visited.includes(d.id) && (
                  <Image
                    src={d.image}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 940px, (min-width: 1024px) 70vw, 100vw"                    className={cn("object-cover", isActive && styles.kenburns)}
                  />
                )}
              </div>
            );
          })}
          <div className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/20 to-ink/30" aria-hidden />
          <div className="absolute inset-0 bg-linear-to-r from-ink/55 via-transparent to-transparent" aria-hidden />

          {/* Info card */}
          <div
            key={`${filter}-${current.id}`}
            aria-live="polite"
            className="absolute inset-x-3 bottom-4 sm:inset-x-5 sm:bottom-6 lg:bottom-8 lg:left-8 lg:right-auto lg:max-w-[28rem]"
          >
            <div className="rounded-2xl border border-white/20 bg-ink/45 p-4 text-white backdrop-blur-md sm:p-5">
              <p className={cn("flex items-center gap-2 text-xs font-semibold", styles.rise)}>
                <span className="uppercase tracking-[0.14em] text-white/80">{current.country}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                    current.region === "domestic" ? "bg-accent text-white" : "bg-white/20 text-white",
                  )}
                >
                  {current.region === "domestic" ? "Domestic" : "International"}
                </span>
              </p>
              <h3 className={cn("mt-1.5 text-3xl font-bold leading-tight sm:text-4xl", styles.rise2)}>
                {current.name}
              </h3>
              <p className={cn("mt-1 text-sm leading-relaxed text-white/85", styles.rise2)}>{current.tagline}</p>

              <ul className={cn("mt-3 flex flex-wrap gap-1.5", styles.rise3)} aria-label="Famous places">
                {current.places.map((place) => (
                  <li
                    key={place}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium"
                  >
                    <MapPin className="size-3 shrink-0" aria-hidden />
                    {place}
                  </li>
                ))}
              </ul>

              <div className={cn("mt-4 flex flex-wrap items-center gap-x-4 gap-y-2", styles.rise4)}>
                <div className="mr-auto">
                  {current.startingPrice ? (
                    <>
                      <p className="text-[11px] text-white/70">Starting from</p>
                      <p className="text-lg font-bold leading-none tabular-nums">{current.startingPrice}</p>
                    </>
                  ) : (
                    <p className="text-sm font-semibold">Price on request</p>
                  )}
                </div>
                <a
                  href={whatsappLink(`Hi Tripime, I'd like to plan a trip to ${current.name}.`)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Plan a ${current.name} trip on WhatsApp`}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-white/40 transition hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <MessageCircle className="size-4" aria-hidden />
                </a>
                <Link
                  href={current.href}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-ink transition hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  View packages
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>

          {/* Controls, top-right */}
          <div className="absolute right-3 top-3 z-10 flex items-center gap-2 sm:right-5 sm:top-5">
            <span className="rounded-full bg-ink/50 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
              {String(active + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => select(active - 1)}
              aria-label="Previous destination"
              className="flex size-10 items-center justify-center rounded-full bg-white/90 text-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => select(active + 1)}
              aria-label="Next destination"
              className="flex size-10 items-center justify-center rounded-full bg-white/90 text-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>

          {/* Autoplay progress */}
          {!reduceMotion && list.length > 1 && (
            <div className="absolute inset-x-0 bottom-0 z-10 h-[3px] bg-white/20" aria-hidden>
              <div
                key={`${filter}-${active}`}
                className={cn("h-full bg-white", styles.progress, paused && styles.paused)}
                style={{ "--dur": `${AUTO_MS}ms` } as CSSProperties}
              />
            </div>
          )}
        </div>

        {/* Rail: vertical list on desktop, swipeable strip on mobile */}
        <div
          ref={railRef}
          className={cn(
            "flex gap-2 overflow-x-auto pb-1 lg:h-[34rem] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1",
            "snap-x snap-mandatory lg:snap-none",
            styles.rail,
          )}
        >
          {list.map((d, i) => {
            const isActive = i === active;
            return (
              <button
                key={d.id}
                type="button"
                data-active={isActive}
                onClick={() => select(i)}
                aria-label={`Show ${d.name}, ${d.country}`}
                aria-current={isActive}
                className={cn(
                  "flex w-52 shrink-0 snap-start items-center gap-3 rounded-xl border p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 lg:w-full",
                  isActive
                    ? "border-primary-500 bg-primary-50 shadow-xs"
                    : "border-neutral-200 bg-white hover:border-primary-300 hover:bg-neutral-50",
                )}
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                  <Image src={d.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink">{d.name}</span>
                  <span className="block truncate text-xs text-ink-muted">{d.country}</span>
                  <span className="block truncate text-[11px] font-semibold text-primary-700">
                    {d.startingPrice ? `from ${d.startingPrice}` : "Price on request"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
