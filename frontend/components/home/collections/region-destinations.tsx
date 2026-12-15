"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";
import type { CollectionItem, RegionTab } from "@/lib/home/home-collections";
import { ScrollRail } from "./scroll-rail";

function PortraitCard({ item }: { item: CollectionItem }) {
  return (
    <Link
      href={item.href}
      className="group relative block aspect-[7/12] w-[44vw] shrink-0 snap-start overflow-hidden rounded-2xl bg-neutral-200 shadow-medium transition duration-500 hover:-translate-y-1 hover:shadow-elevated sm:w-[30vw] md:w-[23vw] lg:w-[calc((100%-4*1rem)/5)]"
    >
      <Image
        src={item.image}
        alt={item.alt}
        fill
        sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 20vw"
        className="object-cover transition duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
        <p className="text-lg font-extrabold uppercase leading-none tracking-wide drop-shadow sm:text-xl">
          {item.name}
        </p>
        <p className="mt-1 text-[11px] font-medium text-white/85 sm:text-xs">
          Starting at <span className="font-bold text-white">{item.price}</span>
        </p>
        <span className="mt-2 inline-flex max-h-0 items-center gap-1 overflow-hidden text-[11px] font-semibold text-amber-300 opacity-0 transition-all duration-300 group-hover:max-h-6 group-hover:opacity-100">
          View packages <ArrowRight className="size-3" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

/** Section with region tabs and a rail of tall destination cards (Domestic / International). */
export function RegionDestinations({
  title,
  regions,
  viewAllHref,
  viewAllLabel,
  className,
}: {
  title: string;
  regions: RegionTab[];
  viewAllHref: string;
  viewAllLabel: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState(regions[0]?.id);
  const active = regions.find((r) => r.id === activeId) ?? regions[0];
  const baseId = useId();

  return (
    <section className={cn("relative py-10 sm:py-14", className)} aria-labelledby={`${baseId}-title`}>
      <Container>
        <Reveal>
          <h2 id={`${baseId}-title`} className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {title}
          </h2>
        </Reveal>

        <Reveal className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" delayMs={60}>
          <div
            role="tablist"
            aria-label={`${title} by region`}
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {regions.map((region) => {
              const selected = region.id === active.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${region.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  onClick={() => setActiveId(region.id)}
                  className={cn(
                    "relative min-h-10 shrink-0 rounded-full border px-4 text-xs font-medium transition sm:text-sm",
                    selected
                      ? "border-primary-500 text-primary-700"
                      : "border-neutral-200 bg-white text-ink-muted hover:border-primary-200 hover:text-ink",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`${baseId}-pill`}
                      className="absolute inset-0 rounded-full bg-primary-50"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{region.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={viewAllHref}
            className="group inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-800"
          >
            {viewAllLabel}
            <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
          </Link>
        </Reveal>

        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${active.id}`}
          className="mt-5 sm:mt-6"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <ScrollRail label={`${active.label} destinations`}>
                {active.items.map((item) => (
                  <PortraitCard key={item.id + item.name} item={item} />
                ))}
              </ScrollRail>
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
}
