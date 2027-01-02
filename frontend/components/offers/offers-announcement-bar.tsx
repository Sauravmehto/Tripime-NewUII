"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BellRing } from "lucide-react";
import { OFFER_CATEGORY_ICONS } from "@/components/offers/offer-parts";
import { formatINR } from "@/lib/format";
import { expiryBadge, offerDetailsHref, type OfferItem } from "@/lib/offers/offers";

const MAX_ITEMS = 6;

interface Announcement {
  id: string;
  text: string;
  href: string;
  offer?: OfferItem;
}

const FALLBACK: Announcement[] = [
  {
    id: "fallback-packages",
    text: "Plan your next holiday with Tripime and get the best current price from a travel expert.",
    href: "/packages",
  },
  {
    id: "fallback-contact",
    text: "Looking for a deal on your trip? Ask a Tripime expert about current offers.",
    href: "/contact",
  },
];

function announcementText(offer: OfferItem): string {
  const benefit = offer.discountText || (offer.priceFrom > 0 ? `from ${formatINR(offer.priceFrom)}` : "");
  const detail = benefit || offer.subtitle;
  const parts = [detail ? `${offer.title} – ${detail}` : `${offer.title} on Tripime`];
  if (offer.couponCode) parts.push(`Use code ${offer.couponCode}`);
  const urgency = expiryBadge(offer.validUntil);
  if (urgency) parts.push(urgency);
  return parts.join(" · ");
}

function MarqueeItem({ item, hidden }: { item: Announcement; hidden?: boolean }) {
  const Icon = item.offer ? OFFER_CATEGORY_ICONS[item.offer.category] : null;
  return (
    <Link
      href={item.href}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      className="group/item inline-flex h-9 shrink-0 items-center gap-2 px-4 text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:text-sm"
    >
      {Icon ? <Icon className="size-4 shrink-0 text-accent-dark" aria-hidden /> : null}
      <span className="whitespace-nowrap group-hover/item:underline">{item.text}</span>
      <span className="text-accent-dark" aria-hidden>
        •
      </span>
    </Link>
  );
}

/** Continuous "What's new" marquee built from live offers. Pauses on hover and keyboard focus. */
export function OffersAnnouncementBar({ offers }: { offers: OfferItem[] | null }) {
  const items = useMemo<Announcement[]>(() => {
    const live = (offers ?? [])
      .filter((offer) => !offer.expired)
      .slice(0, MAX_ITEMS)
      .map((offer) => ({ id: offer.id, text: announcementText(offer), href: offerDetailsHref(offer), offer }));
    return live.length > 0 ? live : FALLBACK;
  }, [offers]);

  // Repeat short lists so the loop always fills the pill, then duplicate the strip for a seamless scroll.
  const loop = items.length < 4 ? [...items, ...items, ...items] : items;

  return (
    <aside
      aria-label="What's new"
      className="group/marquee flex min-h-12 items-center gap-2 overflow-hidden rounded-full border border-accent/20 bg-accent-soft py-1.5 pl-1.5 pr-3 sm:gap-3 sm:pr-4"
    >
      <span className="relative z-10 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent-dark px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-white sm:px-3.5 sm:text-xs">
        <BellRing className="size-3.5" aria-hidden />
        What&apos;s new
      </span>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className="animate-marquee flex w-max motion-reduce:animate-none">
          <div className="flex shrink-0">
            {loop.map((item, index) => (
              <MarqueeItem key={`${item.id}-${index}`} item={item} />
            ))}
          </div>
          <div className="flex shrink-0" aria-hidden>
            {loop.map((item, index) => (
              <MarqueeItem key={`dup-${item.id}-${index}`} item={item} hidden />
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
