import type { Metadata } from "next";
import { Suspense } from "react";
import { OffersPageView } from "@/components/offers/offers-page-view";

export const metadata: Metadata = {
  title: "Offers Zone",
  description:
    "Discover Tripime travel offers and coupon codes across flights, hotels, buses and holidays.",
};

/** Shown while the page reads its URL filter, in place of a blank flash. */
function OffersSkeleton() {
  return (
    <div className="bg-canvas" aria-busy="true" aria-label="Loading offers">
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <div className="h-12 rounded-full bg-accent-soft" />
        <div className="h-32 max-w-xl rounded-2xl bg-neutral-200/80" />
        <div className="h-96 rounded-3xl bg-linear-to-br from-primary-900 to-primary-700 opacity-80" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-neutral-200/80" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function OffersPage() {
  return (
    <Suspense fallback={<OffersSkeleton />}>
      <OffersPageView />
    </Suspense>
  );
}
