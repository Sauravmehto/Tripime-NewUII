"use client";

import { useState } from "react";
import {
  ChevronDown,
  Map,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { filterVisaProducts, type VisaFiltersState } from "@/lib/visa/visa-flow";
import {
  VISA_DELIVERY_OPTIONS,
  VISA_DOCUMENT_OPTIONS,
  VISA_FILTER_DEFAULTS,
  VISA_HOLIDAY_OPTIONS,
  VISA_TYPE_OPTIONS,
  type GridMapView,
  type VisaDeliveryFilter,
  type VisaDocumentFilter,
  type VisaHolidayFilter,
  type VisaTypeFilter,
} from "@/lib/visa/visa-data";
import { VisaPopularGrid } from "./visa-popular-grid";

export function VisaPageView() {
  const [filters, setFilters] = useState<VisaFiltersState>(VISA_FILTER_DEFAULTS);
  const [view, setView] = useState<GridMapView>("grid");
  const items = filterVisaProducts(filters);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FCFCFD] pb-24">
      <section className="mx-auto max-w-[1400px] px-4 sm:px-7 lg:px-10">
        <div className="mx-auto mt-4 grid w-full max-w-[760px] grid-cols-1 overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-white px-2 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.06)] sm:mt-6 sm:grid-cols-2 sm:rounded-[28px] sm:px-3 md:grid-cols-4 md:rounded-[32px] md:px-4 md:py-2.5">
          <FilterSelect
            label="Visa delivery:"
            value={filters.delivery}
            options={VISA_DELIVERY_OPTIONS}
            onChange={(next) => setFilters((prev) => ({ ...prev, delivery: next as VisaDeliveryFilter }))}
            colorDot="bg-[#39C27A]"
          />
          <FilterSelect
            label="Type:"
            value={filters.type}
            options={VISA_TYPE_OPTIONS}
            onChange={(next) => setFilters((prev) => ({ ...prev, type: next as VisaTypeFilter }))}
            colorDot="bg-[#5C7CFA]"
          />
          <FilterSelect
            label="Documents:"
            value={filters.documents}
            options={VISA_DOCUMENT_OPTIONS}
            onChange={(next) => setFilters((prev) => ({ ...prev, documents: next as VisaDocumentFilter }))}
            colorDot="bg-[#F2B75D]"
          />
          <FilterSelect
            label="Holidays:"
            value={filters.holidays}
            options={VISA_HOLIDAY_OPTIONS}
            onChange={(next) => setFilters((prev) => ({ ...prev, holidays: next as VisaHolidayFilter }))}
            colorDot="bg-[#EF5DA8]"
            isLast
          />
        </div>
      </section>

      {view === "grid" ? (
        <VisaPopularGrid items={items} />
      ) : (
        <section className="mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-7 lg:px-10">
          <div className="flex min-h-[60vh] items-center justify-center rounded-3xl border border-dashed border-[#D4D8E0] bg-white/70">
            <div className="text-center">
              <p className="text-lg font-semibold text-ink">Map view coming soon</p>
              <p className="mt-2 text-sm text-ink-muted">
                Grid view is fully available now. Switch back to continue browsing visa cards.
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
          aria-label="Grid view"
        >
          <LayoutGrid className={cn("size-5 sm:size-6", view === "grid" ? "text-[#5057EA]" : "text-[#69727B]")} />
        </button>
        <button className="cursor-pointer pl-3 sm:pl-4" onClick={() => setView("map")} aria-label="Map view">
          <Map className={cn("size-5 sm:size-6", view === "map" ? "text-[#5057EA]" : "text-[#69727B]")} />
        </button>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  colorDot,
  isLast = false,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (value: string) => void;
  colorDot: string;
  isLast?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2 px-2 py-1.5 md:flex-1 md:py-0",
        !isLast && "border-b border-[#E8E8E8] md:border-b-0 md:border-r",
      )}
    >
      <span className={cn("size-2.5 shrink-0 rounded-full sm:size-3", colorDot)} />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] leading-none text-[#8A9099]">{label}</p>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1 min-h-11 w-full truncate bg-transparent pr-5 text-xs font-semibold text-[#1A1D1F] outline-none sm:min-h-10"
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <ChevronDown className="size-3 shrink-0 text-[#69727B]" />
    </div>
  );
}
