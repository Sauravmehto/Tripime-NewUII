import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  X,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { HELPLINE_DISPLAY, telLink, whatsappLink } from "@/lib/contact";
import { formatINR } from "@/lib/format";
import type { GroupTripDetails } from "@/lib/packages/group-trip-details";
import type { InfluencerTrip } from "@/lib/packages/influencer-trips";

interface Props {
  trip: InfluencerTrip;
  details: GroupTripDetails;
}

export function GroupTripDetailView({ trip, details }: Props) {
  const advisorLink = whatsappLink(
    `Hi Tripime, I'm interested in the ${trip.destination} group trip (${trip.dates}). Please share availability and details.`,
  );

  const facts = [
    { icon: CalendarDays, label: "Next departure", value: trip.dates },
    { icon: Clock, label: "Duration", value: trip.duration },
    { icon: Users, label: "Group size", value: details.groupSize },
    { icon: MapPin, label: "Route", value: trip.route.join(" → ") },
  ];

  return (
    <div className="pb-28 lg:pb-16">
      {/* Hero */}
      <section className="relative isolate min-h-[22rem] overflow-hidden bg-primary-900 sm:min-h-[26rem]">
        <Image src={trip.image} alt={trip.imageAlt} fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink/95 via-ink/45 to-ink/20" />
        <div className="mx-auto flex min-h-[22rem] w-full max-w-7xl flex-col justify-between px-4 py-5 sm:min-h-[26rem] sm:px-6 lg:px-8">
          <Link
            href="/packages#influencer-trips"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            All group trips
          </Link>
          <div className="max-w-3xl text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink">
              Tripime group trip · {trip.destination}
            </span>
            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{trip.title}</h1>
            <p className="mt-3 text-sm text-white/85 sm:text-base">{details.overview}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-8 lg:pt-10">
        <div className="min-w-0 space-y-8">
          {/* Key facts */}
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-neutral-200 bg-white p-3 shadow-xs">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">
                  <Icon className="size-3.5" aria-hidden />
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          {/* Highlights */}
          <section>
            <h2 className="text-lg font-bold text-ink">Trip highlights</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {details.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-ink">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary-700" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </section>

          {/* Itinerary */}
          <section>
            <h2 className="text-lg font-bold text-ink">How the trip is planned</h2>
            <p className="mt-1 text-sm text-ink-muted">Day by day. Timings can shift with weather and flights.</p>
            <ol className="mt-4 space-y-0">
              {details.itinerary.map((day, i) => (
                <li key={day.title} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < details.itinerary.length - 1 && (
                    <span aria-hidden className="absolute left-[1.0625rem] top-9 bottom-0 w-px bg-primary-200" />
                  )}
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white">
                    D{i + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="text-sm font-semibold text-ink">{day.title}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{day.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Stays */}
          <section className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-xs">
            <BedDouble className="mt-0.5 size-5 shrink-0 text-primary-700" aria-hidden />
            <div>
              <h2 className="text-sm font-bold text-ink">Where you’ll stay</h2>
              <p className="mt-1 text-sm text-ink-muted">{details.stays}</p>
            </div>
          </section>

          {/* Inclusions */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <h2 className="text-sm font-bold text-ink">What’s included</h2>
              <ul className="mt-3 space-y-2">
                {details.included.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-ink">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              <h2 className="text-sm font-bold text-ink">Not included</h2>
              <ul className="mt-3 space-y-2">
                {details.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-ink-muted">
                    <X className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Moments */}
          <section>
            <h2 className="text-lg font-bold text-ink">Trip moments</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {trip.moments.map((m) => (
                <div key={m.src} className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <Image src={m.src} alt={m.alt} fill sizes="(max-width: 1024px) 50vw, 400px" className="object-cover" />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Booking card (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-neutral-200 bg-white p-5 shadow-medium">
            <p className="text-xs text-ink-muted">Starting from</p>
            <p className="text-2xl font-bold tabular-nums text-ink">
              {formatINR(trip.price)}
              <span className="text-sm font-medium text-ink-muted"> / person</span>
            </p>
            <p className="mt-1 text-xs text-ink-subtle">Twin sharing. Final price depends on dates and room type.</p>
            <a
              href={advisorLink}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "accent", size: "xl", className: "mt-4 w-full" })}
            >
              <MessageCircle className="size-5" aria-hidden />
              Talk to an advisor
            </a>
            <a
              href={telLink()}
              className={buttonClasses({ variant: "outline", size: "lg", className: "mt-2 w-full" })}
            >
              <Phone className="size-4" aria-hidden />
              Call {HELPLINE_DISPLAY}
            </a>
            <p className="mt-3 text-center text-xs text-ink-subtle">No payment needed to ask. We reply on WhatsApp.</p>
          </div>
        </aside>
      </div>

      {/* Sticky action bar (phones), sits above the bottom tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(3rem+1px+env(safe-area-inset-bottom))] z-40 border-t border-neutral-200 bg-white/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <p className="text-ink">
            <span className="text-[10px] text-ink-muted">from </span>
            <span className="text-lg font-bold tabular-nums">{formatINR(trip.price)}</span>
            <span className="text-[10px] text-ink-muted"> / person</span>
          </p>
          <a
            href={advisorLink}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: "accent", size: "lg", className: "shrink-0" })}
          >
            <MessageCircle className="size-4" aria-hidden />
            Talk to an advisor
          </a>
        </div>
      </div>
    </div>
  );
}
