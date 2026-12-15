"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";
import { PROMO_SLIDES } from "@/lib/home/home-collections";

const ROTATE_MS = 6500;

/** Rotating promo banner: copy on the left, three photos in Mughal-arch frames on the right. */
export function PromoBannerCarousel() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = PROMO_SLIDES[index];

  const go = (step: 1 | -1) =>
    setIndex((i) => (i + step + PROMO_SLIDES.length) % PROMO_SLIDES.length);

  useEffect(() => {
    if (reduceMotion || paused) return;
    const id = window.setTimeout(
      () => setIndex((i) => (i + 1) % PROMO_SLIDES.length),
      ROTATE_MS,
    );
    return () => window.clearTimeout(id);
  }, [index, paused, reduceMotion]);

  return (
    <section className="bg-white pb-10 sm:pb-14" aria-roledescription="carousel" aria-label="Featured offers">
      {/* Pointed (Mughal) arch used to frame the photos. */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id="tp-mughal-arch" clipPathUnits="objectBoundingBox">
          <path d="M0,1 V0.34 C0,0.22 0.3,0.14 0.5,0 C0.7,0.14 1,0.22 1,0.34 V1 Z" />
        </clipPath>
      </svg>

      <Container>
        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border border-neutral-100 bg-linear-to-r shadow-medium transition-colors duration-700",
            slide.theme.bg,
          )}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.id}
              initial={reduceMotion ? false : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -40 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              drag={reduceMotion ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(1);
                else if (info.offset.x > 60) go(-1);
              }}
              className="grid cursor-grab items-center gap-6 px-5 py-6 active:cursor-grabbing sm:px-10 md:grid-cols-[1fr_1.15fr] md:gap-8 md:px-16 md:py-8"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${PROMO_SLIDES.length}: ${slide.title}`}
            >
              <div className="order-2 text-center md:order-1 md:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                  {slide.eyebrow}
                </p>
                <h3
                  className={cn(
                    "mt-1.5 font-serif text-3xl uppercase leading-tight tracking-wide sm:text-4xl",
                    slide.theme.ink,
                  )}
                >
                  {slide.title}
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted md:mx-0">
                  {slide.body}
                </p>
                <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
                  <Link
                    href={slide.href}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold uppercase tracking-wide text-white shadow-medium transition",
                      slide.theme.button,
                    )}
                  >
                    {slide.cta}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-ink">
                    <MapPin className="size-4 text-accent" aria-hidden />
                    {slide.place}
                  </span>
                </div>
              </div>

              <div className="order-1 flex items-end justify-center gap-2 sm:gap-3 md:order-2">
                {slide.photos.map((photo, i) => (
                  <div
                    key={photo.image}
                    className={cn(
                      "relative w-1/3 max-w-40 overflow-hidden",
                      i === 1 ? "aspect-[3/4.4]" : "aspect-[3/4]",
                    )}
                    style={{ clipPath: "url(#tp-mughal-arch)" }}
                  >
                    <Image
                      src={photo.image}
                      alt={photo.alt}
                      fill
                      draggable={false}
                      sizes="(max-width: 768px) 30vw, 160px"
                      className="pointer-events-none object-cover"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            aria-label="Previous offer"
            onClick={() => go(-1)}
            className="absolute left-2 top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary-600 shadow-medium transition hover:scale-105 sm:flex"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next offer"
            onClick={() => go(1)}
            className="absolute right-2 top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary-600 shadow-medium transition hover:scale-105 sm:flex"
          >
            <ArrowRight className="size-5" aria-hidden />
          </button>

          <div className="flex justify-center gap-1.5 pb-4">
            {PROMO_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show offer ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className="flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-300",
                    i === index ? "w-6 bg-ink" : "w-1.5 bg-ink/25",
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
