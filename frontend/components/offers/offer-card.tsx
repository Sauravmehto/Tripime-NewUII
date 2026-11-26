"use client";

import Link from "next/link";
import { ArrowUpRight, Bus, ChevronRight, Hotel, Info, Landmark, Luggage, Plane, Ticket, type LucideIcon } from "lucide-react";
import { CopyCode } from "@/components/ui/copy-code";
import { BankMark, ExpiryBadge, OfferFacts } from "@/components/offers/offer-parts";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { categoryLabel, type OfferItem } from "@/lib/offers/offers";

const CATEGORY_ICONS: Record<OfferItem["category"], LucideIcon> = {
  holidays: Luggage,
  hotels: Hotel,
  flights: Plane,
  bus: Bus,
  "bank-offers": Landmark,
  activities: Ticket,
};

/** The headline benefit, built only from real fields: the discount text, else the starting price, else nothing. */
export function OfferBenefit({
  offer,
  size = "md",
  tone = "light",
}: {
  offer: OfferItem;
  size?: "md" | "lg";
  /** "dark" for white text printed over a photo. */
  tone?: "light" | "dark";
}) {
  const hasPrice = offer.priceFrom > 0;
  if (!offer.discountText && !hasPrice) return null;
  const onPhoto = tone === "dark";
  return (
    <div className="min-w-0">
      {offer.discountText ? (
        <p
          className={cn(
            "inline-block max-w-full break-words rounded-lg px-2.5 py-1 font-extrabold leading-tight",
            size === "lg" ? "text-xl sm:text-2xl" : "text-base",
            onPhoto ? "bg-accent-dark text-white shadow-medium" : "bg-accent-soft text-accent-dark",
          )}
        >
          {offer.discountText}
        </p>
      ) : null}
      {hasPrice ? (
        <p className={cn("mt-1 flex flex-wrap items-baseline gap-x-1.5", onPhoto ? "text-white/85" : "text-ink-muted")}>
          <span className="text-xs font-medium">From</span>
          <span
            className={cn(
              "font-extrabold leading-tight tabular-nums",
              onPhoto ? "text-white" : "text-primary-800",
              offer.discountText ? "text-lg" : size === "lg" ? "text-3xl sm:text-4xl" : "text-2xl",
            )}
          >
            {formatINR(offer.priceFrom)}
          </span>
          {offer.priceNote ? <span className="text-xs">{offer.priceNote}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

/** The coupon as a ticket stub: notched sides and a perforation around the existing copy control. */
function CouponTicket({ code, className }: { code: string; className?: string }) {
  return (
    <div
      className={cn(
        "relative rounded-xl bg-primary-50 p-1.5",
        // notches: transparent half-circles cut out of both long edges
        "[mask:radial-gradient(circle_at_0_50%,transparent_9px,black_9.5px)_left/51%_100%_no-repeat,radial-gradient(circle_at_100%_50%,transparent_9px,black_9.5px)_right/51%_100%_no-repeat]",
        className,
      )}
    >
      <CopyCode code={code} className="border-primary-300 bg-white" />
    </div>
  );
}

const iconBtn =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-ink transition hover:border-primary-300 hover:bg-primary-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2";
const primaryBtn =
  "group/cta inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-primary-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2";

function CardActions({ offer }: { offer: OfferItem }) {
  const details = `/offers/${offer.id}`;
  if (!offer.ctaHref) {
    return (
      <Link href={details} className={cn(primaryBtn, "w-full")}>
        View details
        <ChevronRight className="size-4 transition-transform group-hover/cta:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
      </Link>
    );
  }
  const arrow = (
    <ArrowUpRight
      className="size-4 transition-transform group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
      aria-hidden
    />
  );
  return (
    <div className="flex gap-2">
      {offer.ctaExternal ? (
        <a href={offer.ctaHref} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
          {offer.ctaLabel}
          {arrow}
        </a>
      ) : (
        <Link href={offer.ctaHref} className={primaryBtn}>
          {offer.ctaLabel}
          {arrow}
        </Link>
      )}
      <Link href={details} className={iconBtn} aria-label={`Details and terms for ${offer.title}`} title="Details & terms">
        <Info className="size-4" aria-hidden />
      </Link>
    </div>
  );
}

/** Photo half: the offer image (or a brand panel, never a stock photo) with benefit and title printed on it. */
function PosterMedia({
  offer,
  size,
  wide,
  fill,
}: {
  offer: OfferItem;
  size: "default" | "large";
  wide: boolean;
  fill: boolean;
}) {
  const Icon = CATEGORY_ICONS[offer.category];
  const isBank = offer.category === "bank-offers";
  const big = size === "large" || wide;
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-linear-to-br from-primary-900 via-primary-800 to-primary-600",
        "aspect-[4/3]",
        wide && "md:aspect-auto md:min-h-[24rem]",
        size === "large" && "lg:aspect-auto lg:min-h-[26rem] lg:flex-1",
        // fill: take whatever height the bento row has, so a side card never ends in blank space
        fill && "lg:aspect-auto lg:min-h-64 lg:flex-1",
      )}
    >
      {offer.imageUrl ? (
        // CMS image URLs can be any host; a native img avoids locking offers to next/image remote patterns.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={offer.imageUrl}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 ease-[var(--ease-signature)] group-hover:scale-[1.06] group-focus-within:scale-[1.06] motion-reduce:transition-none motion-reduce:transform-none"
        />
      ) : isBank ? (
        <div className="absolute inset-0 -z-10 flex items-center justify-center bg-linear-to-br from-primary-50 to-white pb-16">
          <BankMark offer={offer} size="lg" />
        </div>
      ) : (
        <Icon className="absolute -right-6 -top-6 -z-10 size-40 text-white/10" aria-hidden />
      )}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-ink/85 via-ink/25 to-ink/5 transition-opacity duration-500 group-hover:opacity-90 motion-reduce:transition-none"
      />

      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-primary-800 shadow-xs">
          <Icon className="size-3.5" aria-hidden />
          {categoryLabel(offer.category)}
        </span>
        <ExpiryBadge validUntil={offer.validUntil} className="shadow-xs" />
      </div>

      <div className={cn("absolute inset-x-0 bottom-0 p-4 text-white", big && "sm:p-6")}>
        {isBank && offer.bankName ? (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-white/80">{offer.bankName}</p>
        ) : null}
        <OfferBenefit offer={offer} tone="dark" size={big ? "lg" : "md"} />
        <h3
          className={cn(
            "mt-2 line-clamp-3 break-words font-bold leading-snug [text-shadow:0_2px_12px_rgb(0_0_0/0.35)]",
            big ? "text-2xl sm:text-3xl" : "text-lg",
          )}
        >
          {offer.title}
        </h3>
      </div>
    </div>
  );
}

/**
 * Image-led offer card. `size="large"` is the bento lead; `wide` puts photo and body side by side
 * when it is the only match.
 */
export function OfferCard({
  offer,
  size = "default",
  wide = false,
  fill = false,
  className,
}: {
  offer: OfferItem;
  size?: "default" | "large";
  wide?: boolean;
  /** Let the photo absorb spare height (bento side card). */
  fill?: boolean;
  className?: string;
}) {
  const photoGrows = size === "large" || fill;
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-soft transition duration-300 ease-[var(--ease-signature)]",
        "hover:-translate-y-1.5 hover:shadow-elevated focus-within:-translate-y-1.5 focus-within:shadow-elevated",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0",
        wide && "md:grid md:grid-cols-2",
        className,
      )}
    >
      <PosterMedia offer={offer} size={size} wide={wide} fill={fill} />

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5",
          photoGrows && "lg:flex-none",
          wide && "md:justify-center md:p-8",
          size === "large" && "lg:p-6",
        )}
      >
        {offer.subtitle ? (
          <p className={cn("text-sm text-ink-muted", wide || size === "large" ? "line-clamp-3 sm:text-base" : "line-clamp-2")}>
            {offer.subtitle}
          </p>
        ) : null}
        <OfferFacts
          offer={offer}
          className="flex flex-wrap gap-1.5 [&>li]:rounded-full [&>li]:bg-neutral-100 [&>li]:px-2.5 [&>li]:py-1"
        />
        {offer.couponCode ? <CouponTicket code={offer.couponCode} className={wide ? "max-w-sm" : undefined} /> : null}
        {offer.terms ? (
          <Link
            href={`/offers/${offer.id}`}
            className="inline-flex w-fit items-center gap-0.5 text-xs font-semibold text-primary-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            Terms apply
            <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        ) : null}
        <div className={cn("flex-1", wide && "md:hidden")} aria-hidden />
        <div className={cn(wide && "md:max-w-sm")}>
          <CardActions offer={offer} />
        </div>
      </div>
    </article>
  );
}
