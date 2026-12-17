export type VisaTypeFilter = "all" | "e_visa" | "sticker" | "dac" | "eta";
export type VisaDocumentFilter = "any_documents" | "passport_photo" | "expert_checked";
export type VisaHolidayFilter = "any" | "december" | "january";
export type VisaDeliveryFilter = "any_time" | "within_7_days" | "within_30_days";
export type GridMapView = "grid" | "map";

export interface VisaProduct {
  id: string;
  passportCountry: "India";
  country: string;
  flag: string;
  image: string;
  type: Exclude<VisaTypeFilter, "all">;
  typeLabel: string;
  validLabel: string;
  feeAmount: number;
  visaByAt: string;
  visaByText: string;
  documents: VisaDocumentFilter;
  holidayBucket: Exclude<VisaHolidayFilter, "any">;
  footerNote?: string;
}

export interface VisaFilters {
  delivery: VisaDeliveryFilter;
  type: VisaTypeFilter;
  documents: VisaDocumentFilter;
  holidays: VisaHolidayFilter;
}

export const VISA_FILTER_DEFAULTS: VisaFilters = {
  delivery: "any_time",
  type: "all",
  documents: "any_documents",
  holidays: "any",
};

export const VISA_TYPE_OPTIONS: { id: VisaTypeFilter; label: string }[] = [
  { id: "all", label: "All Visa Types" },
  { id: "e_visa", label: "E-Visa" },
  { id: "sticker", label: "Sticker" },
  { id: "dac", label: "DAC" },
  { id: "eta", label: "ETA" },
];

export const VISA_DOCUMENT_OPTIONS: { id: VisaDocumentFilter; label: string }[] = [
  { id: "any_documents", label: "Any Documents" },
  { id: "passport_photo", label: "Passport + Photo" },
  { id: "expert_checked", label: "Expert Checked" },
];

export const VISA_HOLIDAY_OPTIONS: { id: VisaHolidayFilter; label: string }[] = [
  { id: "any", label: "Select Dates" },
  { id: "december", label: "December" },
  { id: "january", label: "January" },
];

export const VISA_DELIVERY_OPTIONS: { id: VisaDeliveryFilter; label: string }[] = [
  { id: "any_time", label: "Any Time" },
  { id: "within_7_days", label: "Within 7 Days" },
  { id: "within_30_days", label: "Within 30 Days" },
];

function visaByAt(daysOffset: number, hour = 14, minute = 30) {
  const now = new Date();
  now.setDate(now.getDate() + daysOffset);
  now.setHours(hour, minute, 0, 0);
  return now.toISOString();
}

export const VISA_PRODUCTS: VisaProduct[] = [
  { id: "uae", passportCountry: "India", country: "UNITED ARAB EMIRATES", flag: "🇦🇪", image: "https://images.pexels.com/photos/325193/pexels-photo-325193.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "60 DAYS", feeAmount: 8475, visaByAt: visaByAt(5, 1, 37), visaByText: "Visa by 22 Dec 2026, 1:37 AM", documents: "passport_photo", holidayBucket: "december" },
  { id: "thailand", passportCountry: "India", country: "THAILAND", flag: "🇹🇭", image: "https://images.pexels.com/photos/1007657/pexels-photo-1007657.jpeg?auto=compress&cs=tinysrgb&w=900", type: "dac", typeLabel: "DAC", validLabel: "90 DAYS", feeAmount: 200, visaByAt: visaByAt(0, 15, 41), visaByText: "Visa by 17 Dec 2026, 3:41 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "vietnam", passportCountry: "India", country: "VIETNAM", flag: "🇻🇳", image: "https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 3720, visaByAt: visaByAt(7, 15, 15), visaByText: "Visa by 24 Dec 2026, 3:15 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "united_states", passportCountry: "India", country: "UNITED STATES", flag: "🇺🇸", image: "https://images.pexels.com/photos/208701/pexels-photo-208701.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "10 YEARS", feeAmount: 18200, visaByAt: visaByAt(91, 15, 14), visaByText: "Visa by 18 Mar 2027, 3:14 PM", documents: "expert_checked", holidayBucket: "january" },
  { id: "singapore", passportCountry: "India", country: "SINGAPORE", flag: "🇸🇬", image: "https://images.pexels.com/photos/777059/pexels-photo-777059.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "30 DAYS", feeAmount: 3634, visaByAt: visaByAt(19, 22, 8), visaByText: "Visa by 5 Jan 2027, 10:08 PM", documents: "passport_photo", holidayBucket: "january" },
  { id: "malaysia", passportCountry: "India", country: "MALAYSIA", flag: "🇲🇾", image: "https://images.pexels.com/photos/261027/pexels-photo-261027.jpeg?auto=compress&cs=tinysrgb&w=900", type: "dac", typeLabel: "DAC", validLabel: "30 DAYS", feeAmount: 200, visaByAt: visaByAt(0, 15, 30), visaByText: "Visa by 17 Dec 2026, 3:30 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "sri_lanka", passportCountry: "India", country: "SRI LANKA", flag: "🇱🇰", image: "/showcase/sri-lanka.jpg", type: "eta", typeLabel: "ETA", validLabel: "180 DAYS", feeAmount: 200, visaByAt: visaByAt(1, 14, 57), visaByText: "Visa by 18 Dec 2026, 2:57 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "indonesia", passportCountry: "India", country: "INDONESIA", flag: "🇮🇩", image: "https://images.pexels.com/photos/1682748/pexels-photo-1682748.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 3200, visaByAt: visaByAt(0, 22, 51), visaByText: "Visa by 17 Dec 2026, 10:51 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "japan", passportCountry: "India", country: "JAPAN", flag: "🇯🇵", image: "https://images.pexels.com/photos/1440476/pexels-photo-1440476.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "90 DAYS", feeAmount: 3700, visaByAt: visaByAt(20, 21, 52), visaByText: "Visa by 6 Jan 2027, 9:52 PM", documents: "expert_checked", holidayBucket: "january" },
  { id: "egypt", passportCountry: "India", country: "EGYPT", flag: "🇪🇬", image: "https://images.pexels.com/photos/71241/pexels-photo-71241.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 4573, visaByAt: visaByAt(12, 2, 44), visaByText: "Visa by 29 Dec 2026, 2:44 AM", documents: "passport_photo", holidayBucket: "december" },
  { id: "hong_kong", passportCountry: "India", country: "HONG KONG", flag: "🇭🇰", image: "https://images.pexels.com/photos/2341830/pexels-photo-2341830.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "180 DAYS", feeAmount: 590, visaByAt: visaByAt(1, 6, 50), visaByText: "Visa by 18 Dec 2026, 6:50 AM", documents: "passport_photo", holidayBucket: "december" },
  { id: "maldives", passportCountry: "India", country: "MALDIVES", flag: "🇲🇻", image: "https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "30 DAYS", feeAmount: 200, visaByAt: visaByAt(0, 20, 59), visaByText: "Visa by 17 Dec 2026, 8:59 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "oman", passportCountry: "India", country: "OMAN", flag: "🇴🇲", image: "/showcase/rajasthan.jpg", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 3948, visaByAt: visaByAt(3, 15, 3), visaByText: "Visa by 20 Dec 2026, 3:03 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "mauritius", passportCountry: "India", country: "MAURITIUS", flag: "🇲🇺", image: "https://images.pexels.com/photos/3155666/pexels-photo-3155666.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "30 DAYS", feeAmount: 200, visaByAt: visaByAt(0, 17, 59), visaByText: "Visa by 17 Dec 2026, 5:59 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "france", passportCountry: "India", country: "FRANCE", flag: "🇫🇷", image: "https://images.pexels.com/photos/2570063/pexels-photo-2570063.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "1 MONTHS", feeAmount: 8308, visaByAt: visaByAt(14, 14, 40), visaByText: "Expert-checked application", documents: "expert_checked", holidayBucket: "january", footerNote: "Expert-checked application" },
  { id: "switzerland", passportCountry: "India", country: "SWITZERLAND", flag: "🇨🇭", image: "https://images.pexels.com/photos/417173/pexels-photo-417173.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "1 MONTHS", feeAmount: 8989, visaByAt: visaByAt(16, 11, 21), visaByText: "Expert-checked application", documents: "expert_checked", holidayBucket: "january", footerNote: "Expert-checked application" },
  { id: "united_kingdom", passportCountry: "India", country: "UNITED KINGDOM", flag: "🇬🇧", image: "/destinations/kashmir.jpg", type: "e_visa", typeLabel: "E-VISA", validLabel: "180 DAYS", feeAmount: 26390, visaByAt: visaByAt(36, 14, 48), visaByText: "Visa by 22 Jan 2027, 2:48 PM", documents: "expert_checked", holidayBucket: "january" },
  { id: "qatar", passportCountry: "India", country: "QATAR", flag: "🇶🇦", image: "/destinations/dubai.jpg", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 2375, visaByAt: visaByAt(16, 15, 5), visaByText: "Visa by 2 Jan 2027, 3:05 PM", documents: "passport_photo", holidayBucket: "january" },
  { id: "south_africa", passportCountry: "India", country: "SOUTH AFRICA", flag: "🇿🇦", image: "/showcase/russia.jpg", type: "e_visa", typeLabel: "E-VISA", validLabel: "6 MONTHS", feeAmount: 6228, visaByAt: visaByAt(15, 15, 22), visaByText: "Visa by 1 Jan 2027, 3:22 PM", documents: "passport_photo", holidayBucket: "january" },
  { id: "georgia", passportCountry: "India", country: "GEORGIA", flag: "🇬🇪", image: "/destinations/bali.jpg", type: "e_visa", typeLabel: "E-VISA", validLabel: "120 DAYS", feeAmount: 5760, visaByAt: visaByAt(14, 14, 48), visaByText: "Visa by 31 Dec 2026, 2:48 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "south_korea", passportCountry: "India", country: "SOUTH KOREA", flag: "🇰🇷", image: "https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "90 DAYS", feeAmount: 10808, visaByAt: visaByAt(26, 21, 54), visaByText: "Visa by 12 Jan 2027, 9:54 PM", documents: "expert_checked", holidayBucket: "january" },
  { id: "uzbekistan", passportCountry: "India", country: "UZBEKISTAN", flag: "🇺🇿", image: "https://images.pexels.com/photos/1295138/pexels-photo-1295138.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 3112, visaByAt: visaByAt(11, 15, 14), visaByText: "Visa by 28 Dec 2026, 3:14 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "china", passportCountry: "India", country: "CHINA", flag: "🇨🇳", image: "/showcase/cambodia.jpg", type: "sticker", typeLabel: "STICKER", validLabel: "90 DAYS", feeAmount: 9700, visaByAt: visaByAt(47, 21, 39), visaByText: "Visa by 2 Feb 2027, 9:39 PM", documents: "expert_checked", holidayBucket: "january" },
  { id: "cambodia", passportCountry: "India", country: "CAMBODIA", flag: "🇰🇭", image: "https://images.pexels.com/photos/3889843/pexels-photo-3889843.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 4328, visaByAt: visaByAt(7, 14, 55), visaByText: "Visa by 24 Dec 2026, 2:55 PM", documents: "passport_photo", holidayBucket: "december" },
  { id: "italy", passportCountry: "India", country: "ITALY", flag: "🇮🇹", image: "https://images.pexels.com/photos/532826/pexels-photo-532826.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "1 MONTHS", feeAmount: 6428, visaByAt: visaByAt(9, 13, 20), visaByText: "Expert-checked application", documents: "expert_checked", holidayBucket: "december", footerNote: "Expert-checked application" },
  { id: "new_zealand", passportCountry: "India", country: "NEW ZEALAND", flag: "🇳🇿", image: "https://images.pexels.com/photos/414171/pexels-photo-414171.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "1 YEARS", feeAmount: 28191, visaByAt: visaByAt(27, 3, 2), visaByText: "Visa by 13 Jan 2027, 3:02 AM", documents: "passport_photo", holidayBucket: "january" },
  { id: "russia", passportCountry: "India", country: "RUSSIA", flag: "🇷🇺", image: "https://images.pexels.com/photos/236294/pexels-photo-236294.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "120 DAYS", feeAmount: 11920, visaByAt: visaByAt(11, 3, 8), visaByText: "Visa by 28 Dec 2026, 3:08 AM", documents: "passport_photo", holidayBucket: "december" },
  { id: "spain", passportCountry: "India", country: "SPAIN", flag: "🇪🇸", image: "https://images.pexels.com/photos/819764/pexels-photo-819764.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "1 MONTHS", feeAmount: 7738, visaByAt: visaByAt(10, 10, 10), visaByText: "Expert-checked application", documents: "expert_checked", holidayBucket: "december", footerNote: "Expert-checked application" },
  { id: "finland", passportCountry: "India", country: "FINLAND", flag: "🇫🇮", image: "https://images.pexels.com/photos/1174732/pexels-photo-1174732.jpeg?auto=compress&cs=tinysrgb&w=900", type: "sticker", typeLabel: "STICKER", validLabel: "1 MONTHS", feeAmount: 8511, visaByAt: visaByAt(8, 11, 0), visaByText: "Request for appointment", documents: "expert_checked", holidayBucket: "december", footerNote: "Request for appointment" },
  { id: "azerbaijan", passportCountry: "India", country: "AZERBAIJAN", flag: "🇦🇿", image: "https://images.pexels.com/photos/450059/pexels-photo-450059.jpeg?auto=compress&cs=tinysrgb&w=900", type: "e_visa", typeLabel: "E-VISA", validLabel: "90 DAYS", feeAmount: 5210, visaByAt: visaByAt(7, 14, 38), visaByText: "Visa by 24 Dec 2026, 2:38 PM", documents: "passport_photo", holidayBucket: "december" },
];

export function visaEnquiryMessage(product: VisaProduct) {
  return `I need support for a ${product.typeLabel.toLowerCase()} to ${product.country}. Please share checklist and next steps.`;
}

export function visaWhatsAppMessage(product: VisaProduct) {
  return `Hi Tripime, I need ${product.typeLabel.toLowerCase()} support for ${product.country}.`;
}
