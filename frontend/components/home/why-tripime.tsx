import { Clock, Headphones, MapPin, Plane, Shield, Ticket } from "lucide-react";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { FlightGlobe } from "@/components/home/flight-globe";

const STATS = [
  { icon: Plane, value: "74+", label: "Airlines" },
  { icon: MapPin, value: "200+", label: "Sectors" },
  { icon: Ticket, value: "50,000+", label: "Seats" },
];

const PERKS = [
  { icon: Shield, title: "Secure Booking", body: "Your bookings are protected with industry-standard security" },
  { icon: Clock, title: "Instant PNR", body: "Get your booking confirmation instantly" },
  { icon: Headphones, title: "24/7 Support", body: "Our team is always here to help you" },
];

export function WhyTripime() {
  return (
    <Section className="overflow-hidden bg-white">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
        <Reveal>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="text-sm font-semibold text-[#0b7a9e]">Why choose us</span>
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
                Embark on your next journey effortlessly!
              </h2>
              <p className="text-pretty text-[15px] leading-relaxed text-ink-muted sm:text-base">
                Visit our website to book your flight tickets seamlessly. Discover a user-friendly interface,
                competitive prices, and a hassle-free booking experience. Fly with confidence, as we connect you to a
                world of destinations. Your dream getaway is just a click away! Bon voyage!
              </p>
            </div>

            <dl className="grid grid-cols-3 divide-x divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
              {STATS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex flex-col gap-0.5 px-3 py-4 sm:px-5">
                  <Icon className="mb-2 size-5 text-[#0b7a9e]" strokeWidth={1.75} aria-hidden />
                  <dt className="order-last text-xs text-ink-muted sm:text-sm">{label}</dt>
                  <dd className="text-xl font-bold tabular-nums tracking-tight text-ink sm:text-3xl">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="grid gap-3 sm:grid-cols-3">
              {PERKS.map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="group flex flex-col gap-3 rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-soft transition-shadow duration-500 hover:shadow-medium"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-[#e8f6fb] text-[#0b7a9e] transition-colors duration-300 group-hover:bg-[#0b7a9e] group-hover:text-white">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold text-ink">{title}</h3>
                    <p className="text-xs leading-relaxed text-ink-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="relative">
          <div className="mx-auto w-full max-w-[520px]">
            <FlightGlobe />
          </div>
          <div className="absolute -bottom-5 left-3 max-w-[230px] rounded-xl border border-neutral-200/70 bg-white p-4 shadow-elevated sm:-left-6 sm:max-w-xs">
            <div className="mb-2 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-success-50 text-success-700">
                <Shield className="size-4.5" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-ink sm:text-base">Trusted Platform</span>
            </div>
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              Join thousands of happy travelers who book with us daily
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
