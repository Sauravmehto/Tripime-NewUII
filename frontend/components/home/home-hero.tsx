"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, MessageCircle, ShieldCheck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/contact";
import { TRENDING_TRIPS } from "@/lib/home/home-data";
import { HeroVoyageSlider } from "./hero-voyage-slider";
import { SmartTravelSearch } from "./smart-travel-search";
import { TravelBackgroundSlider } from "./travel-background-slider";

const HERO_SLIDES = TRENDING_TRIPS.slice(0, 5);
const ROTATE_MS = 5500;

export function HomeHero() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  // Pause rotation while the carousel is hovered, while the visitor is using the search, or in a hidden tab.
  const paused = hovering || focused || tabHidden;

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Depending on `index` restarts the timer after a manual slide change.
  useEffect(() => {
    if (reduceMotion || paused || HERO_SLIDES.length < 2) return;
    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, ROTATE_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, reduceMotion]);

  const fade = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      className="relative z-10 isolate overflow-x-clip"
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <TravelBackgroundSlider
        slides={HERO_SLIDES}
        index={index}
        onChange={setIndex}
        paused={paused}
        rotateMs={ROTATE_MS}
        reduceMotion={!!reduceMotion}
      />

      {/* pointer-events pass through the empty grid area so the background's progress controls stay clickable */}
      <Container className="pointer-events-none relative grid items-center gap-8 pb-16 pt-9 sm:pb-20 sm:pt-12 lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_auto] lg:pb-20 lg:pt-16 [&>*]:pointer-events-auto">
        <div className="min-w-0">
          <div className="max-w-xl lg:max-w-2xl">
            <motion.p
              {...fade(0.05)}
              className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 lg:block"
            >
              Tripime
            </motion.p>
            <motion.h1
              {...fade(0.1)}
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl lg:leading-[1.1]"
            >
              <span>Discover More. Travel Better. Experience Everything.</span>
            </motion.h1>
            <motion.p
              {...fade(0.16)}
              className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-[0.95rem]"
            >
              Explore extraordinary destinations, thoughtfully curated holidays and unforgettable travel
              experiences.
            </motion.p>
          </div>

          <motion.div {...fade(0.24)} className="relative z-30 mt-3 w-full max-w-2xl lg:mt-5">
            <SmartTravelSearch />
          </motion.div>

          <motion.div
            {...fade(0.32)}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <a
              href={whatsappLink("Hi Tripime, help me plan a trip.")}
              target="_blank"
              rel="noreferrer"
              className="hidden lg:block"
            >
              <Button variant="accent" size="lg">
                <MessageCircle className="size-4" aria-hidden />
                WhatsApp an expert
              </Button>
            </a>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75">
              <ShieldCheck className="size-3.5 shrink-0 text-accent" aria-hidden />
              Real experts · Transparent pricing · Call or WhatsApp
            </p>
          </motion.div>

          <motion.a
            href="#destinations"
            {...fade(0.4)}
            className="mt-8 hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/60 transition hover:text-white lg:inline-flex"
          >
            Explore destinations
            <ArrowDown className="size-3.5 animate-bounce-soft" aria-hidden />
          </motion.a>
        </div>

        <motion.div {...fade(0.2)} className="flex justify-center">
          <HeroVoyageSlider
            className="[--card-w:6.25rem] sm:[--card-w:8.5rem] lg:[--card-w:clamp(8.5rem,12vw,12rem)]"
            slides={HERO_SLIDES}
            index={index}
            onChange={setIndex}
            onHoverChange={setHovering}
            reduceMotion={!!reduceMotion}
          />
        </motion.div>
      </Container>
    </section>
  );
}
