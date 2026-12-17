import type { Metadata } from "next";
import { VisaPageView } from "@/components/visa/visa-page-view";

export const metadata: Metadata = {
  title: "Visa services",
  description:
    "Apply for tourist, business, and transit visas with Tripime. Check indicative fees and delivery timelines, then get guided by a real visa expert on WhatsApp or call.",
};

export default function VisaPage() {
  return <VisaPageView />;
}
