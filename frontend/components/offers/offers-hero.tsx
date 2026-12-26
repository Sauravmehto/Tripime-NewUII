"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/layout/container";
import { buttonClasses } from "@/components/ui/button";
import { OfferBenefit } from "@/components/offers/offer-card";
import { ExpiryBadge } from "@/components/offers/offer-parts";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/contact";
import { categoryLabel, type OfferItem } from "@/lib/offers/offers";
import type { WebsiteOffersHero } from "@/types";

const EASE = [0.16, 1, 0.3, 1] as const;
const SLIDE_MS = 7000;

/** Slow crossfade with a push-in, plus a gentle scroll parallax. Reduced motion gets one still photo. */
function Backdrop({
  reduceMotion,
  overhang,
  backdrops,
}: {
  reduceMotion: boolean;
  overhang: boolean;
  backdrops: string[];
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The photo drifts at 0.3x the scroll speed. Reduced motion changes only the values, never the markup,
  // so the server and browser render the same thing and hydration can't mismatch.
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "30%"]);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % backdrops.length);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [backdrops.length, reduceMotion]);

  const shown = reduceMotion ? 0 : active;

  return (
    // on large screens the photo stops 52px short: 40px for the spotlight to hang over, 12px clear of the filter bar
    <div
      ref={ref}
      aria-hidden
      className={cn("absolute inset-0 -z-10 overflow-hidden bg-primary-900", overhang && "lg:bottom-[3.25rem]")}
    >
      <motion.div className="absolute inset-0" style={{ y }}>
        {backdrops.map((src, i) => (
          <div
            key={src}
            data-backdrop={i === shown ? "active" : "idle"}
            className={cn(
              "absolute inset-0 transition-[opacity,transform] ease-out motion-reduce:transition-none",
              i === shown ? "scale-110 opacity-100 [transition-duration:1400ms,8400ms]" : "scale-100 opacity-0 [transition-duration:1400ms,1400ms]",
            )}
          >
            <Image src={src} alt="" fill sizes="100vw" preload={i === 0} className="object-cover" />
          </div>
        ))}
      </motion.div>
      {/* readability: solid brand colour behind the text, clearing towards the right */}
      <div className="absolute inset-0 bg-linear-to-r from-primary-900/90 via-primary-900/65 to-primary-900/10 max-lg:bg-none max-lg:bg-primary-900/70" />
    </div>
  );
}

/** The featured offer (first with artwork that isn't a bank offer, in the admin's order) on frosted glass. */
function Spotlight({ offer }: { offer: OfferItem }) {
  const href = offer.ctaHref ?? `/offers/${offer.id}`;
  const label = offer.ctaHref ? offer.ctaLabel : "View details";
  const ctaClass =
    "group/cta mt-1 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-sm font-bold text-primary-800 shadow-medium transition hover:bg-primary-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-900";
  const arrow = (
    <ArrowUpRight
      className="size-4 transition-transform group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
      aria-hidden
    />
  );
  return (
    // dark glass, so the white text stays readable where the card hangs over the light page below the photo
    <article className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 rounded-3xl border border-white/30 bg-primary-900/85 p-2.5 text-white shadow-elevated backdrop-blur-xl sm:mx-auto sm:block sm:w-full sm:max-w-md sm:p-3">
      <div className="relative min-h-36 overflow-hidden rounded-2xl border-2 border-white/90 bg-linear-to-br from-primary-900 to-primary-600 sm:aspect-[16/10] sm:min-h-0 sm:border-4">
        {/* CMS image URLs can be any host, so this stays a native img like the offer cards. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={offer.imageUrl} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        <ExpiryBadge validUntil={offer.validUntil} className="absolute left-2 top-2" />
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-2 py-1 pr-1 sm:px-2 sm:pb-1 sm:pt-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
          Spotlight · {categoryLabel(offer.category)}
        </p>
        <OfferBenefit offer={offer} tone="dark" size="lg" />
        <p className="line-clamp-2 break-words text-base font-bold leading-snug sm:text-xl">{offer.title}</p>
        {offer.ctaHref && offer.ctaExternal ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className={ctaClass}>
            {label}
            {arrow}
          </a>
        ) : (
          <Link href={href} className={ctaClass}>
            {label}
            {arrow}
          </Link>
        )}
      </div>
    </article>
  );
}

interface OffersHeroProps {
  /** null while loading, and also after a failed load. */
  offers: OfferItem[] | null;
  loading: boolean;
  onBrowse: () => void;
  content?: WebsiteOffersHero;
}

export function OffersHero({ offers, loading, onBrowse, content }: OffersHeroProps) {
  const reduceMotion = !!useReducedMotion();
  const spotlight = offers?.find((offer) => offer.category !== "bank-offers" && offer.imageUrl);
  const live = offers?.length ?? 0;
  const backdrops = content?.backdropImages?.length
    ? content.backdropImages
    : ["/destinations/maldives.jpg", "/destinations/bali.jpg", "/destinations/dubai.jpg"];

  // Same props for everyone: the page's MotionConfig drops the movement for reduced-motion visitors.
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
  });

  return (
    // on large screens the extra 40px of canvas below the photo is what the spotlight card overlaps into
    <section className="relative isolate bg-canvas text-white">
      <Backdrop reduceMotion={reduceMotion} overhang={loading || !!spotlight} backdrops={backdrops} />

      <Container className="grid items-center gap-8 pb-20 pt-10 sm:pt-14 lg:min-h-[35rem] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12 lg:pb-0 lg:pt-0">
        <div className="min-w-0 lg:pb-24 lg:pt-14">
          <motion.p
            {...rise(0.05)}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ring-1 ring-white/30 backdrop-blur-sm"
          >
            <Sparkles className="size-3.5" aria-hidden />
            {content?.badge || "Offers Zone"}
          </motion.p>
          <motion.h1
            {...rise(0.12)}
            className="mt-4 max-w-2xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight [text-shadow:0_4px_24px_rgb(0_0_0/0.3)] sm:text-5xl lg:text-6xl"
          >
            {content?.title || "Travel offers, all in one place"}
          </motion.h1>
          <motion.p {...rise(0.2)} className="mt-4 max-w-md text-body leading-relaxed text-white/90 sm:text-body-lg">
            {content?.subtitle ||
              "Current deals on holidays, stays and more. See what's included, then book with a Tripime expert."}
          </motion.p>

          <motion.div {...rise(0.28)} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onBrowse}
              className={buttonClasses({
                variant: "accent",
                size: "xl",
                className: "bg-accent-dark shadow-elevated hover:brightness-110 focus-visible:ring-white focus-visible:ring-offset-primary-900 active:scale-[0.98]",
              })}
            >
              {content?.browseLabel || "Browse offers"}
              <ArrowDown className="size-4" aria-hidden />
            </button>
            <a
              href={whatsappLink("Hi Tripime, which travel offers are live right now? I'd like help choosing one.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/10 px-5 text-base font-semibold backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="size-4" aria-hidden />
              {content?.whatsappLabel || "WhatsApp an expert"}
            </a>
          </motion.div>

          <motion.div {...rise(0.36)} className="mt-6 flex flex-col gap-2 text-xs font-medium text-white/85">
            {/* fixed height, so the count appearing after load doesn't push anything down */}
            <p className="flex h-5 items-center gap-2" aria-live="polite">
              {live > 0 ? (
                <>
                  <span className="size-2 rounded-full bg-success-500" aria-hidden />
                  <span className="font-semibold text-white">
                    {live} live {live === 1 ? "offer" : "offers"} right now
                  </span>
                </>
              ) : null}
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck className="size-4 shrink-0" aria-hidden />
              {content?.trustNote || "Nothing is charged online here · Price confirmed by a travel expert"}
            </p>
          </motion.div>
        </div>

        {/* with nothing to spotlight, this column stays empty and the photo carries the hero */}
        {loading || spotlight ? (
          <div className="min-w-0 lg:mb-3 lg:self-end">
            {loading ? (
              <div
                aria-hidden
                className="h-40 animate-pulse rounded-3xl border border-white/20 bg-white/12 backdrop-blur-sm sm:mx-auto sm:h-[26rem] sm:max-w-md"
              />
            ) : spotlight ? (
              <motion.div
                key={spotlight.id}
                initial={reduceMotion ? false : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
              >
                <Spotlight offer={spotlight} />
              </motion.div>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
