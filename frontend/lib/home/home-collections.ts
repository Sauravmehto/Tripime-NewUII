/**
 * Content for the home page collection sections (trending arches, promo banners, domestic and
 * international rails, festive carousel, spiritual packages).
 *
 * Prices and durations are indicative "starting from" figures for display. Keep them in step with
 * the real package prices before launch: where a destination already appears in home-data.ts, the
 * same figure is used here.
 */

/** Pexels photo URL (free licence). Every id below was checked to load and to show its subject. */
const pexels = (id: number, width = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

const search = (q: string) => `/packages?q=${encodeURIComponent(q)}`;

export interface CollectionItem {
  id: string;
  name: string;
  image: string;
  alt: string;
  price: string;
  href: string;
}

const PHOTOS = {
  bali: { image: "/destinations/bali.jpg", alt: "Split gateway temple in Bali" },
  dubai: { image: "/destinations/dubai.jpg", alt: "Dubai skyline at night" },
  kashmir: { image: "/destinations/kashmir.jpg", alt: "Shikaras on Dal Lake in Kashmir" },
  maldives: { image: "/destinations/maldives.jpg", alt: "Overwater villas in the Maldives" },
  thailand: { image: "/destinations/thailand.jpg", alt: "Limestone island rising from the sea in Thailand" },
  russia: { image: "/showcase/russia.jpg", alt: "Onion domes of St Basil's Cathedral in Moscow" },
  sriLanka: { image: "/showcase/sri-lanka.jpg", alt: "Sigiriya rock fortress from above, Sri Lanka" },
  malaysia: { image: "/showcase/malaysia.jpg", alt: "Petronas Towers in Kuala Lumpur at dusk" },
  cambodia: { image: "/showcase/cambodia.jpg", alt: "Angkor Wat at sunrise, Cambodia" },
  andaman: { image: "/showcase/andaman.jpg", alt: "Palm-lined white-sand beach in the Andamans" },
  rajasthan: { image: "/showcase/rajasthan.jpg", alt: "Amer Fort near Jaipur at sunset" },
  europe: { image: pexels(460672), alt: "Westminster and Big Ben in London" },
  paris: { image: pexels(1461974), alt: "Eiffel Tower in Paris against a blue sky" },
  rome: { image: pexels(532263), alt: "The Colosseum in Rome" },
  swiss: { image: pexels(35492771), alt: "Swiss village below snow-capped Alps" },
  vietnam: { image: pexels(31387030), alt: "Cruise boat in Ha Long Bay, Vietnam" },
  kerala: { image: pexels(962464), alt: "Houseboat on the Kerala backwaters" },
  manali: { image: pexels(1366919), alt: "Snowy Himalayan peaks near Manali" },
  delhi: { image: pexels(789750), alt: "India Gate in New Delhi" },
  goa: { image: pexels(457882), alt: "Palm-fringed beach in Goa" },
  mumbai: { image: pexels(3454027), alt: "Gateway of India in Mumbai" },
  kolkata: { image: pexels(29484335), alt: "Howrah Bridge at sunrise in Kolkata" },
  singapore: { image: pexels(777059), alt: "Marina Bay skyline in Singapore" },
  georgia: { image: pexels(17286332), alt: "Old town of Tbilisi, Georgia" },
  tamilTemple: { image: pexels(10070972), alt: "Painted temple gopuram in Tamil Nadu" },
  agra: { image: pexels(3881104), alt: "Taj Mahal under a blue sky" },
  udaipur: { image: pexels(33779666), alt: "Lake Palace in Udaipur" },
  ladakh: { image: pexels(26870963), alt: "Pangong Tso lake in Ladakh" },
  darjeeling: { image: pexels(33736751), alt: "Ropeway over Darjeeling tea gardens" },
  meghalaya: { image: pexels(34182421), alt: "Living root bridge in Meghalaya" },
  khajuraho: { image: pexels(7184626), alt: "Kandariya Mahadeva Temple in Khajuraho" },
  varanasi: { image: pexels(40411831), alt: "Ghats along the Ganges in Varanasi" },
  kedarnath: { image: pexels(15031440), alt: "Kedarnath Temple below Himalayan peaks" },
  amritsar: { image: pexels(28905554), alt: "Golden Temple reflected at dusk in Amritsar" },
  japan: { image: pexels(4336279), alt: "Pagoda and Mount Fuji in spring" },
  bhutan: { image: pexels(17505615), alt: "Tiger's Nest monastery on a cliff in Bhutan" },
} as const;

type PhotoKey = keyof typeof PHOTOS;

function item(id: PhotoKey, name: string, price: string, query = name): CollectionItem {
  return { id, name, price, href: search(query), ...PHOTOS[id] };
}

/** "Top Trending Destinations" arch row. */
export const TRENDING_ARCHES: CollectionItem[] = [
  item("europe", "Europe", "₹1,49,999"),
  item("vietnam", "Vietnam", "₹39,999"),
  item("bali", "Bali", "₹52,999"),
  item("kashmir", "Kashmir", "₹18,499"),
  item("kerala", "Kerala", "₹16,499"),
  item("dubai", "Dubai", "₹45,999"),
  item("maldives", "Maldives", "₹89,999"),
  item("thailand", "Thailand", "₹42,999"),
];

export interface RegionTab {
  id: string;
  label: string;
  items: CollectionItem[];
}

export const DOMESTIC_REGIONS: RegionTab[] = [
  {
    id: "north",
    label: "North India",
    items: [
      item("kashmir", "Kashmir", "₹18,499"),
      item("manali", "Manali", "₹14,999"),
      item("ladakh", "Ladakh", "₹24,999"),
      item("agra", "Agra", "₹6,999"),
      item("delhi", "Delhi", "₹4,299"),
    ],
  },
  {
    id: "west",
    label: "West India",
    items: [
      item("goa", "Goa", "₹12,999"),
      item("udaipur", "Udaipur", "₹13,499"),
      item("rajasthan", "Rajasthan", "₹15,999"),
      item("mumbai", "Mumbai", "₹7,999"),
    ],
  },
  {
    id: "south",
    label: "South India",
    items: [
      item("kerala", "Kerala", "₹16,499"),
      item("tamilTemple", "Tamil Nadu", "₹14,499"),
      item("andaman", "Andaman", "₹27,999"),
    ],
  },
  {
    id: "east",
    label: "East & Northeast",
    items: [
      item("darjeeling", "Darjeeling", "₹15,499"),
      item("meghalaya", "Meghalaya", "₹19,999"),
      item("kolkata", "Kolkata", "₹8,999"),
    ],
  },
  {
    id: "central",
    label: "Central India",
    items: [
      item("khajuraho", "Khajuraho", "₹9,999"),
      item("varanasi", "Varanasi", "₹14,999"),
    ],
  },
];

export const INTERNATIONAL_REGIONS: RegionTab[] = [
  {
    id: "asia",
    label: "Asia",
    items: [
      item("bhutan", "Bhutan", "₹37,199"),
      item("japan", "Japan", "₹1,43,750"),
      item("maldives", "Maldives", "₹89,999"),
      item("sriLanka", "Sri Lanka", "₹25,886"),
      item("thailand", "Thailand", "₹42,999"),
      item("singapore", "Singapore", "₹38,999"),
      item("vietnam", "Vietnam", "₹39,999"),
    ],
  },
  {
    id: "europe",
    label: "Europe",
    items: [
      item("paris", "France", "₹1,29,999"),
      item("swiss", "Switzerland", "₹1,59,999"),
      item("rome", "Italy", "₹1,34,999"),
      item("europe", "United Kingdom", "₹1,49,999"),
      item("russia", "Russia", "₹82,149"),
    ],
  },
  {
    id: "middle-east",
    label: "Middle East & Caucasus",
    items: [
      item("dubai", "Dubai", "₹45,999"),
      item("georgia", "Georgia", "₹54,999"),
    ],
  },
  {
    id: "southeast",
    label: "Southeast Asia",
    items: [
      item("bali", "Bali", "₹52,999"),
      item("malaysia", "Malaysia", "₹34,999"),
      item("cambodia", "Cambodia", "₹44,999"),
    ],
  },
];

/** Christmas & New Year carousel. */
export const FESTIVE_PACKAGES: CollectionItem[] = [
  item("russia", "Russia", "₹82,149"),
  item("dubai", "Dubai", "₹45,999"),
  item("manali", "Manali", "₹14,999"),
  item("goa", "Goa", "₹12,999"),
  item("darjeeling", "North East", "₹24,199", "Darjeeling"),
  item("singapore", "Singapore", "₹38,999"),
  item("thailand", "Thailand", "₹42,999"),
  item("swiss", "Switzerland", "₹1,59,999"),
];

export interface SpiritualPackage extends CollectionItem {
  duration: string;
}

export const SPIRITUAL_PACKAGES: SpiritualPackage[] = [
  { ...item("kedarnath", "Chardham Yatra", "₹25,699", "Kedarnath"), duration: "9N / 10D" },
  { ...item("tamilTemple", "Rameswaram & Madurai", "₹20,999", "Rameswaram"), duration: "4N / 5D" },
  { ...item("varanasi", "Varanasi", "₹14,999"), duration: "3N / 4D" },
  { ...item("amritsar", "Amritsar", "₹12,499"), duration: "2N / 3D" },
];

export interface PromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  place: string;
  cta: string;
  href: string;
  /** Three photos shown inside arched frames. */
  photos: { image: string; alt: string }[];
  /** Tailwind classes for the slide's background tint and accent colour. */
  theme: { bg: string; ink: string; button: string };
}

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: "honeymoon",
    eyebrow: "Honeymoon specials",
    title: "Romance your way",
    body: "Private villas, candlelit dinners and slow mornings, planned around the two of you.",
    place: "Maldives · Bali · Kerala",
    cta: "Plan my honeymoon",
    href: search("Honeymoon"),
    photos: [PHOTOS.maldives, PHOTOS.bali, PHOTOS.kerala],
    theme: { bg: "from-rose-50 via-white to-amber-50", ink: "text-rose-900", button: "bg-rose-700 hover:bg-rose-800" },
  },
  {
    id: "mountains",
    eyebrow: "Winter in the hills",
    title: "Chase the first snow",
    body: "Snow days, bonfire nights and mountain stays with transfers sorted end to end.",
    place: "Kashmir · Manali · Ladakh",
    cta: "See winter trips",
    href: search("Kashmir"),
    photos: [PHOTOS.kashmir, PHOTOS.manali, PHOTOS.ladakh],
    theme: { bg: "from-sky-50 via-white to-indigo-50", ink: "text-sky-950", button: "bg-sky-700 hover:bg-sky-800" },
  },
  {
    id: "europe",
    eyebrow: "Europe, made easy",
    title: "Your first Europe trip",
    body: "Visa help, rail passes and handpicked stays across the classics, in one itinerary.",
    place: "Paris · Switzerland · Rome",
    cta: "Explore Europe",
    href: search("Europe"),
    photos: [PHOTOS.paris, PHOTOS.swiss, PHOTOS.rome],
    theme: { bg: "from-amber-50 via-white to-emerald-50", ink: "text-emerald-950", button: "bg-emerald-700 hover:bg-emerald-800" },
  },
];
