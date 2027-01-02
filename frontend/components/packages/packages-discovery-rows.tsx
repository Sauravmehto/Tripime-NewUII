"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Heart, MessageCircle } from "lucide-react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/contact";
import { formatINR } from "@/lib/format";
import { durationLabel } from "@/lib/packages/package-display";
import { matchesPackageQuery } from "@/lib/packages/package-search";
import type { TravelPackage, WebsitePackagesRow } from "@/types";

interface PackagesDiscoveryRowsProps {
  packages: TravelPackage[];
  /** Kept for the parent's API; cards now link to a package or WhatsApp instead of filtering. */
  onExplore?: (term: string) => void;
  rowsContent?: WebsitePackagesRow[];
}

interface DiscoveryRow {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  destinations: string[];
}

const PEXELS = (id: number, width: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

// Headings describe the row only. Do not add discounts, sale claims or coupon codes here unless
// the offer is real: genuine offers belong in Admin → Deals & Offers.
const ROWS: DiscoveryRow[] = [
  {
    id: "deals-strip",
    title: "Popular getaways",
    subtitle: "Handpicked destinations travellers ask us about most",
    ctaLabel: "See all packages",
    destinations: ["Goa", "Thailand", "Andaman", "Kerala", "Maldives", "Rajasthan", "Himachal"],
  },
  {
    id: "last-minute-row",
    title: "Quick escapes",
    subtitle: "Short breaks you can plan at short notice",
    ctaLabel: "See all packages",
    destinations: ["South India", "Kerala", "Kashmir", "Shimla", "Goa", "Sikkim", "Thailand", "Andaman"],
  },
  {
    id: "honeymoon-row",
    title: "Honeymoon escapes",
    subtitle: "Stays and private experiences for couples",
    ctaLabel: "See all packages",
    destinations: ["Maldives", "Bali", "Thailand", "Sri Lanka", "Goa", "Kerala", "Andaman"],
  },
  {
    id: "pilgrimage-row",
    title: "Spiritual journeys",
    subtitle: "Pilgrimage packages and culture-led trips",
    ctaLabel: "See all packages",
    destinations: ["Char Dham", "Varanasi", "Puri", "Madurai", "Dwarka", "Ujjain", "Tirupati", "Shirdi"],
  },
  {
    id: "international-row",
    title: "International destinations",
    subtitle: "From bucket list to boarding pass",
    ctaLabel: "See all packages",
    destinations: ["Thailand", "Maldives", "Bali", "Sri Lanka", "Vietnam", "Europe", "Australia", "Dubai"],
  },
];

// Every photo below was checked by eye against its destination. Destinations with a real package use that
// package's own photo instead; one with no entry here shows a plain brand panel rather than a wrong picture.
const FALLBACK_IMAGES: Record<string, string> = {
  Goa: PEXELS(32262467, 900),
  Thailand: PEXELS(1007657, 900),
  Andaman: PEXELS(37949154, 900), // Jolly Buoy Island
  Kerala: PEXELS(962464, 900), // houseboat on the backwaters
  Maldives: PEXELS(1287460, 900),
  Rajasthan: PEXELS(3581368, 900), // fort wall above Jaipur
  Himachal: PEXELS(5205097, 900),
  Kashmir: PEXELS(25786565, 900), // shikara on Dal Lake
  Shimla: PEXELS(37454902, 900), // Himachal pines and snow peaks
  Sikkim: PEXELS(14916663, 900), // Gangtok
  "South India": PEXELS(40750154, 900), // Munnar tea hills
  "Char Dham": PEXELS(37677036, 900), // Kedarnath temple
  Varanasi: PEXELS(36565412, 900), // ghats on the Ganges
  Puri: PEXELS(33568311, 900), // Jagannath temple
  Madurai: PEXELS(39341989, 900), // Madurai temple gopuram
  Dwarka: PEXELS(32604468, 900), // Dwarka at sunset
  Ujjain: PEXELS(38087491, 900), // Ram Ghat
  Tirupati: PEXELS(36771235, 900), // Tirumala temple
  Shirdi: PEXELS(20220749, 900), // Sai Baba of Shirdi
  Bali: PEXELS(2474689, 900),
  "Sri Lanka": PEXELS(35606860, 900), // Sigiriya
  Vietnam: PEXELS(27629341, 900), // Sapa rice terraces
  Europe: PEXELS(27910257, 900), // Lucerne
  Australia: PEXELS(995765, 900), // Sydney
  Dubai: PEXELS(2044434, 900),
};

function pickPackageForDestination(packages: TravelPackage[], destination: string): TravelPackage | null {
  return packages.find((pkg) => matchesPackageQuery(pkg, destination)) ?? null;
}

interface CardData {
  key: string;
  destination: string;
  imageUrl: string;
  pkg: TravelPackage | null;
}

const SAVED_KEY = "tripime:saved-destinations";

/** Card backgrounds alternate light blue, light red across each row. */
function cardTone(index: number): string {
  return index % 2 === 0 ? "bg-[#b7d4ea] hover:bg-[#a9c9e2]" : "bg-[#f6d9d9] hover:bg-[#efcccc]";
}

function DestinationCard({
  card,
  index,
  saved,
  onToggleSave,
}: {
  card: CardData;
  index: number;
  saved: boolean;
  onToggleSave: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const { destination, imageUrl, pkg } = card;
  const href = pkg ? `/packages/${pkg.id}` : null;
  const ask = whatsappLink(`Hi Tripime, I'd like to plan a trip to ${destination}.`);
  const title = pkg ? pkg.title : destination;

  const photo = (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-linear-to-br from-primary-900 to-primary-600">
      {imageUrl && !imageFailed ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          onError={() => setImageFailed(true)}
          sizes="(min-width: 640px) 288px, 76vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      ) : null}
    </div>
  );

  return (
    <article
      className={cn(
        "group relative flex w-[76vw] max-w-72 shrink-0 snap-start flex-col rounded-[1.75rem] p-2 transition sm:w-72",
        cardTone(index),
      )}
    >
      {href ? (
        <Link
          href={href}
          aria-label={`${title}, ${pkg ? durationLabel(pkg.duration) : ""}, from ${pkg ? formatINR(pkg.price) : ""}`}
          className="rounded-[1.25rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          {photo}
        </Link>
      ) : (
        <a
          href={ask}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Plan ${destination} with an expert on WhatsApp`}
          className="rounded-[1.25rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          {photo}
        </a>
      )}

      <button
        type="button"
        onClick={onToggleSave}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${destination} from saved` : `Save ${destination}`}
        className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Heart className={cn("size-5", saved && "fill-[#ff4d5e] text-[#ff4d5e]")} aria-hidden />
      </button>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-2 sm:px-2 sm:pb-2 sm:pt-3">
        <h3 className="line-clamp-2 min-h-0 text-sm font-bold leading-snug text-ink sm:min-h-2 sm:text-[15px]">{title}</h3>
        <p className="mt-0.5 truncate text-xs text-ink-muted sm:text-sm">{pkg ? pkg.destination : "Custom trip, planned with you"}</p>

        <div className="mt-1.5 min-h-0 sm:mt-2 sm:min-h-7">
          {pkg ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#c9f1d4] px-2 py-0.5 text-[11px] font-bold text-[#14532d] sm:px-2.5 sm:py-1 sm:text-xs">
              <Clock className="size-3" aria-hidden />
              {durationLabel(pkg.duration)}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-ink-muted ring-1 ring-neutral-200 sm:px-2.5 sm:py-1 sm:text-xs">
              Plan with an expert
            </span>
          )}
        </div>

        <div className="mt-2 flex items-end justify-between gap-2 sm:mt-3">
          {pkg ? (
            <p className="min-w-0 text-ink">
              <span className="text-base font-bold tabular-nums sm:text-lg">{formatINR(pkg.price)}</span>
              {pkg.priceNote ? (
                <span className="ml-1.5 text-[11px] text-ink-muted sm:text-xs">· {pkg.priceNote}</span>
              ) : null}
            </p>
          ) : (
            <a
              href={ask}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold text-success-700 ring-1 ring-neutral-200 transition hover:bg-success-50 sm:min-h-11 sm:px-4 sm:text-sm"
            >
              <MessageCircle className="size-4" aria-hidden />
              Ask an expert
            </a>
          )}
        </div>
        {pkg ? <p className="mt-0.5 text-[11px] text-ink-subtle sm:mt-1 sm:text-xs">Final price confirmed by an expert</p> : null}
      </div>
    </article>
  );
}

function RowRail({
  row,
  packages,
  saved,
  toggleSaved,
}: {
  row: DiscoveryRow;
  packages: TravelPackage[];
  saved: Set<string>;
  toggleSaved: (key: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: true });

  const cards = useMemo<CardData[]>(
    () =>
      row.destinations.map((destination) => {
        const pkg = pickPackageForDestination(packages, destination);
        return {
          key: destination,
          destination,
          imageUrl: pkg?.imageUrl || FALLBACK_IMAGES[destination] || "",
          pkg,
        };
      }),
    [packages, row.destinations],
  );

  const syncEdges = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    const left = node.scrollLeft > 4;
    const right = node.scrollLeft + node.clientWidth < node.scrollWidth - 4;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    syncEdges();
    window.addEventListener("resize", syncEdges);
    return () => window.removeEventListener("resize", syncEdges);
  }, [syncEdges, cards.length]);

  function scroll(dir: -1 | 1) {
    const node = ref.current;
    if (!node) return;
    node.scrollBy({ left: dir * Math.min(node.clientWidth * 0.86, 600), behavior: "smooth" });
  }

  const arrow =
    "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-medium transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 sm:flex";

  return (
    <section id={row.id} aria-labelledby={`${row.id}-title`} className="min-w-0 scroll-mt-24">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={`${row.id}-title`} className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {row.title}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{row.subtitle}</p>
        </div>
        <a
          href="#all-packages"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-[#f4f2f0] px-5 text-sm font-semibold text-ink transition hover:bg-[#e9e6e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          {row.ctaLabel}
        </a>
      </div>

      <div className="relative">
        <div
          ref={ref}
          onScroll={syncEdges}
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 py-1"
        >
          {cards.map((card, index) => (
            <DestinationCard
              key={card.key}
              card={card}
              index={index}
              saved={saved.has(card.key)}
              onToggleSave={() => toggleSaved(card.key)}
            />
          ))}
        </div>
        {edges.left && (
          <button type="button" onClick={() => scroll(-1)} className={cn(arrow, "-left-5")} aria-label={`Scroll ${row.title} left`}>
            <ChevronLeft className="size-5" aria-hidden />
          </button>
        )}
        {edges.right && (
          <button type="button" onClick={() => scroll(1)} className={cn(arrow, "-right-5")} aria-label={`Scroll ${row.title} right`}>
            <ChevronRight className="size-5" aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}

export function PackagesDiscoveryRows({ packages, rowsContent = [] }: PackagesDiscoveryRowsProps) {
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const rows = useMemo(
    () =>
      ROWS.map((row) => {
        const override = rowsContent.find((item) => item.id === row.id);
        return {
          ...row,
          title: override?.title || row.title,
          subtitle: override?.subtitle || row.subtitle,
          ctaLabel: override?.ctaLabel || row.ctaLabel,
        };
      }),
    [rowsContent],
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of saved destinations on arrival
      if (raw) setSaved(new Set(JSON.parse(raw) as string[]));
    } catch {
      /* ignore */
    }
  }, []);

  const toggleSaved = useCallback((key: string) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify([...next]));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  // Rows render even with no packages loaded (e.g. API down): cards fall back to a
  // destination photo and WhatsApp, and the hero tabs need these anchors to exist.
  return (
    <section className="bg-canvas py-6 sm:py-8">
      <Container className="max-w-6xl space-y-10 sm:space-y-12">
        {rows.map((row) => (
          <RowRail key={row.id} row={row} packages={packages} saved={saved} toggleSaved={toggleSaved} />
        ))}
      </Container>
    </section>
  );
}
