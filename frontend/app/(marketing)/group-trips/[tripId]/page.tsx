import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/motion/page-transition";
import { GroupTripDetailView } from "@/components/packages/group-trip-detail-view";
import { GROUP_TRIP_DETAILS } from "@/lib/packages/group-trip-details";
import { INFLUENCER_TRIPS } from "@/lib/packages/influencer-trips";

type Props = { params: Promise<{ tripId: string }> };

function findTrip(tripId: string) {
  const trip = INFLUENCER_TRIPS.find((t) => t.id === tripId);
  const details = GROUP_TRIP_DETAILS[tripId];
  return trip && details ? { trip, details } : null;
}

export function generateStaticParams() {
  return INFLUENCER_TRIPS.map((trip) => ({ tripId: trip.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = findTrip((await params).tripId);
  if (!found) return { title: "Group trip" };
  return { title: found.trip.title, description: found.details.overview };
}

export default async function GroupTripPage({ params }: Props) {
  const found = findTrip((await params).tripId);
  if (!found) notFound();
  return (
    <PageTransition>
      <GroupTripDetailView trip={found.trip} details={found.details} />
    </PageTransition>
  );
}
