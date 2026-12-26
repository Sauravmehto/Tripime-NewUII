"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Home, Image as ImageIcon, Map, Pencil, Save, Sparkles, Stamp, UserCircle, X } from "lucide-react";
import {
  getAdminWebsite,
  updateAdminWebsiteGeneral,
  updateAdminWebsiteHomepage,
  updateAdminWebsitePackagesPage,
  updateAdminWebsiteOffersPage,
  updateAdminWebsiteVisaPage,
} from "@/lib/api/admin";
import { getErrorMessage } from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";
import { useAdminAuthError } from "./use-admin-auth-error";
import { AdminPageHeader } from "./admin-page-header";
import { AdminErrorState } from "./ui/admin-error-state";
import { AdminLoading } from "./ui/admin-loading";
import { AdminSection } from "./ui/admin-section";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import type {
  WebsiteAccount,
  WebsiteAgency,
  WebsiteCms,
  WebsiteGeneral,
  WebsiteHomepage,
  WebsiteOffersPage,
  WebsitePackagesPage,
  WebsitePackagesSectionHeading,
  WebsiteVisaPage,
} from "@/types";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Karnataka",
  "Kerala",
  "Maharashtra",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
];

type AdminSectionId =
  | "hero"
  | "search"
  | "trending"
  | "promo"
  | "domestic"
  | "international"
  | "spiritual"
  | "destinations"
  | "faq"
  | "cta";

interface HomepageSectionDraft {
  id: AdminSectionId;
  label: string;
  heading: string;
  subheading: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
}

const DEFAULT_HOMEPAGE_DRAFT: WebsiteHomepage = {
  sections: [
    {
      id: "hero",
      label: "Hero section",
      heading: "Discover More. Travel Better. Experience Everything.",
      subheading:
        "Explore extraordinary destinations, thoughtfully curated holidays and unforgettable travel experiences.",
      ctaLabel: "WhatsApp an expert",
      ctaLink: "https://wa.me/919899644177",
      imageUrl: "/destinations/thailand.jpg",
    },
    {
      id: "search",
      label: "Search card",
      heading: "Find your next package",
      subheading: "Goa, Kashmir, Bali, Dubai and more.",
      ctaLabel: "Find packages",
      ctaLink: "/packages",
      imageUrl: "/destinations/kashmir.jpg",
    },
    {
      id: "trending",
      label: "Top trending destinations",
      heading: "Top Trending Destinations",
      subheading: "Explore the hottest travel spots around the globe.",
      ctaLabel: "Explore destinations",
      ctaLink: "/packages",
      imageUrl: "/destinations/bali.jpg",
    },
    {
      id: "promo",
      label: "Featured promo carousel",
      heading: "Limited-time featured offers",
      subheading: "Curated seasonal picks with transparent pricing.",
      ctaLabel: "See offers",
      ctaLink: "/packages",
      imageUrl: "/destinations/dubai.jpg",
    },
    {
      id: "domestic",
      label: "Domestic destinations",
      heading: "Experience Domestic Destinations",
      subheading: "Discover top places across India by region.",
      ctaLabel: "View domestic packages",
      ctaLink: "/packages?q=India",
      imageUrl: "/destinations/kashmir.jpg",
    },
    {
      id: "international",
      label: "International destinations",
      heading: "Experience International Destinations",
      subheading: "Explore popular international picks by region.",
      ctaLabel: "View international packages",
      ctaLink: "/packages",
      imageUrl: "/destinations/maldives.jpg",
    },
    {
      id: "spiritual",
      label: "Spiritual section",
      heading: "Spiritual Packages",
      subheading: "Darshan, stays and transfers arranged end to end.",
      ctaLabel: "View all packages",
      ctaLink: "/packages?q=Spiritual",
      imageUrl: "/showcase/sri-lanka.jpg",
    },
    {
      id: "destinations",
      label: "Destination showcase",
      heading: "Discover destinations by travel intent",
      subheading: "Domestic getaways and international holidays, planned by experts.",
      ctaLabel: "Explore all destinations",
      ctaLink: "/packages",
      imageUrl: "/destinations/thailand.jpg",
    },
    {
      id: "faq",
      label: "FAQ section",
      heading: "Frequently asked questions",
      subheading: "Quick, honest answers — call us if you need more.",
      ctaLabel: "Read policies",
      ctaLink: "/privacy",
      imageUrl: "/destinations/goa.jpg",
    },
    {
      id: "cta",
      label: "Final CTA",
      heading: "Ready to plan your next trip?",
      subheading: "Tell us where you want to go — a travel expert will help on call or WhatsApp.",
      ctaLabel: "WhatsApp Tripime",
      ctaLink: "https://wa.me/919899644177",
      imageUrl: "/brand/tripime_logo.png",
    },
  ],
};

const DEFAULT_PACKAGES_PAGE_DRAFT: WebsitePackagesPage = {
  hero: {
    titleLine1: "Your holiday,",
    titleLine2: "planned by experts",
    subtitle: "Compare curated packages. Final prices are confirmed by a real Tripime expert.",
    imageUrl:
      "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  heroTabs: [
    { id: "top", label: "Search" },
    { id: "last-minute-row", label: "Quick Escapes" },
    { id: "honeymoon-row", label: "Honeymoon" },
    { id: "pilgrimage-row", label: "Pilgrimage" },
    { id: "international-row", label: "International" },
  ],
  rows: [
    {
      id: "deals-strip",
      title: "Popular getaways",
      subtitle: "Handpicked destinations travellers ask us about most",
      ctaLabel: "See all packages",
    },
    {
      id: "last-minute-row",
      title: "Quick escapes",
      subtitle: "Short breaks you can plan at short notice",
      ctaLabel: "See all packages",
    },
    {
      id: "honeymoon-row",
      title: "Honeymoon escapes",
      subtitle: "Stays and private experiences for couples",
      ctaLabel: "See all packages",
    },
    {
      id: "pilgrimage-row",
      title: "Spiritual journeys",
      subtitle: "Pilgrimage packages and culture-led trips",
      ctaLabel: "See all packages",
    },
    {
      id: "international-row",
      title: "International destinations",
      subtitle: "From bucket list to boarding pass",
      ctaLabel: "See all packages",
    },
  ],
  offers: {
    title: "Offers",
    viewAllLabel: "View all",
    emptyState: "No live offers in this category right now.",
  },
  tourism: {
    eyebrow: "Official Travel & Tourism",
    title: "Official state tourism",
    subtitle: "Official portals and ticketing resources by state.",
  },
  featured: {
    eyebrow: "Handpicked",
    title: "Featured packages",
    subtitle: "Expert-curated trips — enquire for live dates and pricing.",
  },
  allPackages: {
    eyebrow: "Ready to enquire",
    title: "All holiday packages",
    subtitle: "Indicative prices — your expert confirms the final cost for your dates.",
  },
  groupTrips: {
    eyebrow: "Small-group departures",
    title: "Upcoming group trips",
    subtitle:
      "Small-group holidays with stays, transfers and experiences planned end to end by Tripime. Ask about dates and seats for any trip.",
  },
  exploreStateLabel: "Explore Rajasthan journeys",
  finalCta: {
    eyebrow: "Still deciding?",
    title: "Talk it through with a Tripime expert",
    subtitle:
      "Share budget, dates, and who's travelling — get an itinerary you can react to. No obligation. Packages are enquiry-based so pricing fits your group.",
    callLabel: "+91 98996 44177",
    whatsappLabel: "WhatsApp",
    exploreLabel: "Explore packages",
  },
};

const DEFAULT_OFFERS_PAGE_DRAFT: WebsiteOffersPage = {
  hero: {
    badge: "Offers Zone",
    title: "Travel offers, all in one place",
    subtitle: "Current deals on holidays, stays and more. See what's included, then book with a Tripime expert.",
    browseLabel: "Browse offers",
    whatsappLabel: "WhatsApp an expert",
    trustNote: "Nothing is charged online here · Price confirmed by a travel expert",
    backdropImages: ["/destinations/maldives.jpg", "/destinations/bali.jpg", "/destinations/dubai.jpg"],
  },
  categoryLabels: {
    all: "All Offers",
    holidays: "Holidays",
    hotels: "Hotels",
    flights: "Flights",
    bus: "Bus",
    bankOffers: "Bank Offers",
    activities: "Activities",
  },
  list: {
    moreOffersTitle: "More offers",
    viewAllAsGridLabel: "View all as grid",
    viewAsSliderLabel: "View as slider",
    emptyAllTitle: "No offers are live right now",
    emptyCategorySuffix: "right now",
    emptyDescription:
      "We add new offers regularly. Meanwhile, explore our holiday packages or ask an expert for the best current price.",
    viewAllButtonLabel: "View all offers",
    listCountSuffix: "you can use or ask about today",
  },
  how: {
    title: "How offers work",
    trustNote: "Nothing is charged online here. A Tripime expert confirms the final price and availability first.",
    steps: [
      {
        stepLabel: "Step 1",
        title: "Pick an offer",
        body: "Browse by category or scroll the list. Open Details to see everything that is included.",
      },
      {
        stepLabel: "Step 2",
        title: "Check the terms",
        body: "Look at the validity date, any minimum booking amount and the terms before you decide.",
      },
      {
        stepLabel: "Step 3",
        title: "Copy the code",
        body: "If an offer has a coupon code, copy it with one tap and keep it ready for booking.",
      },
      {
        stepLabel: "Step 4",
        title: "Book or ask us",
        body: "Use the offer's button, or message a Tripime expert to confirm price and availability.",
      },
    ],
  },
  faq: {
    title: "Questions about offers",
    items: [
      {
        question: "How do I use a coupon code?",
        answer:
          "Copy the code from the offer card and share it with the Tripime expert when you book or enquire. Only offers that show a code need one.",
      },
      {
        question: "Can I combine two offers?",
        answer:
          "It depends on the offer. The terms on each offer say whether it can be combined. If it is not mentioned, ask us before you book.",
      },
      {
        question: "What happens when an offer expires?",
        answer:
          "Offers are shown only while they are valid, and the end date is on the card. If one has just ended, ask an expert whether a similar deal is available.",
      },
      {
        question: "How do bank offers work?",
        answer:
          "Bank offers apply to the cards or accounts named on the offer, often with a minimum booking value. Check the terms on the offer for the details.",
      },
      {
        question: "Is the price final?",
        answer:
          "Prices on packages are starting prices. A Tripime travel expert confirms the final price and availability before you pay anything.",
      },
    ],
  },
  contactBand: {
    title: "Not sure which offer fits?",
    subtitle:
      "Tell us where you want to go and when. A Tripime expert will share the best current price and any offer that applies.",
    whatsappLabel: "WhatsApp us",
    callLabel: "+91 98996 44177",
    browsePackagesLabel: "Browse packages",
    backgroundImageUrl: "/showcase/andaman.jpg",
  },
};

const DEFAULT_VISA_PAGE_DRAFT: WebsiteVisaPage = {
  hero: {
    titleLine1: "Your holiday,",
    titleLine2: "planned by experts",
    subtitle: "Compare curated packages. Final prices are confirmed by a real Tripime expert.",
    imageUrl:
      "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  filters: {
    deliveryLabel: "VISA DELIVERY",
    typeLabel: "TYPE",
    documentsLabel: "DOCUMENTS",
    holidaysLabel: "HOLIDAYS",
    deliveryAnyTime: "Any Time",
    deliveryWithin7Days: "Within 7 Days",
    deliveryWithin30Days: "Within 30 Days",
    typeAll: "All Visa Types",
    typeEVisa: "E-Visa",
    typeSticker: "Sticker",
    typeDac: "DAC",
    typeEta: "ETA",
    documentsAny: "Any Documents",
    documentsPassportPhoto: "Passport + Photo",
    documentsExpertChecked: "Expert Checked",
    holidaysAny: "Select Dates",
    holidaysDecember: "December",
    holidaysJanuary: "January",
  },
  grid: {
    sectionId: "destinations",
    typeHeader: "Type",
    validHeader: "Valid",
    feesHeader: "Fees",
    visaByPrefix: "Visa by",
  },
  map: {
    title: "Map view coming soon",
    subtitle: "Grid view is fully available now. Switch back to continue browsing visa cards.",
  },
  switcher: {
    gridAriaLabel: "Grid view",
    mapAriaLabel: "Map view",
  },
};

function blank(value: string) {
  return value.trim() ? value : "—";
}

function cloneHomepageDraft(draft: WebsiteHomepage): WebsiteHomepage {
  return {
    sections: draft.sections.map((section) => ({ ...section })),
  };
}

function clonePackagesPageDraft(draft: WebsitePackagesPage): WebsitePackagesPage {
  return {
    hero: { ...draft.hero },
    heroTabs: draft.heroTabs.map((tab) => ({ ...tab })),
    rows: draft.rows.map((row) => ({ ...row })),
    offers: { ...draft.offers },
    tourism: { ...draft.tourism },
    featured: { ...draft.featured },
    allPackages: { ...draft.allPackages },
    groupTrips: { ...draft.groupTrips },
    exploreStateLabel: draft.exploreStateLabel,
    finalCta: { ...draft.finalCta },
  };
}

function cloneOffersPageDraft(draft: WebsiteOffersPage): WebsiteOffersPage {
  return {
    hero: { ...draft.hero, backdropImages: [...draft.hero.backdropImages] },
    categoryLabels: { ...draft.categoryLabels },
    list: { ...draft.list },
    how: { ...draft.how, steps: draft.how.steps.map((step) => ({ ...step })) },
    faq: { ...draft.faq, items: draft.faq.items.map((item) => ({ ...item })) },
    contactBand: { ...draft.contactBand },
  };
}

function cloneVisaPageDraft(draft: WebsiteVisaPage): WebsiteVisaPage {
  return {
    hero: { ...draft.hero },
    filters: { ...draft.filters },
    grid: { ...draft.grid },
    map: { ...draft.map },
    switcher: { ...draft.switcher },
  };
}

function ReadGrid({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[128px_1fr] gap-2 text-[12px]">
          <dt className="font-medium text-admin-ink-muted">{row.label}</dt>
          <dd className="min-w-0 break-words text-admin-ink">{blank(row.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdminWebsiteGeneralView() {
  const handleAuthError = useAdminAuthError();
  const [cms, setCms] = useState<WebsiteCms | null>(null);
  const [general, setGeneral] = useState<WebsiteGeneral | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "homepage" | "packages" | "offers" | "visa-page">("profile");
  const [homepageDraft, setHomepageDraft] = useState<WebsiteHomepage>(cloneHomepageDraft(DEFAULT_HOMEPAGE_DRAFT));
  const [savedHomepageDraft, setSavedHomepageDraft] = useState<WebsiteHomepage>(
    cloneHomepageDraft(DEFAULT_HOMEPAGE_DRAFT),
  );
  const [packagesPageDraft, setPackagesPageDraft] = useState<WebsitePackagesPage>(
    clonePackagesPageDraft(DEFAULT_PACKAGES_PAGE_DRAFT),
  );
  const [savedPackagesPageDraft, setSavedPackagesPageDraft] = useState<WebsitePackagesPage>(
    clonePackagesPageDraft(DEFAULT_PACKAGES_PAGE_DRAFT),
  );
  const [offersPageDraft, setOffersPageDraft] = useState<WebsiteOffersPage>(
    cloneOffersPageDraft(DEFAULT_OFFERS_PAGE_DRAFT),
  );
  const [savedOffersPageDraft, setSavedOffersPageDraft] = useState<WebsiteOffersPage>(
    cloneOffersPageDraft(DEFAULT_OFFERS_PAGE_DRAFT),
  );
  const [visaPageDraft, setVisaPageDraft] = useState<WebsiteVisaPage>(cloneVisaPageDraft(DEFAULT_VISA_PAGE_DRAFT));
  const [savedVisaPageDraft, setSavedVisaPageDraft] = useState<WebsiteVisaPage>(
    cloneVisaPageDraft(DEFAULT_VISA_PAGE_DRAFT),
  );
  const [editing, setEditing] = useState<"account" | "agency" | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await getAdminWebsite();
        if (cancelled) return;
        setCms(data);
        setGeneral(data.general);
        setHomepageDraft(cloneHomepageDraft(data.homepage ?? DEFAULT_HOMEPAGE_DRAFT));
        setSavedHomepageDraft(cloneHomepageDraft(data.homepage ?? DEFAULT_HOMEPAGE_DRAFT));
        setPackagesPageDraft(clonePackagesPageDraft(data.packagesPage ?? DEFAULT_PACKAGES_PAGE_DRAFT));
        setSavedPackagesPageDraft(clonePackagesPageDraft(data.packagesPage ?? DEFAULT_PACKAGES_PAGE_DRAFT));
        setOffersPageDraft(cloneOffersPageDraft(data.offersPage ?? DEFAULT_OFFERS_PAGE_DRAFT));
        setSavedOffersPageDraft(cloneOffersPageDraft(data.offersPage ?? DEFAULT_OFFERS_PAGE_DRAFT));
        setVisaPageDraft(cloneVisaPageDraft(data.visaPage ?? DEFAULT_VISA_PAGE_DRAFT));
        setSavedVisaPageDraft(cloneVisaPageDraft(data.visaPage ?? DEFAULT_VISA_PAGE_DRAFT));
      } catch (err) {
        if (handleAuthError(err)) return;
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [handleAuthError]);

  const saved = cms?.general;
  const accountDirty = useMemo(
    () => Boolean(saved && general && JSON.stringify(general.account) !== JSON.stringify(saved.account)),
    [general, saved],
  );
  const agencyDirty = useMemo(
    () => Boolean(saved && general && JSON.stringify(general.agency) !== JSON.stringify(saved.agency)),
    [general, saved],
  );
  const homepageDirty = useMemo(
    () => JSON.stringify(homepageDraft) !== JSON.stringify(savedHomepageDraft),
    [homepageDraft, savedHomepageDraft],
  );
  const packagesPageDirty = useMemo(
    () => JSON.stringify(packagesPageDraft) !== JSON.stringify(savedPackagesPageDraft),
    [packagesPageDraft, savedPackagesPageDraft],
  );
  const offersPageDirty = useMemo(
    () => JSON.stringify(offersPageDraft) !== JSON.stringify(savedOffersPageDraft),
    [offersPageDraft, savedOffersPageDraft],
  );
  const visaPageDirty = useMemo(
    () => JSON.stringify(visaPageDraft) !== JSON.stringify(savedVisaPageDraft),
    [visaPageDraft, savedVisaPageDraft],
  );

  function patchAccount(patch: Partial<WebsiteAccount>) {
    setGeneral((prev) => (prev ? { ...prev, account: { ...prev.account, ...patch } } : prev));
    setNotice("");
  }

  function patchAgency(patch: Partial<WebsiteAgency>) {
    setGeneral((prev) => (prev ? { ...prev, agency: { ...prev.agency, ...patch } } : prev));
    setNotice("");
  }

  async function saveSection(section: "account" | "agency") {
    if (!general) return;
    if (section === "account") {
      if (!general.account.firstName.trim() || !general.account.lastName.trim() || !general.account.email.trim()) {
        setError("First name, last name, and email are required.");
        return;
      }
    } else if (!general.agency.agencyName.trim()) {
      setError("Agency name is required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminWebsiteGeneral({
        account: {
          ...general.account,
          firstName: general.account.firstName.trim(),
          lastName: general.account.lastName.trim(),
          email: general.account.email.trim(),
        },
        agency: {
          ...general.agency,
          agencyName: general.agency.agencyName.trim(),
          domainName: general.agency.domainName.trim(),
        },
      });
      setCms(updated);
      setGeneral(updated.general);
      setEditing(null);
      setNotice(section === "account" ? "Account information saved" : "Agency information saved");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function cancelSection(section: "account" | "agency") {
    if (!saved) return;
    setGeneral((prev) =>
      prev
        ? {
            ...prev,
            account: section === "account" ? saved.account : prev.account,
            agency: section === "agency" ? saved.agency : prev.agency,
          }
        : prev,
    );
    setEditing(null);
    setError("");
    setNotice("");
  }

  function patchHomepageSection(
    sectionId: AdminSectionId,
    patch: Partial<Pick<HomepageSectionDraft, "heading" | "subheading" | "ctaLabel" | "ctaLink" | "imageUrl">>,
  ) {
    setHomepageDraft((prev) => ({
      sections: prev.sections.map((section) =>
        section.id === sectionId ? { ...section, ...patch } : section,
      ),
    }));
    setNotice("");
  }

  function resetHomepageDraft() {
    setHomepageDraft(cloneHomepageDraft(savedHomepageDraft));
    setNotice("");
    setError("");
  }

  async function saveHomepageDraft() {
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminWebsiteHomepage(homepageDraft);
      setCms(updated);
      const next = cloneHomepageDraft(updated.homepage ?? homepageDraft);
      setHomepageDraft(next);
      setSavedHomepageDraft(next);
      setNotice("Homepage tab content saved.");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function patchPackagesHeading(
    key: "tourism" | "featured" | "allPackages" | "groupTrips",
    patch: Partial<WebsitePackagesSectionHeading>,
  ) {
    setPackagesPageDraft((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
    setNotice("");
  }

  function patchPackagesHero(
    patch: Partial<WebsitePackagesPage["hero"]>,
  ) {
    setPackagesPageDraft((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
    setNotice("");
  }

  function patchPackagesTab(tabId: string, label: string) {
    setPackagesPageDraft((prev) => ({
      ...prev,
      heroTabs: prev.heroTabs.map((tab) => (tab.id === tabId ? { ...tab, label } : tab)),
    }));
    setNotice("");
  }

  function patchPackagesRow(
    rowId: string,
    patch: Partial<WebsitePackagesPage["rows"][number]>,
  ) {
    setPackagesPageDraft((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => (row.id === rowId ? { ...row, ...patch } : row)),
    }));
    setNotice("");
  }

  function patchPackagesOffers(
    patch: Partial<WebsitePackagesPage["offers"]>,
  ) {
    setPackagesPageDraft((prev) => ({ ...prev, offers: { ...prev.offers, ...patch } }));
    setNotice("");
  }

  function patchPackagesFinalCta(
    patch: Partial<WebsitePackagesPage["finalCta"]>,
  ) {
    setPackagesPageDraft((prev) => ({ ...prev, finalCta: { ...prev.finalCta, ...patch } }));
    setNotice("");
  }

  function patchPackagesExploreLabel(value: string) {
    setPackagesPageDraft((prev) => ({ ...prev, exploreStateLabel: value }));
    setNotice("");
  }

  function resetPackagesPageDraft() {
    setPackagesPageDraft(clonePackagesPageDraft(savedPackagesPageDraft));
    setNotice("");
    setError("");
  }

  async function savePackagesPageDraft() {
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminWebsitePackagesPage(packagesPageDraft);
      setCms(updated);
      const next = clonePackagesPageDraft(updated.packagesPage ?? packagesPageDraft);
      setPackagesPageDraft(next);
      setSavedPackagesPageDraft(next);
      setNotice("Packages page content saved.");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function patchOffersHero(patch: Partial<WebsiteOffersPage["hero"]>) {
    setOffersPageDraft((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
    setNotice("");
  }

  function patchOffersBackdrop(index: number, value: string) {
    setOffersPageDraft((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        backdropImages: prev.hero.backdropImages.map((src, i) => (i === index ? value : src)),
      },
    }));
    setNotice("");
  }

  function patchOffersCategoryLabel(
    key: keyof WebsiteOffersPage["categoryLabels"],
    value: string,
  ) {
    setOffersPageDraft((prev) => ({
      ...prev,
      categoryLabels: { ...prev.categoryLabels, [key]: value },
    }));
    setNotice("");
  }

  function patchOffersList(patch: Partial<WebsiteOffersPage["list"]>) {
    setOffersPageDraft((prev) => ({ ...prev, list: { ...prev.list, ...patch } }));
    setNotice("");
  }

  function patchOffersHow(patch: Partial<Omit<WebsiteOffersPage["how"], "steps">>) {
    setOffersPageDraft((prev) => ({ ...prev, how: { ...prev.how, ...patch } }));
    setNotice("");
  }

  function patchOffersHowStep(
    index: number,
    patch: Partial<WebsiteOffersPage["how"]["steps"][number]>,
  ) {
    setOffersPageDraft((prev) => ({
      ...prev,
      how: {
        ...prev.how,
        steps: prev.how.steps.map((step, i) => (i === index ? { ...step, ...patch } : step)),
      },
    }));
    setNotice("");
  }

  function patchOffersFaqTitle(value: string) {
    setOffersPageDraft((prev) => ({ ...prev, faq: { ...prev.faq, title: value } }));
    setNotice("");
  }

  function patchOffersFaqItem(
    index: number,
    patch: Partial<WebsiteOffersPage["faq"]["items"][number]>,
  ) {
    setOffersPageDraft((prev) => ({
      ...prev,
      faq: {
        ...prev.faq,
        items: prev.faq.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
      },
    }));
    setNotice("");
  }

  function patchOffersContactBand(patch: Partial<WebsiteOffersPage["contactBand"]>) {
    setOffersPageDraft((prev) => ({ ...prev, contactBand: { ...prev.contactBand, ...patch } }));
    setNotice("");
  }

  function resetOffersPageDraft() {
    setOffersPageDraft(cloneOffersPageDraft(savedOffersPageDraft));
    setNotice("");
    setError("");
  }

  async function saveOffersPageDraft() {
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminWebsiteOffersPage(offersPageDraft);
      setCms(updated);
      const next = cloneOffersPageDraft(updated.offersPage ?? offersPageDraft);
      setOffersPageDraft(next);
      setSavedOffersPageDraft(next);
      setNotice("Offers page content saved.");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function patchVisaHero(patch: Partial<WebsiteVisaPage["hero"]>) {
    setVisaPageDraft((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
    setNotice("");
  }

  function patchVisaFilters(patch: Partial<WebsiteVisaPage["filters"]>) {
    setVisaPageDraft((prev) => ({ ...prev, filters: { ...prev.filters, ...patch } }));
    setNotice("");
  }

  function patchVisaGrid(patch: Partial<WebsiteVisaPage["grid"]>) {
    setVisaPageDraft((prev) => ({ ...prev, grid: { ...prev.grid, ...patch } }));
    setNotice("");
  }

  function patchVisaMap(patch: Partial<WebsiteVisaPage["map"]>) {
    setVisaPageDraft((prev) => ({ ...prev, map: { ...prev.map, ...patch } }));
    setNotice("");
  }

  function patchVisaSwitcher(patch: Partial<WebsiteVisaPage["switcher"]>) {
    setVisaPageDraft((prev) => ({ ...prev, switcher: { ...prev.switcher, ...patch } }));
    setNotice("");
  }

  function resetVisaPageDraft() {
    setVisaPageDraft(cloneVisaPageDraft(savedVisaPageDraft));
    setNotice("");
    setError("");
  }

  async function saveVisaPageDraft() {
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminWebsiteVisaPage(visaPageDraft);
      setCms(updated);
      const next = cloneVisaPageDraft(updated.visaPage ?? visaPageDraft);
      setVisaPageDraft(next);
      setSavedVisaPageDraft(next);
      setNotice("Visa page content saved.");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !general || !cms) {
    return error ? <AdminErrorState message={error} /> : <AdminLoading rows={8} />;
  }

  const account = general.account;
  const agency = general.agency;

  return (
    <div className="space-y-3">
      <AdminPageHeader
        title="General setting"
        description="Account and agency details for this website."
      />
      {error ? <AdminErrorState message={error} /> : null}
      {notice ? (
        <p role="status" className="rounded-md bg-success-50 px-3 py-1.5 text-[12px] text-success-700">
          {notice}
        </p>
      ) : null}
      {cms.updatedAt ? (
        <p className="text-[11px] text-admin-ink-subtle">Last saved {formatDateTime(cms.updatedAt)}</p>
      ) : null}
      <div className="inline-flex rounded-md border border-admin-border bg-white p-1">
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "profile"
              ? "bg-admin-accent text-white"
              : "text-admin-ink-muted hover:bg-admin-muted hover:text-admin-ink"
          }`}
        >
          <UserCircle className="size-3.5" />
          General profile
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("homepage")}
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "homepage"
              ? "bg-admin-accent text-white"
              : "text-admin-ink-muted hover:bg-admin-muted hover:text-admin-ink"
          }`}
        >
          <Home className="size-3.5" />
          Homepage tab
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("packages")}
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "packages"
              ? "bg-admin-accent text-white"
              : "text-admin-ink-muted hover:bg-admin-muted hover:text-admin-ink"
          }`}
        >
          <Map className="size-3.5" />
          Packages page
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("offers")}
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "offers"
              ? "bg-admin-accent text-white"
              : "text-admin-ink-muted hover:bg-admin-muted hover:text-admin-ink"
          }`}
        >
          <Sparkles className="size-3.5" />
          Offers page
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("visa-page")}
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "visa-page"
              ? "bg-admin-accent text-white"
              : "text-admin-ink-muted hover:bg-admin-muted hover:text-admin-ink"
          }`}
        >
          <Stamp className="size-3.5" />
          Visa page
        </button>
      </div>

      {activeTab === "profile" ? (
        <>
          <AdminSection
            title="Account information"
            icon={UserCircle}
            action={
              editing === "account" ? (
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={saving}
                    onClick={() => cancelSection("account")}
                  >
                    <X className="size-3" />
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="admin"
                    size="xs"
                    disabled={saving || !accountDirty}
                    onClick={() => void saveSection("account")}
                  >
                    <Save className="size-3" />
                    {saving ? "Saving…" : "Save"}
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="outline" size="xs" onClick={() => setEditing("account")}>
                  <Pencil className="size-3" />
                  Edit
                </Button>
              )
            }
          >
            {editing === "account" ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="First name">
                  <Input value={account.firstName} onChange={(e) => patchAccount({ firstName: e.target.value })} />
                </Field>
                <Field label="Last name">
                  <Input value={account.lastName} onChange={(e) => patchAccount({ lastName: e.target.value })} />
                </Field>
                <Field label="Email">
                  <Input type="email" value={account.email} onChange={(e) => patchAccount({ email: e.target.value })} />
                </Field>
                <Field label="Mobile number">
                  <Input value={account.mobileNumber} onChange={(e) => patchAccount({ mobileNumber: e.target.value })} />
                </Field>
                <Field label="Display number">
                  <Input
                    value={account.displayNumber}
                    onChange={(e) => patchAccount({ displayNumber: e.target.value })}
                  />
                </Field>
                <Field label="Alternative phone number">
                  <Input
                    value={account.alternativePhone}
                    onChange={(e) => patchAccount({ alternativePhone: e.target.value })}
                  />
                </Field>
                <Field label="Country">
                  <Input value={account.country} onChange={(e) => patchAccount({ country: e.target.value })} />
                </Field>
                <Field label="State">
                  <Select value={account.state} onChange={(e) => patchAccount({ state: e.target.value })}>
                    <option value="">Select</option>
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="City">
                  <Input value={account.city} onChange={(e) => patchAccount({ city: e.target.value })} />
                </Field>
                <Field label="Pincode">
                  <Input value={account.pincode} onChange={(e) => patchAccount({ pincode: e.target.value })} />
                </Field>
                <Field label="Address" className="sm:col-span-2">
                  <Textarea rows={2} value={account.address} onChange={(e) => patchAccount({ address: e.target.value })} />
                </Field>
              </div>
            ) : (
              <ReadGrid
                rows={[
                  { label: "First name", value: account.firstName },
                  { label: "Last name", value: account.lastName },
                  { label: "Email", value: account.email },
                  { label: "Mobile number", value: account.mobileNumber },
                  { label: "Display number", value: account.displayNumber },
                  { label: "Alternative phone", value: account.alternativePhone },
                  { label: "Country", value: account.country },
                  { label: "State", value: account.state },
                  { label: "City", value: account.city },
                  { label: "Pincode", value: account.pincode },
                  { label: "Address", value: account.address },
                ]}
              />
            )}
          </AdminSection>

          <AdminSection
            title="Agency information"
            icon={Building2}
            action={
              editing === "agency" ? (
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={saving}
                    onClick={() => cancelSection("agency")}
                  >
                    <X className="size-3" />
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="admin"
                    size="xs"
                    disabled={saving || !agencyDirty}
                    onClick={() => void saveSection("agency")}
                  >
                    <Save className="size-3" />
                    {saving ? "Saving…" : "Save"}
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="outline" size="xs" onClick={() => setEditing("agency")}>
                  <Pencil className="size-3" />
                  Edit
                </Button>
              )
            }
          >
            {editing === "agency" ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Domain name">
                  <Input value={agency.domainName} onChange={(e) => patchAgency({ domainName: e.target.value })} />
                </Field>
                <Field label="Agency name">
                  <Input value={agency.agencyName} onChange={(e) => patchAgency({ agencyName: e.target.value })} />
                </Field>
                <Field label="Whitelabel type">
                  <Select
                    value={agency.whitelabelType}
                    onChange={(e) => patchAgency({ whitelabelType: e.target.value })}
                  >
                    <option value="B2C">B2C</option>
                    <option value="B2B">B2B</option>
                  </Select>
                </Field>
                <Field label="GST number">
                  <Input value={agency.gstNumber} onChange={(e) => patchAgency({ gstNumber: e.target.value })} />
                </Field>
                <Field label="PAN number">
                  <Input value={agency.panNumber} onChange={(e) => patchAgency({ panNumber: e.target.value })} />
                </Field>
                <Field label="Domain supplier name">
                  <Input
                    value={agency.domainSupplierName}
                    onChange={(e) => patchAgency({ domainSupplierName: e.target.value })}
                  />
                </Field>
              </div>
            ) : (
              <ReadGrid
                rows={[
                  { label: "Domain name", value: agency.domainName },
                  { label: "Agency name", value: agency.agencyName },
                  { label: "Whitelabel type", value: agency.whitelabelType },
                  { label: "GST number", value: agency.gstNumber },
                  { label: "PAN number", value: agency.panNumber },
                  { label: "Domain supplier", value: agency.domainSupplierName },
                ]}
              />
            )}
          </AdminSection>
        </>
      ) : activeTab === "homepage" ? (
        <AdminSection
          title="Homepage content manager"
          icon={Home}
          action={
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!homepageDirty || saving}
                onClick={resetHomepageDraft}
              >
                <X className="size-3" />
                Reset
              </Button>
              <Button
                type="button"
                variant="admin"
                size="xs"
                disabled={!homepageDirty || saving}
                onClick={() => void saveHomepageDraft()}
              >
                <Save className="size-3" />
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          }
        >
          <p className="mb-2 text-[11px] text-admin-ink-subtle">
            Edit homepage section text, CTA, and image URLs. Changes are saved to CMS.
          </p>
          <div className="space-y-3">
            {homepageDraft.sections.map((section) => (
              <div key={section.id} className="rounded-md border border-admin-border bg-white p-3">
                <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-admin-ink">
                  <ImageIcon className="size-3.5 text-admin-ink-subtle" />
                  {section.label}
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Field label="Heading" className="sm:col-span-2">
                    <Input
                      value={section.heading}
                      onChange={(e) => patchHomepageSection(section.id, { heading: e.target.value })}
                    />
                  </Field>
                  <Field label="Subheading" className="sm:col-span-2">
                    <Textarea
                      rows={2}
                      value={section.subheading}
                      onChange={(e) => patchHomepageSection(section.id, { subheading: e.target.value })}
                    />
                  </Field>
                  <Field label="CTA label">
                    <Input
                      value={section.ctaLabel}
                      onChange={(e) => patchHomepageSection(section.id, { ctaLabel: e.target.value })}
                    />
                  </Field>
                  <Field label="CTA link">
                    <Input
                      value={section.ctaLink}
                      onChange={(e) => patchHomepageSection(section.id, { ctaLink: e.target.value })}
                    />
                  </Field>
                  <Field label="Image URL" className="sm:col-span-2">
                    <Input
                      value={section.imageUrl}
                      onChange={(e) => patchHomepageSection(section.id, { imageUrl: e.target.value })}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </AdminSection>
      ) : activeTab === "packages" ? (
        <AdminSection
          title="Packages page content manager"
          icon={Map}
          action={
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!packagesPageDirty || saving}
                onClick={resetPackagesPageDraft}
              >
                <X className="size-3" />
                Reset
              </Button>
              <Button
                type="button"
                variant="admin"
                size="xs"
                disabled={!packagesPageDirty || saving}
                onClick={() => void savePackagesPageDraft()}
              >
                <Save className="size-3" />
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          }
        >
          <p className="mb-2 text-[11px] text-admin-ink-subtle">
            Edit all section-level copy and labels shown on `/packages`.
          </p>
          <div className="space-y-3">
            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-admin-ink">
                <ImageIcon className="size-3.5 text-admin-ink-subtle" />
                Hero section
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Title line 1">
                  <Input
                    value={packagesPageDraft.hero.titleLine1}
                    onChange={(e) => patchPackagesHero({ titleLine1: e.target.value })}
                  />
                </Field>
                <Field label="Title line 2">
                  <Input
                    value={packagesPageDraft.hero.titleLine2}
                    onChange={(e) => patchPackagesHero({ titleLine2: e.target.value })}
                  />
                </Field>
                <Field label="Subtitle" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={packagesPageDraft.hero.subtitle}
                    onChange={(e) => patchPackagesHero({ subtitle: e.target.value })}
                  />
                </Field>
                <Field label="Hero image URL" className="sm:col-span-2">
                  <Input
                    value={packagesPageDraft.hero.imageUrl}
                    onChange={(e) => patchPackagesHero({ imageUrl: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Top tab labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {packagesPageDraft.heroTabs.map((tab) => (
                  <Field key={tab.id} label={tab.id}>
                    <Input
                      value={tab.label}
                      onChange={(e) => patchPackagesTab(tab.id, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Discovery rows</div>
              <div className="space-y-2.5">
                {packagesPageDraft.rows.map((row) => (
                  <div key={row.id} className="rounded-md border border-admin-border/70 p-2.5">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-admin-ink-muted">
                      {row.id}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Field label="Title">
                        <Input
                          value={row.title}
                          onChange={(e) => patchPackagesRow(row.id, { title: e.target.value })}
                        />
                      </Field>
                      <Field label="CTA label">
                        <Input
                          value={row.ctaLabel}
                          onChange={(e) => patchPackagesRow(row.id, { ctaLabel: e.target.value })}
                        />
                      </Field>
                      <Field label="Subtitle" className="sm:col-span-2">
                        <Textarea
                          rows={2}
                          value={row.subtitle}
                          onChange={(e) => patchPackagesRow(row.id, { subtitle: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Offers section</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Section title">
                  <Input
                    value={packagesPageDraft.offers.title}
                    onChange={(e) => patchPackagesOffers({ title: e.target.value })}
                  />
                </Field>
                <Field label="View-all label">
                  <Input
                    value={packagesPageDraft.offers.viewAllLabel}
                    onChange={(e) => patchPackagesOffers({ viewAllLabel: e.target.value })}
                  />
                </Field>
                <Field label="Empty-state text" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={packagesPageDraft.offers.emptyState}
                    onChange={(e) => patchPackagesOffers({ emptyState: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            {(
              [
                ["tourism", "Official tourism section"],
                ["featured", "Featured packages section"],
                ["allPackages", "All packages section"],
                ["groupTrips", "Group trips section"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="rounded-md border border-admin-border bg-white p-3">
                <div className="mb-2 text-[12px] font-semibold text-admin-ink">{label}</div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Field label="Eyebrow">
                    <Input
                      value={packagesPageDraft[key].eyebrow}
                      onChange={(e) => patchPackagesHeading(key, { eyebrow: e.target.value })}
                    />
                  </Field>
                  <Field label="Title">
                    <Input
                      value={packagesPageDraft[key].title}
                      onChange={(e) => patchPackagesHeading(key, { title: e.target.value })}
                    />
                  </Field>
                  <Field label="Subtitle" className="sm:col-span-2">
                    <Textarea
                      rows={2}
                      value={packagesPageDraft[key].subtitle}
                      onChange={(e) => patchPackagesHeading(key, { subtitle: e.target.value })}
                    />
                  </Field>
                </div>
              </div>
            ))}

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Extra labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Explore-state button label">
                  <Input
                    value={packagesPageDraft.exploreStateLabel}
                    onChange={(e) => patchPackagesExploreLabel(e.target.value)}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Bottom CTA section</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Eyebrow">
                  <Input
                    value={packagesPageDraft.finalCta.eyebrow}
                    onChange={(e) => patchPackagesFinalCta({ eyebrow: e.target.value })}
                  />
                </Field>
                <Field label="Title">
                  <Input
                    value={packagesPageDraft.finalCta.title}
                    onChange={(e) => patchPackagesFinalCta({ title: e.target.value })}
                  />
                </Field>
                <Field label="Subtitle" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={packagesPageDraft.finalCta.subtitle}
                    onChange={(e) => patchPackagesFinalCta({ subtitle: e.target.value })}
                  />
                </Field>
                <Field label="Call button label">
                  <Input
                    value={packagesPageDraft.finalCta.callLabel}
                    onChange={(e) => patchPackagesFinalCta({ callLabel: e.target.value })}
                  />
                </Field>
                <Field label="WhatsApp button label">
                  <Input
                    value={packagesPageDraft.finalCta.whatsappLabel}
                    onChange={(e) => patchPackagesFinalCta({ whatsappLabel: e.target.value })}
                  />
                </Field>
                <Field label="Explore button label">
                  <Input
                    value={packagesPageDraft.finalCta.exploreLabel}
                    onChange={(e) => patchPackagesFinalCta({ exploreLabel: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          </div>
        </AdminSection>
      ) : activeTab === "offers" ? (
        <AdminSection
          title="Offers page content manager"
          icon={Sparkles}
          action={
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!offersPageDirty || saving}
                onClick={resetOffersPageDraft}
              >
                <X className="size-3" />
                Reset
              </Button>
              <Button
                type="button"
                variant="admin"
                size="xs"
                disabled={!offersPageDirty || saving}
                onClick={() => void saveOffersPageDraft()}
              >
                <Save className="size-3" />
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          }
        >
          <p className="mb-2 text-[11px] text-admin-ink-subtle">
            Edit all section-level copy and labels shown on `/offers`.
          </p>
          <div className="space-y-3">
            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-admin-ink">
                <ImageIcon className="size-3.5 text-admin-ink-subtle" />
                Hero section
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Badge">
                  <Input
                    value={offersPageDraft.hero.badge}
                    onChange={(e) => patchOffersHero({ badge: e.target.value })}
                  />
                </Field>
                <Field label="Browse button label">
                  <Input
                    value={offersPageDraft.hero.browseLabel}
                    onChange={(e) => patchOffersHero({ browseLabel: e.target.value })}
                  />
                </Field>
                <Field label="Title" className="sm:col-span-2">
                  <Input
                    value={offersPageDraft.hero.title}
                    onChange={(e) => patchOffersHero({ title: e.target.value })}
                  />
                </Field>
                <Field label="Subtitle" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={offersPageDraft.hero.subtitle}
                    onChange={(e) => patchOffersHero({ subtitle: e.target.value })}
                  />
                </Field>
                <Field label="WhatsApp button label">
                  <Input
                    value={offersPageDraft.hero.whatsappLabel}
                    onChange={(e) => patchOffersHero({ whatsappLabel: e.target.value })}
                  />
                </Field>
                <Field label="Trust note">
                  <Input
                    value={offersPageDraft.hero.trustNote}
                    onChange={(e) => patchOffersHero({ trustNote: e.target.value })}
                  />
                </Field>
                {offersPageDraft.hero.backdropImages.map((src, i) => (
                  <Field key={`backdrop-${i}`} label={`Backdrop image ${i + 1}`} className="sm:col-span-2">
                    <Input value={src} onChange={(e) => patchOffersBackdrop(i, e.target.value)} />
                  </Field>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Category labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {(
                  [
                    ["all", "All offers"],
                    ["holidays", "Holidays"],
                    ["hotels", "Hotels"],
                    ["flights", "Flights"],
                    ["bus", "Bus"],
                    ["bankOffers", "Bank offers"],
                    ["activities", "Activities"],
                  ] as const
                ).map(([key, label]) => (
                  <Field key={key} label={label}>
                    <Input
                      value={offersPageDraft.categoryLabels[key]}
                      onChange={(e) => patchOffersCategoryLabel(key, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">List section labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="More offers title">
                  <Input
                    value={offersPageDraft.list.moreOffersTitle}
                    onChange={(e) => patchOffersList({ moreOffersTitle: e.target.value })}
                  />
                </Field>
                <Field label="View-all-grid label">
                  <Input
                    value={offersPageDraft.list.viewAllAsGridLabel}
                    onChange={(e) => patchOffersList({ viewAllAsGridLabel: e.target.value })}
                  />
                </Field>
                <Field label="View-as-slider label">
                  <Input
                    value={offersPageDraft.list.viewAsSliderLabel}
                    onChange={(e) => patchOffersList({ viewAsSliderLabel: e.target.value })}
                  />
                </Field>
                <Field label="List count suffix">
                  <Input
                    value={offersPageDraft.list.listCountSuffix}
                    onChange={(e) => patchOffersList({ listCountSuffix: e.target.value })}
                  />
                </Field>
                <Field label="Empty-all title" className="sm:col-span-2">
                  <Input
                    value={offersPageDraft.list.emptyAllTitle}
                    onChange={(e) => patchOffersList({ emptyAllTitle: e.target.value })}
                  />
                </Field>
                <Field label="Empty-category suffix">
                  <Input
                    value={offersPageDraft.list.emptyCategorySuffix}
                    onChange={(e) => patchOffersList({ emptyCategorySuffix: e.target.value })}
                  />
                </Field>
                <Field label="View-all button label">
                  <Input
                    value={offersPageDraft.list.viewAllButtonLabel}
                    onChange={(e) => patchOffersList({ viewAllButtonLabel: e.target.value })}
                  />
                </Field>
                <Field label="Empty description" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={offersPageDraft.list.emptyDescription}
                    onChange={(e) => patchOffersList({ emptyDescription: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">How offers work section</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Section title">
                  <Input
                    value={offersPageDraft.how.title}
                    onChange={(e) => patchOffersHow({ title: e.target.value })}
                  />
                </Field>
                <Field label="Trust note">
                  <Input
                    value={offersPageDraft.how.trustNote}
                    onChange={(e) => patchOffersHow({ trustNote: e.target.value })}
                  />
                </Field>
              </div>
              <div className="mt-3 space-y-2.5">
                {offersPageDraft.how.steps.map((step, i) => (
                  <div key={`how-step-${i}`} className="rounded-md border border-admin-border/70 p-2.5">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-admin-ink-muted">
                      Step {i + 1}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Field label="Step label">
                        <Input
                          value={step.stepLabel}
                          onChange={(e) => patchOffersHowStep(i, { stepLabel: e.target.value })}
                        />
                      </Field>
                      <Field label="Title">
                        <Input
                          value={step.title}
                          onChange={(e) => patchOffersHowStep(i, { title: e.target.value })}
                        />
                      </Field>
                      <Field label="Body" className="sm:col-span-2">
                        <Textarea
                          rows={2}
                          value={step.body}
                          onChange={(e) => patchOffersHowStep(i, { body: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">FAQ section</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Section title" className="sm:col-span-2">
                  <Input
                    value={offersPageDraft.faq.title}
                    onChange={(e) => patchOffersFaqTitle(e.target.value)}
                  />
                </Field>
              </div>
              <div className="mt-3 space-y-2.5">
                {offersPageDraft.faq.items.map((item, i) => (
                  <div key={`faq-${i}`} className="rounded-md border border-admin-border/70 p-2.5">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-admin-ink-muted">
                      FAQ {i + 1}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Field label="Question" className="sm:col-span-2">
                        <Input
                          value={item.question}
                          onChange={(e) => patchOffersFaqItem(i, { question: e.target.value })}
                        />
                      </Field>
                      <Field label="Answer" className="sm:col-span-2">
                        <Textarea
                          rows={2}
                          value={item.answer}
                          onChange={(e) => patchOffersFaqItem(i, { answer: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Contact band</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Title" className="sm:col-span-2">
                  <Input
                    value={offersPageDraft.contactBand.title}
                    onChange={(e) => patchOffersContactBand({ title: e.target.value })}
                  />
                </Field>
                <Field label="Subtitle" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={offersPageDraft.contactBand.subtitle}
                    onChange={(e) => patchOffersContactBand({ subtitle: e.target.value })}
                  />
                </Field>
                <Field label="WhatsApp button label">
                  <Input
                    value={offersPageDraft.contactBand.whatsappLabel}
                    onChange={(e) => patchOffersContactBand({ whatsappLabel: e.target.value })}
                  />
                </Field>
                <Field label="Call button label">
                  <Input
                    value={offersPageDraft.contactBand.callLabel}
                    onChange={(e) => patchOffersContactBand({ callLabel: e.target.value })}
                  />
                </Field>
                <Field label="Browse packages label">
                  <Input
                    value={offersPageDraft.contactBand.browsePackagesLabel}
                    onChange={(e) => patchOffersContactBand({ browsePackagesLabel: e.target.value })}
                  />
                </Field>
                <Field label="Background image URL">
                  <Input
                    value={offersPageDraft.contactBand.backgroundImageUrl}
                    onChange={(e) => patchOffersContactBand({ backgroundImageUrl: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          </div>
        </AdminSection>
      ) : (
        <AdminSection
          title="Visa page content manager"
          icon={Stamp}
          action={
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!visaPageDirty || saving}
                onClick={resetVisaPageDraft}
              >
                <X className="size-3" />
                Reset
              </Button>
              <Button
                type="button"
                variant="admin"
                size="xs"
                disabled={!visaPageDirty || saving}
                onClick={() => void saveVisaPageDraft()}
              >
                <Save className="size-3" />
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          }
        >
          <p className="mb-2 text-[11px] text-admin-ink-subtle">
            Edit all section-level copy and labels shown on `/visa`.
          </p>
          <div className="space-y-3">
            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-admin-ink">
                <ImageIcon className="size-3.5 text-admin-ink-subtle" />
                Hero section
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Title line 1">
                  <Input
                    value={visaPageDraft.hero.titleLine1}
                    onChange={(e) => patchVisaHero({ titleLine1: e.target.value })}
                  />
                </Field>
                <Field label="Title line 2">
                  <Input
                    value={visaPageDraft.hero.titleLine2}
                    onChange={(e) => patchVisaHero({ titleLine2: e.target.value })}
                  />
                </Field>
                <Field label="Subtitle" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={visaPageDraft.hero.subtitle}
                    onChange={(e) => patchVisaHero({ subtitle: e.target.value })}
                  />
                </Field>
                <Field label="Image URL" className="sm:col-span-2">
                  <Input
                    value={visaPageDraft.hero.imageUrl}
                    onChange={(e) => patchVisaHero({ imageUrl: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Filter labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Delivery label">
                  <Input
                    value={visaPageDraft.filters.deliveryLabel}
                    onChange={(e) => patchVisaFilters({ deliveryLabel: e.target.value })}
                  />
                </Field>
                <Field label="Type label">
                  <Input
                    value={visaPageDraft.filters.typeLabel}
                    onChange={(e) => patchVisaFilters({ typeLabel: e.target.value })}
                  />
                </Field>
                <Field label="Documents label">
                  <Input
                    value={visaPageDraft.filters.documentsLabel}
                    onChange={(e) => patchVisaFilters({ documentsLabel: e.target.value })}
                  />
                </Field>
                <Field label="Holidays label">
                  <Input
                    value={visaPageDraft.filters.holidaysLabel}
                    onChange={(e) => patchVisaFilters({ holidaysLabel: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Filter option labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Delivery: Any time">
                  <Input
                    value={visaPageDraft.filters.deliveryAnyTime}
                    onChange={(e) => patchVisaFilters({ deliveryAnyTime: e.target.value })}
                  />
                </Field>
                <Field label="Delivery: Within 7 days">
                  <Input
                    value={visaPageDraft.filters.deliveryWithin7Days}
                    onChange={(e) => patchVisaFilters({ deliveryWithin7Days: e.target.value })}
                  />
                </Field>
                <Field label="Delivery: Within 30 days">
                  <Input
                    value={visaPageDraft.filters.deliveryWithin30Days}
                    onChange={(e) => patchVisaFilters({ deliveryWithin30Days: e.target.value })}
                  />
                </Field>
                <Field label="Type: All">
                  <Input
                    value={visaPageDraft.filters.typeAll}
                    onChange={(e) => patchVisaFilters({ typeAll: e.target.value })}
                  />
                </Field>
                <Field label="Type: E-Visa">
                  <Input
                    value={visaPageDraft.filters.typeEVisa}
                    onChange={(e) => patchVisaFilters({ typeEVisa: e.target.value })}
                  />
                </Field>
                <Field label="Type: Sticker">
                  <Input
                    value={visaPageDraft.filters.typeSticker}
                    onChange={(e) => patchVisaFilters({ typeSticker: e.target.value })}
                  />
                </Field>
                <Field label="Type: DAC">
                  <Input
                    value={visaPageDraft.filters.typeDac}
                    onChange={(e) => patchVisaFilters({ typeDac: e.target.value })}
                  />
                </Field>
                <Field label="Type: ETA">
                  <Input
                    value={visaPageDraft.filters.typeEta}
                    onChange={(e) => patchVisaFilters({ typeEta: e.target.value })}
                  />
                </Field>
                <Field label="Documents: Any">
                  <Input
                    value={visaPageDraft.filters.documentsAny}
                    onChange={(e) => patchVisaFilters({ documentsAny: e.target.value })}
                  />
                </Field>
                <Field label="Documents: Passport + Photo">
                  <Input
                    value={visaPageDraft.filters.documentsPassportPhoto}
                    onChange={(e) => patchVisaFilters({ documentsPassportPhoto: e.target.value })}
                  />
                </Field>
                <Field label="Documents: Expert Checked">
                  <Input
                    value={visaPageDraft.filters.documentsExpertChecked}
                    onChange={(e) => patchVisaFilters({ documentsExpertChecked: e.target.value })}
                  />
                </Field>
                <Field label="Holidays: Any">
                  <Input
                    value={visaPageDraft.filters.holidaysAny}
                    onChange={(e) => patchVisaFilters({ holidaysAny: e.target.value })}
                  />
                </Field>
                <Field label="Holidays: December">
                  <Input
                    value={visaPageDraft.filters.holidaysDecember}
                    onChange={(e) => patchVisaFilters({ holidaysDecember: e.target.value })}
                  />
                </Field>
                <Field label="Holidays: January">
                  <Input
                    value={visaPageDraft.filters.holidaysJanuary}
                    onChange={(e) => patchVisaFilters({ holidaysJanuary: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Grid card labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Grid section id">
                  <Input
                    value={visaPageDraft.grid.sectionId}
                    onChange={(e) => patchVisaGrid({ sectionId: e.target.value })}
                  />
                </Field>
                <Field label="Type header">
                  <Input
                    value={visaPageDraft.grid.typeHeader}
                    onChange={(e) => patchVisaGrid({ typeHeader: e.target.value })}
                  />
                </Field>
                <Field label="Valid header">
                  <Input
                    value={visaPageDraft.grid.validHeader}
                    onChange={(e) => patchVisaGrid({ validHeader: e.target.value })}
                  />
                </Field>
                <Field label="Fees header">
                  <Input
                    value={visaPageDraft.grid.feesHeader}
                    onChange={(e) => patchVisaGrid({ feesHeader: e.target.value })}
                  />
                </Field>
                <Field label="Visa-by prefix">
                  <Input
                    value={visaPageDraft.grid.visaByPrefix}
                    onChange={(e) => patchVisaGrid({ visaByPrefix: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Map view section</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Map title">
                  <Input
                    value={visaPageDraft.map.title}
                    onChange={(e) => patchVisaMap({ title: e.target.value })}
                  />
                </Field>
                <Field label="Map subtitle" className="sm:col-span-2">
                  <Textarea
                    rows={2}
                    value={visaPageDraft.map.subtitle}
                    onChange={(e) => patchVisaMap({ subtitle: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-md border border-admin-border bg-white p-3">
              <div className="mb-2 text-[12px] font-semibold text-admin-ink">Floating switcher labels</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Grid button aria label">
                  <Input
                    value={visaPageDraft.switcher.gridAriaLabel}
                    onChange={(e) => patchVisaSwitcher({ gridAriaLabel: e.target.value })}
                  />
                </Field>
                <Field label="Map button aria label">
                  <Input
                    value={visaPageDraft.switcher.mapAriaLabel}
                    onChange={(e) => patchVisaSwitcher({ mapAriaLabel: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          </div>
        </AdminSection>
      )}
    </div>
  );
}
