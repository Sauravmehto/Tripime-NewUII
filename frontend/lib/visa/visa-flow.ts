import {
  VISA_PRODUCTS,
  type VisaDeliveryFilter,
  type VisaDocumentFilter,
  type VisaHolidayFilter,
  type VisaProduct,
  type VisaTypeFilter,
} from "./visa-data";

export interface VisaFiltersState {
  delivery: VisaDeliveryFilter;
  type: VisaTypeFilter;
  documents: VisaDocumentFilter;
  holidays: VisaHolidayFilter;
}

export function filterVisaProducts(filters: VisaFiltersState): VisaProduct[] {
  const now = Date.now();
  return VISA_PRODUCTS.filter((item) => {
    if (filters.type !== "all" && item.type !== filters.type) return false;
    if (filters.documents !== "any_documents" && item.documents !== filters.documents) return false;
    if (filters.holidays !== "any" && item.holidayBucket !== filters.holidays) return false;

    if (filters.delivery === "any_time") return true;
    const etaDays = Math.ceil((new Date(item.visaByAt).getTime() - now) / (24 * 60 * 60 * 1000));
    if (filters.delivery === "within_7_days") return etaDays <= 7;
    if (filters.delivery === "within_30_days") return etaDays <= 30;
    return true;
  });
}

export function groupedVisaProducts(items: VisaProduct[], chunkSize = 5): VisaProduct[][] {
  const out: VisaProduct[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) out.push(items.slice(i, i + chunkSize));
  return out;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}
