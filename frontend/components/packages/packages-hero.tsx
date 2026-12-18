"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Compass, Flower2, Heart, Search, Zap, type LucideIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";
import { HERO_IMAGE } from "@/lib/packages/package-landing-data";
import { HolidaySearchBar } from "@/components/packages/holiday-search-bar";
import type { HolidaySearch } from "@/lib/packages/search-options";

interface PackagesHeroProps {
  onSearch: (search: HolidaySearch) => void;
}

interface DiscoveryTab {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
}

const DISCOVERY_TABS: DiscoveryTab[] = [
  { label: "Search", href: "#top", icon: Search, active: true },
  { label: "Quick Escapes", href: "#last-minute-row", icon: Zap },
  { label: "Honeymoon", href: "#honeymoon-row", icon: Heart },
  { label: "Pilgrimage", href: "#pilgrimage-row", icon: Flower2 },
  { label: "International", href: "#international-row", icon: Compass },
];

export function PackagesHero({ onSearch }: PackagesHeroProps) {
  const reduceMotion = useReducedMotion();

  const fade = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section id="top" className="relative pb-6 sm:pb-8">
      <Container className="pt-3 sm:pt-4">
        {/* Rounded photo banner */}
        <div className="relative isolate h-60 overflow-hidden rounded-[1.75rem] sm:h-72 sm:rounded-[2.5rem] lg:h-80">
          <Image src={HERO_IMAGE} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-b from-ink/35 via-ink/25 to-ink/45" />
          <div className="absolute inset-x-0 top-0 flex justify-center px-6 pt-9 text-center sm:pt-12">
            <div>
              <motion.h1
                {...fade(0.05)}
                className="text-3xl font-extrabold leading-tight tracking-tight [text-shadow:0_2px_14px_rgb(0_0_0/0.35)] sm:text-4xl lg:text-5xl"
              >
                <span className="text-[#357bbd]">Your holiday,</span>
                <br />
                <span className="text-[#E14D55]">planned by experts</span>
              </motion.h1>
              <motion.p
                {...fade(0.12)}
                className="mx-auto mt-2 max-w-md text-sm font-medium text-white/90 [text-shadow:0_1px_8px_rgb(0_0_0/0.4)] sm:text-base"
              >
                Compare curated packages. Final prices are confirmed by a real Tripime expert.
              </motion.p>
            </div>
          </div>
        </div>

        {/* Floating search card */}
        <motion.div
          {...fade(0.18)}
          className="relative z-10 mx-auto -mt-14 max-w-5xl rounded-[1.75rem] border border-neutral-200/80 bg-white shadow-elevated sm:-mt-20 sm:rounded-[2rem]"
        >
          <nav aria-label="Holiday sections" className="no-scrollbar flex justify-start gap-1 overflow-x-auto border-b border-neutral-200 px-3 sm:justify-center sm:gap-3">
            {DISCOVERY_TABS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(
                    "group relative flex min-h-[4.25rem] shrink-0 flex-col items-center justify-center gap-1.5 px-3.5 text-xs font-semibold transition focus-visible:outline-none sm:px-5 sm:text-sm",
                    item.active ? "text-[#1A1A3E]" : "text-ink-muted hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full transition",
                      item.active ? "bg-[#E14D55] text-white" : "bg-neutral-100 text-ink-muted group-hover:bg-neutral-200",
                    )}
                    aria-hidden
                  >
                    <Icon className="size-4" />
                  </span>
                  {item.label}
                  <span
                    className={cn(
                      "absolute inset-x-2 bottom-0 h-0.5 rounded-full transition",
                      item.active ? "bg-[#E14D55]" : "bg-transparent group-hover:bg-neutral-300",
                    )}
                    aria-hidden
                  />
                </a>
              );
            })}
          </nav>

          <div className="p-3 sm:p-5">
            <HolidaySearchBar onSearch={onSearch} />
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
