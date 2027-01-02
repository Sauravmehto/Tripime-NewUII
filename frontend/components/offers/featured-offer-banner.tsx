"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Plane } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { CopyCode } from "@/components/ui/copy-code";
import { BookingLink, OFFER_CATEGORY_ICONS, offerDateText } from "@/components/offers/offer-parts";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { categoryTitle, offerBookingAction, offerDetailsHref, type OfferItem } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels } from "@/types";

const ctaClass = buttonClasses({
  variant: "accent",
  size: "xl",
  className: "group/cta bg-accent-dark px-6 shadow-medium hover:brightness-110 focus-visible:ring-white focus-visible:ring-offset-primary-900",
});
const arrow = <ArrowRight className="size-4 shrink-0 transition-transform group-hover/cta:translate-x-0.5 motion-reduce:transition-none" aria-hidden />;
const controlClass =
  "flex size-10 items-center justify-center rounded-full border border-white/30 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

/** Decorative flight path behind the copy. */
function FlightPath() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 -z-10 size-full text-white/15"
      fill="none"
    >
      <path d="M-20 360C120 250 260 420 420 250S560 60 640 40" stroke="currentColor" strokeWidth="2" strokeDasharray="6 10" />
      <circle cx="560" cy="400" r="150" stroke="currentColor" />
      <circle cx="560" cy="400" r="210" stroke="currentColor" />
    </svg>
  );
}

function BannerImage({ src, secondary }: { src: string; secondary?: string }) {
  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-primary-800 md:aspect-auto md:min-h-full">
      <motion.div
        key={src}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="absolute inset-0"
      >
        {/* CMS image URLs can be any host, so this stays a native img. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" fetchPriority="high" className="size-full object-cover" />
      </motion.div>
      {secondary && secondary !== src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={secondary}
          alt=""
          loading="lazy"
          className="absolute bottom-6 right-6 hidden h-28 w-40 rotate-3 rounded-2xl border-4 border-white object-cover shadow-elevated lg:block"
        />
      ) : null}
    </div>
  );
}

const shell =
  "relative isolate grid overflow-hidden rounded-3xl bg-linear-to-br from-primary-900 via-primary-900 to-primary-700 text-white shadow-elevated md:min-h-[24rem] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]";

/**
 * Large split banner: copy on the left, photo on the right (stacked on phones), so text never sits on the image.
 * With no offers to feature it falls back to a general Tripime promotion.
 */
export function FeaturedOfferBanner({
  offers,
  backdrops,
  labels,
}: {
  offers: OfferItem[];
  backdrops: string[];
  labels?: WebsiteOfferCategoryLabels;
}) {
  const [index, setIndex] = useState(0);

  if (offers.length === 0) {
    return (
      <section aria-labelledby="featured-offer-title" className={shell}>
        <div className="order-2 md:order-1">
          <div className="relative isolate flex h-full flex-col justify-center p-6 sm:p-10 lg:p-12">
            <FlightPath />
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Plane className="size-3.5" aria-hidden />
              Travel with Tripime
            </p>
            <h2 id="featured-offer-title" className="mt-4 text-balance text-3xl font-extrabold leading-tight tracking-tight lg:text-4xl">
              Your next getaway starts here
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
              Explore curated holiday packages and let a Tripime expert find the best current price.
            </p>
            <Link href="/packages" className={cn(ctaClass, "mt-6 w-full sm:w-fit")}>
              Explore Holidays
              {arrow}
            </Link>
          </div>
        </div>
        <div className="order-1 grid md:order-2">
          <BannerImage src={backdrops[0]} secondary={backdrops[1]} />
        </div>
      </section>
    );
  }

  const active = index % offers.length;
  const offer = offers[active];
  const Icon = OFFER_CATEGORY_ICONS[offer.category];
  const action = offerBookingAction(offer);
  const description = offer.subtitle || offer.description;
  const date = offerDateText(offer);
  const label = categoryTitle(offer.category, labels);
  const go = (step: number) => setIndex((active + step + offers.length) % offers.length);

  return (
    <section
      aria-roledescription={offers.length > 1 ? "carousel" : undefined}
      aria-label="Featured offers"
      className={shell}
    >
      <div className="relative isolate order-2 flex min-w-0 flex-col justify-center p-6 sm:p-10 md:order-1 md:p-8 lg:p-12">
        <FlightPath />
        <motion.div
          key={offer.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          aria-live="polite"
          className="min-w-0"
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Icon className="size-3.5" aria-hidden />
              Featured · {label}
            </p>
            {date ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80">
                <CalendarDays className="size-3.5" aria-hidden />
                {date}
              </p>
            ) : null}
          </div>

          <h2
            className={cn(
              "mt-4 text-balance break-words font-extrabold leading-tight tracking-tight",
              offer.discountText ? "text-xl uppercase tracking-wide text-white/95 sm:text-2xl" : "text-3xl lg:text-4xl",
            )}
          >
            {offer.title}
          </h2>
          {offer.discountText ? (
            <p className="mt-2 break-words text-4xl font-black uppercase leading-[1.05] tracking-tight text-white sm:text-5xl md:text-4xl lg:text-5xl">
              {offer.discountText}
            </p>
          ) : offer.priceFrom > 0 ? (
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-sm text-white/85">
              Starting from
              <span className="text-4xl font-black tabular-nums tracking-tight text-white sm:text-5xl md:text-4xl lg:text-5xl">
                {formatINR(offer.priceFrom)}
              </span>
              {offer.priceNote ? <span>{offer.priceNote}</span> : null}
            </p>
          ) : null}
          {description ? (
            <p className="mt-3 line-clamp-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">{description}</p>
          ) : null}

          {offer.couponCode ? (
            <CopyCode code={offer.couponCode} label="Use coupon" prominent className="mt-5 max-w-xs border-white/60 bg-white" />
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
            {action ? (
              <BookingLink href={action.href} external={action.external} className={ctaClass}>
                {action.label}
                {arrow}
              </BookingLink>
            ) : null}
            <Link
              href={offerDetailsHref(offer)}
              className={
                action
                  ? "inline-flex min-h-11 items-center justify-center rounded-md text-sm font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  : ctaClass
              }
            >
              View details
            </Link>
          </div>
        </motion.div>

        {offers.length > 1 ? (
          <div className="mt-6 flex items-center gap-3">
            <button type="button" className={controlClass} onClick={() => go(-1)} aria-label="Previous featured offer">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <div className="flex gap-1.5" aria-hidden>
              {offers.map((item, i) => (
                <span
                  key={item.id}
                  className={cn("h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-white" : "w-1.5 bg-white/40")}
                />
              ))}
            </div>
            <button type="button" className={controlClass} onClick={() => go(1)} aria-label="Next featured offer">
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
      <div className="order-1 grid md:order-2">
        <BannerImage src={offer.imageUrl} secondary={backdrops.find((src) => src !== offer.imageUrl)} />
      </div>
    </section>
  );
}
