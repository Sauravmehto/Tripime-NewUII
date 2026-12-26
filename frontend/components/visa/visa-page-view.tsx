"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  type LucideIcon,
  Map,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { getVisaPageContent } from "@/lib/api/website";
import { filterVisaProducts, type VisaFiltersState } from "@/lib/visa/visa-flow";
import {
  VISA_FILTER_DEFAULTS,
  type GridMapView,
  type VisaDeliveryFilter,
  type VisaDocumentFilter,
  type VisaHolidayFilter,
  type VisaTypeFilter,
} from "@/lib/visa/visa-data";
import { VisaPopularGrid } from "./visa-popular-grid";
import type { WebsiteVisaPage } from "@/types";

export function VisaPageView() {
  const [filters, setFilters] = useState<VisaFiltersState>(VISA_FILTER_DEFAULTS);
  const [view, setView] = useState<GridMapView>("grid");
  const [visaPageCms, setVisaPageCms] = useState<WebsiteVisaPage | null>(null);
  const items = filterVisaProducts(filters);
  useEffect(() => {
    let cancelled = false;
    async function loadPageCms() {
      const data = await getVisaPageContent().catch(() => null);
      if (!cancelled) setVisaPageCms(data);
    }
    void loadPageCms();
    return () => {
      cancelled = true;
    };
  }, []);
  const filterCells: FilterCellConfig[] = [
    {
      id: "visa-delivery",
      label: visaPageCms?.filters.deliveryLabel || "VISA DELIVERY",
      value: filters.delivery,
      options: [
        { id: "any_time", label: visaPageCms?.filters.deliveryAnyTime || "Any Time" },
        { id: "within_7_days", label: visaPageCms?.filters.deliveryWithin7Days || "Within 7 Days" },
        { id: "within_30_days", label: visaPageCms?.filters.deliveryWithin30Days || "Within 30 Days" },
      ],
      icon: Clock3,
      onChange: (next) => setFilters((prev) => ({ ...prev, delivery: next as VisaDeliveryFilter })),
    },
    {
      id: "visa-type",
      label: visaPageCms?.filters.typeLabel || "TYPE",
      value: filters.type,
      options: [
        { id: "all", label: visaPageCms?.filters.typeAll || "All Visa Types" },
        { id: "e_visa", label: visaPageCms?.filters.typeEVisa || "E-Visa" },
        { id: "sticker", label: visaPageCms?.filters.typeSticker || "Sticker" },
        { id: "dac", label: visaPageCms?.filters.typeDac || "DAC" },
        { id: "eta", label: visaPageCms?.filters.typeEta || "ETA" },
      ],
      icon: BadgeCheck,
      onChange: (next) => setFilters((prev) => ({ ...prev, type: next as VisaTypeFilter })),
    },
    {
      id: "visa-documents",
      label: visaPageCms?.filters.documentsLabel || "DOCUMENTS",
      value: filters.documents,
      options: [
        { id: "any_documents", label: visaPageCms?.filters.documentsAny || "Any Documents" },
        { id: "passport_photo", label: visaPageCms?.filters.documentsPassportPhoto || "Passport + Photo" },
        { id: "expert_checked", label: visaPageCms?.filters.documentsExpertChecked || "Expert Checked" },
      ],
      icon: FileText,
      onChange: (next) => setFilters((prev) => ({ ...prev, documents: next as VisaDocumentFilter })),
    },
    {
      id: "visa-holidays",
      label: visaPageCms?.filters.holidaysLabel || "HOLIDAYS",
      value: filters.holidays,
      options: [
        { id: "any", label: visaPageCms?.filters.holidaysAny || "Select Dates" },
        { id: "december", label: visaPageCms?.filters.holidaysDecember || "December" },
        { id: "january", label: visaPageCms?.filters.holidaysJanuary || "January" },
      ],
      icon: CalendarDays,
      onChange: (next) => setFilters((prev) => ({ ...prev, holidays: next as VisaHolidayFilter })),
    },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FCFCFD] pb-24">
      <section id="top" className="relative pb-6 sm:pb-8">
        <div className="mx-auto w-full max-w-7xl px-4 pt-3 sm:px-6 sm:pt-4 lg:px-8">
          <div className="relative isolate h-60 overflow-hidden rounded-[1.75rem] sm:h-72 sm:rounded-[2.5rem] lg:h-80">
            <Image
              src={
                visaPageCms?.hero.imageUrl ||
                "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=1920"
              }
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              unoptimized
              priority
            />
            <div className="absolute inset-0 bg-linear-to-b from-ink/35 via-ink/25 to-ink/45" />
            <div className="absolute inset-x-0 top-0 flex justify-center px-6 pt-9 text-center sm:pt-12">
              <div>
                <h1 className="text-3xl font-extrabold leading-tight tracking-tight [text-shadow:0_2px_14px_rgb(0_0_0/0.35)] sm:text-4xl lg:text-5xl">
                  <span className="text-[#357bbd]">{visaPageCms?.hero.titleLine1 || "Your holiday,"}</span>
                  <br />
                  <span className="text-[#E14D55]">{visaPageCms?.hero.titleLine2 || "planned by experts"}</span>
                </h1>
                <p className="mx-auto mt-2 max-w-md text-sm font-medium text-white/90 [text-shadow:0_1px_8px_rgb(0_0_0/0.4)] sm:text-base">
                  {visaPageCms?.hero.subtitle ||
                    "Compare curated packages. Final prices are confirmed by a real Tripime expert."}
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto -mt-14 max-w-5xl rounded-[1.75rem] border border-neutral-200/80 bg-white p-3 shadow-elevated sm:-mt-20 sm:rounded-[2rem] sm:p-5">
            <div className="mx-auto grid w-full max-w-[760px] grid-cols-2 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white px-2 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.06)] sm:mt-1 sm:rounded-[28px] sm:px-3 sm:py-2 md:flex md:items-stretch md:rounded-full md:px-4 md:py-2.5">
              {filterCells.map((cell, index) => (
                <FilterCell key={cell.id} {...cell} index={index} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {view === "grid" ? (
        <VisaPopularGrid items={items} labels={visaPageCms?.grid} />
      ) : (
        <section className="mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-7 lg:px-10">
          <div className="flex min-h-[60vh] items-center justify-center rounded-3xl border border-dashed border-[#D4D8E0] bg-white/70">
            <div className="text-center">
              <p className="text-lg font-semibold text-ink">{visaPageCms?.map.title || "Map view coming soon"}</p>
              <p className="mt-2 text-sm text-ink-muted">
                {visaPageCms?.map.subtitle ||
                  "Grid view is fully available now. Switch back to continue browsing visa cards."}
              </p>
            </div>
          </div>
        </section>
      )}

      <div
        id="grid-map-view-switcher-v2"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-[999] flex -translate-x-1/2 items-center rounded-[30px] border border-[#E8E8E8] bg-white px-3 py-2.5 drop-shadow-[0_20px_50px_rgba(0,0,0,0.20)] sm:px-5 sm:py-3"
        style={{ opacity: 1, pointerEvents: "all" }}
      >
        <button
          className="cursor-pointer border-r border-[#E8E8E8] pr-3 sm:pr-4"
          onClick={() => setView("grid")}
          aria-label={visaPageCms?.switcher.gridAriaLabel || "Grid view"}
        >
          <LayoutGrid className={cn("size-5 sm:size-6", view === "grid" ? "text-[#5057EA]" : "text-[#69727B]")} />
        </button>
        <button
          className="cursor-pointer pl-3 sm:pl-4"
          onClick={() => setView("map")}
          aria-label={visaPageCms?.switcher.mapAriaLabel || "Map view"}
        >
          <Map className={cn("size-5 sm:size-6", view === "map" ? "text-[#5057EA]" : "text-[#69727B]")} />
        </button>
      </div>
    </div>
  );
}

interface FilterCellConfig {
  id: string;
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (value: string) => void;
  icon: LucideIcon;
}

function FilterCell({
  id,
  label,
  value,
  options,
  onChange,
  icon: Icon,
  index,
}: FilterCellConfig & { index: number }) {
  const mobileBorders = cn(
    index === 0 && "border-b border-r",
    index === 1 && "border-b",
    index === 2 && "border-r",
  );

  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-col justify-center border-[#E8E8E8] px-2.5 py-2.5 focus-within:z-[1] focus-within:ring-2 focus-within:ring-primary-400/60 focus-within:ring-inset sm:px-3 sm:py-2.5 md:flex-1 md:py-2",
        mobileBorders,
        index < 3 && "md:border-r md:border-b-0",
      )}
    >
      <label htmlFor={id} className="pl-[26px] text-[10px] font-semibold uppercase tracking-wide text-[#8A9099] sm:text-[10px] md:text-[11px]">
        {label}
      </label>
      <div className="relative mt-0.5 flex items-center gap-2">
        <Icon className="size-[18px] shrink-0 text-[#4B5563]" aria-hidden />
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[40px] min-w-0 flex-1 truncate appearance-none bg-transparent pr-6 text-base font-semibold text-[#1A1D1F] outline-none sm:min-h-[36px] sm:text-sm md:text-sm"
          aria-label={label}
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0.5 top-1/2 size-3.5 -translate-y-1/2 text-[#69727B]" aria-hidden />
      </div>
    </div>
  );
}

