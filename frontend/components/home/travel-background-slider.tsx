"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { cn } from "@/lib/cn";
import type { TrendingTrip } from "@/lib/home/home-data";

interface TravelBackgroundSliderProps {
  slides: TrendingTrip[];
  /** Current slide, shared with the hero's 3D carousel so both always show the same trip. */
  index: number;
  onChange: (index: number) => void;
  /** True while the hero's auto-rotate is paused; the progress bar pauses with it. */
  paused: boolean;
  /** The hero's auto-rotate interval, so the progress bar fills in step with it. */
  rotateMs: number;
  reduceMotion: boolean;
}

const HIDDEN_CLIP = "inset(100% 0% 0% 0%)";
const SHOWN_CLIP = "inset(0% 0% 0% 0%)";
const GONE_CLIP = "inset(0% 0% 100% 0%)";

/**
 * Full-bleed hero background that follows the trending carousel: the same destination
 * photo, cross-faded by GSAP with a slow push-in and a clip-path caption reveal.
 * GSAP only touches styles on refs; React never re-renders those styles, so they don't fight.
 */
export function TravelBackgroundSlider({
  slides,
  index,
  onChange,
  paused,
  rotateMs,
  reduceMotion,
}: TravelBackgroundSliderProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ctxRef = useRef<gsap.Context | null>(null);
  const prevIndex = useRef(index);
  const barTween = useRef<gsap.core.Tween | null>(null);

  const lines = (i: number) => captionRefs.current[i]?.querySelectorAll("[data-line]") ?? [];

  // Set up the GSAP context and the initial state once.
  useEffect(() => {
    const ctx = gsap.context(() => {
      const start = prevIndex.current;
      layerRefs.current.forEach((el, i) =>
        gsap.set(el, { autoAlpha: i === start ? 1 : 0, zIndex: i === start ? 2 : 1, scale: 1 }),
      );
      captionRefs.current.forEach((_, i) =>
        gsap.set(lines(i), { clipPath: i === start ? SHOWN_CLIP : HIDDEN_CLIP, yPercent: 0 }),
      );
      gsap.set(barRefs.current, { scaleX: 0, transformOrigin: "left center" });
    }, rootRef);
    ctxRef.current = ctx;
    return () => {
      barTween.current = null;
      ctx.revert();
      ctxRef.current = null;
    };
  }, []);

  // Animate from the previous slide to the new one whenever the shared index changes.
  useEffect(() => {
    const prev = prevIndex.current;
    if (prev === index) return;
    prevIndex.current = index;
    const ctx = ctxRef.current;
    if (!ctx) return;
    const layers = layerRefs.current;

    ctx.add(() => {
      gsap.killTweensOf([layers[prev], layers[index], lines(prev), lines(index)].filter(Boolean));
      if (reduceMotion) {
        layers.forEach((el, i) => gsap.set(el, { autoAlpha: i === index ? 1 : 0, zIndex: i === index ? 2 : 1, scale: 1 }));
        captionRefs.current.forEach((_, i) => gsap.set(lines(i), { clipPath: i === index ? SHOWN_CLIP : HIDDEN_CLIP, yPercent: 0 }));
        return;
      }
      layers.forEach((el, i) => {
        if (i !== prev && i !== index) gsap.set(el, { autoAlpha: 0, zIndex: 0 });
      });
      gsap
        .timeline({ onComplete: () => gsap.set(layers[prev] ?? [], { autoAlpha: 0 }) })
        .set(layers[prev] ?? [], { zIndex: 1 })
        .set(layers[index] ?? [], { zIndex: 2, autoAlpha: 0, scale: 1.08 })
        .to(lines(prev), { clipPath: GONE_CLIP, yPercent: -25, duration: 0.55, ease: "power3.in", stagger: 0.05 }, 0)
        .to(layers[index] ?? [], { autoAlpha: 1, duration: 1.4, ease: "power2.inOut" }, 0.1)
        .to(layers[index] ?? [], { scale: 1, duration: rotateMs / 1000 + 1.5, ease: "power1.out" }, 0.1)
        .fromTo(
          lines(index),
          { clipPath: HIDDEN_CLIP, yPercent: 40 },
          { clipPath: SHOWN_CLIP, yPercent: 0, duration: 0.85, ease: "power3.out", stagger: 0.08 },
          0.55,
        );
    });
  }, [index, reduceMotion, rotateMs]);

  // Progress bar: fills over the hero's rotate interval, pauses with it, restarts on resume.
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.add(() => {
      const bars = barRefs.current;
      const active = bars[index];
      bars.forEach((el, i) => i !== index && el && gsap.set(el, { scaleX: 0 }));
      if (!active) return;
      if (reduceMotion) {
        barTween.current?.kill();
        gsap.set(active, { scaleX: 1 });
        return;
      }
      if (paused) {
        if (barTween.current && barTween.current.targets()[0] === active) barTween.current.pause();
        else gsap.set(active, { scaleX: 0 });
        return;
      }
      barTween.current?.kill();
      barTween.current = gsap.fromTo(active, { scaleX: 0 }, { scaleX: 1, duration: rotateMs / 1000, ease: "none" });
    });
  }, [index, paused, reduceMotion, rotateMs]);

  return (
    <div ref={rootRef} className="absolute inset-0 z-0 overflow-hidden">
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          aria-hidden
          className={cn("absolute inset-0 will-change-[opacity,transform]", i === index ? "opacity-100" : "opacity-0")}
        >
          <Image
            src={slide.image}
            alt=""
            fill
            sizes="100vw"
            preload={i === 0}
            loading="eager"
            fetchPriority={i === 0 ? "high" : "low"}
            className="object-cover"
          />
        </div>
      ))}

      {/* Readability: darker on the content side and at the bottom */}
      <div className="absolute inset-0 z-[3] bg-linear-to-r from-primary-900/90 via-primary-900/55 to-primary-900/20" aria-hidden />
      <div className="absolute inset-0 z-[3] bg-linear-to-t from-ink/70 via-transparent to-ink/30" aria-hidden />

      {/* Destination caption, bottom-right on desktop */}
      <div className="pointer-events-none absolute bottom-7 right-8 z-[4] hidden text-right lg:block">
        <div className="relative h-36 w-[24rem]">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              aria-hidden={i !== index}
              className="absolute inset-x-0 bottom-0 flex flex-col items-end"
            >
              <p
                data-line
                className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/70"
                style={{ clipPath: i === index ? SHOWN_CLIP : HIDDEN_CLIP }}
              >
                {slide.country}
              </p>
              <p
                data-line
                className="mt-1 font-serif text-4xl italic leading-tight text-white drop-shadow-[0_2px_10px_rgb(0_0_0/0.45)]"
                style={{ clipPath: i === index ? SHOWN_CLIP : HIDDEN_CLIP }}
              >
                {slide.destination}
              </p>
              <p
                data-line
                className="mt-1 text-xs font-medium text-white/80"
                style={{ clipPath: i === index ? SHOWN_CLIP : HIDDEN_CLIP }}
              >
                {slide.duration} · from {slide.price}
              </p>
              <div data-line className="mt-2.5 py-0.5" style={{ clipPath: i === index ? SHOWN_CLIP : HIDDEN_CLIP }}>
                <Link
                  href={slide.href}
                  tabIndex={i === index ? 0 : -1}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Explore {slide.destination} packages
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress bars, synced with the carousel; click to jump */}
      <div className="absolute bottom-5 left-1/2 z-[5] flex -translate-x-1/2 gap-1.5 sm:bottom-7">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => onChange(i)}
            aria-label={`Show ${slide.destination}`}
            aria-current={i === index}
            className="group relative flex h-6 w-8 items-center focus-visible:outline-none sm:w-10"
          >
            <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/30 group-hover:bg-white/50 group-focus-visible:ring-2 group-focus-visible:ring-white">
              <span
                ref={(el) => {
                  barRefs.current[i] = el;
                }}
                className="absolute inset-0 origin-left scale-x-0 rounded-full bg-white"
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
