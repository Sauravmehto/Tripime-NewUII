"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Gift, Plane } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";
import { FESTIVE_PACKAGES } from "@/lib/home/home-collections";
import styles from "./festive.module.css";

/** Fixed, index-based flake layout so server and client render the same markup. */
const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 8 + ((i * 7) % 9),
  duration: 9 + ((i * 5) % 8),
  delay: -((i * 13) % 17),
  drift: ((i % 5) - 2) * 18,
}));

function Ornament({ className, color, line }: { className: string; color: string; line: string }) {
  return (
    <div className={cn("pointer-events-none absolute top-0 flex flex-col items-center", styles.ornament, className)} aria-hidden>
      <span className={cn("w-px bg-white/50", line)} />
      <span className="h-1.5 w-2 rounded-sm bg-amber-300" />
      <span
        className={cn("size-6 rounded-full shadow-[inset_-3px_-4px_0_rgb(0_0_0/0.18)] sm:size-8", color)}
      />
    </div>
  );
}

/** "Christmas & New Year" carousel: the card nearest the centre is enlarged. */
export function FestivePackages() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(Math.floor(FESTIVE_PACKAGES.length / 2));
  const [isPaused, setIsPaused] = useState(false);
  const frame = useRef(0);

  const centreOf = useCallback((i: number) => {
    const track = trackRef.current;
    const card = track?.children[i] as HTMLElement | undefined;
    if (!track || !card) return 0;
    return card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
  }, []);

  const scrollToCard = useCallback(
    (i: number, behavior: ScrollBehavior = "smooth") => {
      const clamped = Math.max(0, Math.min(FESTIVE_PACKAGES.length - 1, i));
      trackRef.current?.scrollTo({ left: centreOf(clamped), behavior });
    },
    [centreOf],
  );

  // Open on the middle card.
  useEffect(() => {
    scrollToCard(Math.floor(FESTIVE_PACKAGES.length / 2), "instant");
  }, [scrollToCard]);

  function onScroll() {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track) return;
      let best = 0;
      let bestDistance = Infinity;
      for (let i = 0; i < FESTIVE_PACKAGES.length; i++) {
        const d = Math.abs(centreOf(i) - track.scrollLeft);
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      }
      setActive(best);
    });
  }

  // Auto-advance carousel for festive ambience; pause on user interaction and reduced-motion setups.
  useEffect(() => {
    if (isPaused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActive((current) => {
        const next = (current + 1) % FESTIVE_PACKAGES.length;
        scrollToCard(next);
        return next;
      });
    }, 3200);

    return () => window.clearInterval(timer);
  }, [isPaused, scrollToCard]);

  return (
    <section className="py-8 sm:py-14" aria-labelledby="festive-title">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-2xl bg-linear-to-b from-[#1d3f9e] via-[#18348a] to-[#132a73] pb-14 pt-8 shadow-elevated sm:rounded-3xl sm:pb-16 sm:pt-12">
            {/* Snowfall */}
            <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
              {FLAKES.map((f, i) => (
                <span
                  key={i}
                  className={styles.flake}
                  style={
                    {
                      left: `${f.left}%`,
                      fontSize: f.size,
                      animationDuration: `${f.duration}s`,
                      animationDelay: `${f.delay}s`,
                      "--drift": `${f.drift}px`,
                    } as CSSProperties
                  }
                >
                  ❄
                </span>
              ))}
              <div className="absolute -left-20 top-10 size-64 rounded-full bg-sky-400/20 blur-3xl" />
              <div className="absolute -right-16 bottom-10 size-72 rounded-full bg-fuchsia-400/10 blur-3xl" />
            </div>

            <div className="hidden sm:block">
              <Ornament className="left-[5%]" color="bg-red-500" line="h-10 sm:h-14" />
              <Ornament className="left-[10%] [animation-delay:-1.2s]" color="bg-amber-400" line="h-6 sm:h-9" />
              <Ornament className="right-[10%] [animation-delay:-0.6s]" color="bg-red-500" line="h-7 sm:h-10" />
              <Ornament className="right-[5%] [animation-delay:-1.8s]" color="bg-sky-400" line="h-12 sm:h-16" />
            </div>

            <div className="px-3 text-center sm:px-4">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-sky-100 ring-1 ring-white/20 backdrop-blur sm:px-3 sm:text-[11px] sm:tracking-[0.18em]">
                <Plane className="size-3.5" aria-hidden /> Festive season 2026
              </p>
              <h2
                id="festive-title"
                className="mt-4 px-2 text-[clamp(1.25rem,6vw,1.75rem)] font-black italic leading-[1.05] tracking-[-0.01em] text-white drop-shadow-[0_3px_0_rgb(127_29_29/0.6)] sm:px-1 sm:text-[clamp(1.5rem,7vw,2.35rem)]"
              >
                <span className={styles.shimmer}>Christmas</span>{" "}
                <span className="text-red-400">&amp;</span>{" "}
                <span className={styles.shimmer}>New Year</span>
              </h2>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-medium sm:px-3 sm:text-sm">
                <Gift className="size-4" aria-hidden /> Travel packages
              </p>
            </div>

            <div className="relative mt-5 sm:mt-6">
              <div
                ref={trackRef}
                onScroll={onScroll}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onFocusCapture={() => setIsPaused(true)}
                onBlurCapture={() => setIsPaused(false)}
                onTouchStart={() => setIsPaused(true)}
                onTouchEnd={() => setIsPaused(false)}
                role="region"
                aria-label="Christmas and New Year packages"
                className="no-scrollbar flex snap-x snap-mandatory items-center gap-2.5 overflow-x-auto px-4 py-7 sm:gap-4 sm:px-[calc(50%-5rem)] sm:py-8 lg:px-[calc(50%-5.5rem)]"
              >
                {FESTIVE_PACKAGES.map((pkg, i) => {
                  const isActive = i === active;
                  return (
                    <Link
                      key={pkg.id}
                      href={pkg.href}
                      onFocus={() => scrollToCard(i)}
                      className={cn(
                        "relative aspect-[3/4] w-32 shrink-0 snap-center overflow-hidden rounded-xl border-2 transition-all duration-500 sm:w-40 lg:w-44",
                        isActive
                          ? "z-10 scale-[1.08] border-white shadow-[0_18px_40px_-10px_rgb(0_0_0/0.6)] sm:scale-[1.15]"
                          : "scale-95 border-white/40 opacity-85 hover:opacity-100",
                      )}
                    >
                      <Image
                        src={pkg.image}
                        alt={pkg.alt}
                        fill
                        sizes="(max-width: 640px) 160px, 200px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#0c1f5c]/95 via-[#0c1f5c]/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-2.5 text-white sm:p-3">
                        <p className="text-xs font-bold leading-tight sm:text-base">{pkg.name}</p>
                        <p className="mt-0.5 text-[10px] text-white/75">Starting from</p>
                        <p className="text-xs font-extrabold sm:text-base">{pkg.price}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Previous package"
                onClick={() => {
                  setIsPaused(true);
                  scrollToCard(active - 1);
                }}
                disabled={active === 0}
                className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary-800 shadow-elevated transition hover:scale-105 disabled:opacity-40 sm:flex"
              >
                <ArrowLeft className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next package"
                onClick={() => {
                  setIsPaused(true);
                  scrollToCard(active + 1);
                }}
                disabled={active === FESTIVE_PACKAGES.length - 1}
                className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary-800 shadow-elevated transition hover:scale-105 disabled:opacity-40 sm:flex"
              >
                <ArrowRight className="size-5" aria-hidden />
              </button>

              <div className="mt-1 flex items-center justify-center gap-1.5 pb-2">
                {FESTIVE_PACKAGES.map((pkg, i) => (
                  <button
                    key={pkg.id}
                    type="button"
                    aria-label={`Go to ${pkg.name}`}
                    aria-current={i === active}
                    onClick={() => {
                      setIsPaused(true);
                      scrollToCard(i);
                    }}
                    className="flex size-11 items-center justify-center"
                  >
                    <span
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        i === active ? "w-6 bg-white" : "w-2 bg-white/45 hover:bg-white/75",
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Snowdrift along the bottom edge */}
            <svg
              className="absolute inset-x-0 bottom-0 h-14 w-full text-white sm:h-16"
              viewBox="0 0 1200 80"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path
                d="M0,40 C150,10 300,70 450,40 C600,10 750,65 900,38 C1020,15 1110,45 1200,30 L1200,80 L0,80 Z"
                fill="currentColor"
                opacity="0.35"
              />
              <path
                d="M0,55 C180,30 320,80 520,55 C700,32 860,78 1040,52 C1110,42 1160,50 1200,48 L1200,80 L0,80 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
