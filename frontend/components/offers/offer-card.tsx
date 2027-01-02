"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { CopyCode } from "@/components/ui/copy-code";
import {
  BankMark,
  BookingLink,
  ExpiredBadge,
  ExpiryBadge,
  OFFER_CATEGORY_ICONS,
  offerDateText,
} from "@/components/offers/offer-parts";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { categoryTitle, offerBookingAction, offerDetailsHref, type OfferItem } from "@/lib/offers/offers";
import type { WebsiteOfferCategoryLabels } from "@/types";

/** Photo (or a brand panel, never a stock photo) with the category and urgency on top. */
function CardMedia({ offer, label }: { offer: OfferItem; label: string }) {
  const Icon = OFFER_CATEGORY_ICONS[offer.category];
  return (
    <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-linear-to-br from-primary-900 via-primary-800 to-primary-600">
      {offer.imageUrl ? (
        // CMS image URLs can be any host; a native img avoids locking offers to next/image remote patterns.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={offer.imageUrl}
          alt=""
          loading="lazy"
          className={cn(
            "absolute inset-0 size-full object-cover",
            offer.expired
              ? "opacity-70 grayscale"
              : "transition-transform duration-500 ease-[var(--ease-signature)] group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          )}
        />
      ) : offer.category === "bank-offers" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-primary-50 to-white">
          <BankMark offer={offer} size="lg" />
        </div>
      ) : (
        <Icon className="absolute inset-0 m-auto size-16 text-white/30" aria-hidden />
      )}
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-primary-800 shadow-xs">
          <Icon className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{label}</span>
        </span>
        {offer.expired ? <ExpiredBadge /> : <ExpiryBadge validUntil={offer.validUntil} className="shrink-0 shadow-xs" />}
      </div>
    </div>
  );
}

/** Offer card for the grid. Expired offers are greyed out and lose their coupon and booking link. */
export function OfferCard({
  offer,
  labels,
  className,
}: {
  offer: OfferItem;
  labels?: WebsiteOfferCategoryLabels;
  className?: string;
}) {
  const description = offer.subtitle || offer.description;
  const date = offerDateText(offer);
  const booking = offer.ctaHref ? offerBookingAction(offer) : null;

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-soft transition duration-300 ease-[var(--ease-signature)] motion-reduce:transition-none",
        offer.expired
          ? "bg-neutral-50"
          : "hover:-translate-y-1 hover:border-primary-200 hover:shadow-elevated motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <CardMedia offer={offer} label={categoryTitle(offer.category, labels)} />

      <div className="flex min-w-0 flex-1 flex-col p-5">
        {offer.bankName ? (
          <p className="mb-1 truncate text-xs font-semibold uppercase tracking-wide text-ink-muted">{offer.bankName}</p>
        ) : null}
        {offer.discountText ? (
          <p className={cn("mb-1 line-clamp-1 break-words text-sm font-extrabold", offer.expired ? "text-ink-subtle line-through" : "text-accent-dark")}>
            {offer.discountText}
          </p>
        ) : null}
        <h3 className={cn("line-clamp-2 break-words text-lg font-bold leading-snug", offer.expired ? "text-ink-muted" : "text-ink")}>
          {offer.title}
        </h3>
        {description ? <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">{description}</p> : null}

        {offer.priceFrom > 0 ? (
          <p className="mt-2 text-xs text-ink-muted">
            From{" "}
            <span className={cn("text-lg font-extrabold tabular-nums", offer.expired ? "text-ink-muted" : "text-primary-800")}>
              {formatINR(offer.priceFrom)}
            </span>
            {offer.priceNote ? ` ${offer.priceNote}` : ""}
          </p>
        ) : null}
        {offer.minBookingValue > 0 && !offer.expired ? (
          <p className="mt-1.5 text-xs text-ink-muted">Minimum booking {formatINR(offer.minBookingValue)}</p>
        ) : null}

        <div className="mt-auto space-y-3 pt-4">
          {offer.couponCode && !offer.expired ? <CopyCode code={offer.couponCode} /> : null}
          {date ? (
            <p className={cn("flex items-center gap-1.5 text-xs font-medium", offer.expired ? "text-danger-700" : "text-ink-muted")}>
              <CalendarDays className="size-3.5 shrink-0" aria-hidden />
              {date}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Link
              href={offerDetailsHref(offer)}
              aria-label={`View More Details: ${offer.title}`}
              className={buttonClasses({
                variant: offer.expired ? "outline" : "primary",
                size: "lg",
                className: cn(
                  "group/cta h-11 min-w-0 flex-1",
                  !offer.expired && "bg-primary-50 text-primary-800 shadow-none hover:bg-primary-700 hover:text-white",
                ),
              })}
            >
              <span className="truncate">View More Details</span>
              <ChevronRight className="size-4 shrink-0 transition-transform group-hover/cta:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </Link>
            {booking ? (
              <BookingLink
                href={booking.href}
                external={booking.external}
                aria-label={`${booking.label}: ${offer.title}`}
                title={booking.label}
                className={buttonClasses({ variant: "outline", size: "lg", className: "size-11 shrink-0 px-0 hover:border-primary-300 hover:text-primary-700" })}
              >
                <ArrowUpRight className="size-4" aria-hidden />
              </BookingLink>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
