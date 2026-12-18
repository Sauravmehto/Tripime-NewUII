"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  LoaderCircle,
  LocateFixed,
  MapPin,
  Minus,
  Plane,
  Plus,
  Search,
  User,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useCurrentCity } from "@/lib/packages/use-current-city";
import {
  BUDGET_BANDS,
  DEPARTURE_CITIES,
  DESTINATIONS_BY_TRIP,
  QUICK_CITIES,
  guestsLabel,
  nextMonths,
  type HolidaySearch,
  type TripType,
} from "@/lib/packages/search-options";

type FieldId = "from" | "to" | "when" | "who";

const STORAGE_KEY = "tripime:from-city";

const INITIAL: HolidaySearch = {
  from: "",
  trip: null,
  destination: "",
  month: "",
  adults: 2,
  children: 0,
  rooms: 1,
  budgetId: "any",
};

interface HolidaySearchBarProps {
  onSearch: (search: HolidaySearch) => void;
}

const panel =
  "absolute left-0 top-full z-30 mt-2 w-full min-w-[17rem] rounded-2xl border border-neutral-200 bg-white p-3 shadow-elevated sm:w-[22rem]";

const optionBtn =
  "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium text-ink transition hover:bg-neutral-100";

/**
 * One-line pill search (departure city, destination, month, travellers) in the style of a modern
 * travel marketplace. Every field is optional: an empty field means "no preference".
 */
export function HolidaySearchBar({ onSearch }: HolidaySearchBarProps) {
  const baseId = useId();
  const months = useMemo(() => nextMonths(12), []);
  const [search, setSearch] = useState<HolidaySearch>(INITIAL);
  const [open, setOpen] = useState<FieldId | null>(null);
  const [roomsTouched, setRoomsTouched] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fromTouched = useRef(false);

  const { status, locate } = useCurrentCity((city) => {
    if (fromTouched.current) return;
    fromTouched.current = true;
    setSearch((prev) => ({ ...prev, from: city }));
    try {
      localStorage.setItem(STORAGE_KEY, city);
    } catch {
      /* private mode: fine, just not remembered */
    }
    setOpen(null);
  });

  // Remember the last departure city so repeat visitors skip it.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && !fromTouched.current) {
        fromTouched.current = true;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the remembered city on arrival
        setSearch((prev) => ({ ...prev, from: saved }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Close the open panel on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function patch(next: Partial<HolidaySearch>) {
    setSearch((prev) => ({ ...prev, ...next }));
  }

  function chooseCity(name: string) {
    const clean = name.trim();
    fromTouched.current = true;
    patch({ from: clean });
    try {
      if (clean) localStorage.setItem(STORAGE_KEY, clean);
    } catch {
      /* ignore */
    }
    setOpen(null);
  }

  function setAdults(adults: number) {
    setSearch((prev) => ({ ...prev, adults, rooms: roomsTouched ? prev.rooms : Math.ceil(adults / 2) }));
  }

  function toggleTrip(value: TripType) {
    setSearch((prev) => ({ ...prev, trip: prev.trip === value ? null : value }));
  }

  const cityMatches = useMemo(() => {
    const q = search.from.trim().toLowerCase();
    if (!q) return QUICK_CITIES;
    return DEPARTURE_CITIES.map((c) => c.name).filter((name) => name.toLowerCase().includes(q));
  }, [search.from]);

  const destinationOptions = useMemo(() => {
    const pool = search.trip
      ? DESTINATIONS_BY_TRIP[search.trip]
      : [...DESTINATIONS_BY_TRIP.domestic, ...DESTINATIONS_BY_TRIP.international];
    const q = search.destination.trim().toLowerCase();
    return q ? pool.filter((name) => name.toLowerCase().includes(q)) : pool;
  }, [search.trip, search.destination]);

  function submit() {
    setOpen(null);
    onSearch({
      ...search,
      from: search.from.trim(),
      destination: search.destination.trim(),
    });
  }

  const field = (id: FieldId, icon: ReactNode, label: string, children: ReactNode, popover: ReactNode, className?: string) => (
    <div className={cn("relative min-w-0", className)}>
      <div
        className={cn(
          "flex min-h-14 items-center gap-3 rounded-2xl px-4 transition sm:min-h-[3.25rem] sm:rounded-full",
          open === id ? "bg-neutral-100" : "hover:bg-neutral-50",
        )}
      >
        <span className="shrink-0 text-ink" aria-hidden>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">{label}</span>
          {children}
        </div>
      </div>
      {open === id && popover}
    </div>
  );

  const textInput =
    "block w-full min-w-0 truncate bg-transparent text-sm font-medium text-ink placeholder:font-normal placeholder:text-ink-subtle focus:outline-none";

  const triggerBtn = (id: FieldId, text: string, placeholder: string) => (
    <button
      type="button"
      onClick={() => setOpen(open === id ? null : id)}
      aria-expanded={open === id}
      aria-controls={`${baseId}-${id}`}
      className="block w-full truncate text-left text-sm font-medium text-ink after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
    >
      {text || <span className="font-normal text-ink-subtle">{placeholder}</span>}
    </button>
  );

  return (
    <div ref={rootRef}>
      <div className="flex flex-col rounded-3xl border border-neutral-300 bg-white p-1 sm:flex-row sm:items-stretch sm:rounded-full">
        {field(
          "from",
          <Plane className="size-5" />,
          "Leaving from",
          <input
            value={search.from}
            onChange={(e) => {
              fromTouched.current = true;
              patch({ from: e.target.value });
              setOpen("from");
            }}
            onFocus={() => setOpen("from")}
            placeholder="Your city"
            aria-label="Departure city"
            autoComplete="off"
            className={textInput}
          />,
          <div id={`${baseId}-from`} className={panel}>
            <button
              type="button"
              onClick={locate}
              disabled={status === "locating"}
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-primary-700 transition hover:bg-primary-50 disabled:opacity-70"
            >
              {status === "locating" ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : (
                <LocateFixed className="size-4" aria-hidden />
              )}
              {status === "locating" ? "Finding you…" : "Use my current location"}
            </button>
            <p role="status" className="px-3 pb-1 text-xs text-ink-muted">
              {status === "denied" && "Location is off. Pick your city below."}
              {status === "unavailable" && "We couldn't read your location. Pick your city below."}
              {status === "outside" && "You seem to be outside our departure cities. Pick the nearest one."}
              {status === "idle" && "Your location stays on your device."}
            </p>
            <ul className="max-h-56 overflow-y-auto" aria-label="Departure cities">
              {cityMatches.length === 0 ? (
                <li className="px-3 py-2 text-sm text-ink-muted">No match. Keep typing your city.</li>
              ) : (
                cityMatches.map((name) => (
                  <li key={name}>
                    <button type="button" onClick={() => chooseCity(name)} className={optionBtn}>
                      <MapPin className="size-4 text-ink-subtle" aria-hidden />
                      <span className="flex-1">{name}</span>
                      {search.from === name && <Check className="size-4 text-primary-700" aria-hidden />}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>,
          "sm:flex-[1.1] sm:border-r sm:border-neutral-200 border-b border-neutral-200 sm:border-b-0",
        )}

        {field(
          "to",
          <MapPin className="size-5" />,
          "Where to?",
          <input
            value={search.destination}
            onChange={(e) => {
              patch({ destination: e.target.value });
              setOpen("to");
            }}
            onFocus={() => setOpen("to")}
            placeholder="Goa, Dubai, Kerala…"
            aria-label="Destination"
            autoComplete="off"
            className={textInput}
          />,
          <div id={`${baseId}-to`} className={panel}>
            <p className="px-3 pb-1 pt-0.5 text-xs font-semibold text-ink-subtle">
              {search.trip === "domestic"
                ? "Popular in India"
                : search.trip === "international"
                  ? "Popular abroad"
                  : "Popular destinations"}
            </p>
            <ul className="max-h-56 overflow-y-auto" aria-label="Destinations">
              {destinationOptions.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => {
                      patch({ destination: name });
                      setOpen("when");
                    }}
                    className={optionBtn}
                  >
                    <MapPin className="size-4 text-ink-subtle" aria-hidden />
                    <span className="flex-1">{name}</span>
                    {search.destination === name && <Check className="size-4 text-primary-700" aria-hidden />}
                  </button>
                </li>
              ))}
              {search.destination.trim() && !destinationOptions.includes(search.destination.trim()) && (
                <li>
                  <button type="button" onClick={() => setOpen("when")} className={optionBtn}>
                    <Search className="size-4 text-ink-subtle" aria-hidden />
                    Search “{search.destination.trim()}”
                  </button>
                </li>
              )}
            </ul>
            {search.destination && (
              <button
                type="button"
                onClick={() => patch({ destination: "" })}
                className="mt-1 w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-ink-muted transition hover:bg-neutral-100"
              >
                Clear, surprise me
              </button>
            )}
          </div>,
          "sm:flex-[1.3] sm:border-r sm:border-neutral-200 border-b border-neutral-200 sm:border-b-0",
        )}

        {field(
          "when",
          <CalendarDays className="size-5" />,
          "When",
          triggerBtn("when", search.month, "Any month"),
          <div id={`${baseId}-when`} className={cn(panel, "sm:w-[22rem]")}>
            <div className="grid grid-cols-3 gap-2">
              {months.map((m) => {
                const on = search.month === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      patch({ month: on ? "" : m.value });
                      setOpen("who");
                    }}
                    className={cn(
                      "flex min-h-12 flex-col items-center justify-center rounded-xl border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                      on
                        ? "border-ink bg-ink text-white"
                        : "border-neutral-200 bg-white text-ink hover:border-neutral-400",
                    )}
                  >
                    {m.short}
                    <span className="text-[10px] font-medium opacity-70">{m.year}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                patch({ month: "" });
                setOpen("who");
              }}
              className="mt-2 w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-ink-muted transition hover:bg-neutral-100"
            >
              I’m flexible on dates
            </button>
          </div>,
          "sm:flex-[0.9] sm:border-r sm:border-neutral-200 border-b border-neutral-200 sm:border-b-0",
        )}

        {field(
          "who",
          <User className="size-5" />,
          "Travellers",
          triggerBtn("who", guestsLabel(search.adults, search.children, search.rooms), "Add travellers"),
          <div id={`${baseId}-who`} className={cn(panel, "sm:left-auto sm:right-0")}>
            <div className="space-y-1">
              <Stepper label="Adults" value={search.adults} min={1} max={9} onChange={setAdults} />
              <Stepper
                label="Children"
                value={search.children}
                min={0}
                max={6}
                onChange={(children) => patch({ children })}
              />
              <Stepper
                label="Rooms"
                value={search.rooms}
                min={1}
                max={6}
                onChange={(rooms) => {
                  setRoomsTouched(true);
                  patch({ rooms });
                }}
              />
            </div>
            <label className="mt-3 block border-t border-neutral-100 pt-3">
              <span className="text-xs font-semibold text-ink-subtle">Budget per person</span>
              <select
                value={search.budgetId}
                onChange={(e) => patch({ budgetId: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm font-medium text-ink focus:border-ink focus:outline-none"
              >
                {BUDGET_BANDS.map((band) => (
                  <option key={band.id} value={band.id}>
                    {band.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="mt-3 min-h-11 w-full rounded-full bg-ink text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Done
            </button>
          </div>,
          "sm:flex-[1] border-b border-neutral-200 sm:border-b-0",
        )}

        <div className="flex items-center p-2 sm:pl-1">
          <button
            type="button"
            onClick={submit}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#4B57EA] px-7 text-sm font-semibold text-white transition hover:bg-[#3D47CC] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 sm:w-auto"
          >
            <Search className="size-4 sm:hidden" aria-hidden />
            Search
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
        {(
          [
            ["domestic", "Within India"],
            ["international", "International"],
          ] as const
        ).map(([value, label]) => {
          const on = search.trip === value;
          return (
            <button
              key={value}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => toggleTrip(value)}
              className="inline-flex min-h-9 items-center gap-2 text-sm text-ink focus-visible:outline-none"
            >
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded border-2 transition",
                  on ? "border-ink bg-ink text-white" : "border-neutral-500 bg-white",
                )}
                aria-hidden
              >
                {on && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              {label}
            </button>
          );
        })}
        <span className="text-xs text-ink-subtle">No payment until your plan is final.</span>
      </div>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center justify-between px-1 py-1">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="flex size-10 items-center justify-center rounded-full border border-neutral-300 text-ink transition hover:bg-neutral-100 active:scale-90 disabled:opacity-30"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <span aria-live="polite" className="w-5 text-center text-base font-bold tabular-nums text-ink">
          {value}
        </span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="flex size-10 items-center justify-center rounded-full border border-neutral-300 text-ink transition hover:bg-neutral-100 active:scale-90 disabled:opacity-30"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
