import type { Metadata } from "next";
import { Suspense } from "react";
import { OffersPageView } from "@/components/offers/offers-page-view";

export const metadata: Metadata = {
  title: "Offers Zone",
  description:
    "Discover Tripime travel offers across holidays, hotels, bank deals and activities.",
};

/** Shown while the page reads its URL filter, in place of a blank flash. */
function OffersSkeleton() {
  return (
    <div className="bg-canvas" aria-busy="true" aria-label="Loading offers">
      <div className="h-[26rem] bg-linear-to-br from-primary-900 via-primary-800 to-primary-700" />
      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-neutral-200/80" />
        ))}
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
