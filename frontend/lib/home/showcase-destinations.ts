import { EXPLORER_DESTINATIONS, TRENDING_TRIPS } from "./home-data";

export type ShowcaseRegion = "domestic" | "international";

export interface ShowcaseDestination {
  id: string;
  name: string;
  country: string;
  region: ShowcaseRegion;
  tagline: string;
  /** Famous places and experiences shown as chips. */
  places: string[];
  image: string;
  /** Only set when a real starting price exists in the site's data; otherwise the card says "Price on request". */
  startingPrice?: string;
  href: string;
}

/** Real starting prices already published on the site (trending trips and explorer cards). */
function priceFor(id: string): string | undefined {
  return (
    TRENDING_TRIPS.find((t) => t.id === id)?.price ??
    EXPLORER_DESTINATIONS.find((d) => d.id === id)?.startingPrice
  );
}

const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

type Draft = Omit<ShowcaseDestination, "startingPrice" | "href">;

const DRAFTS: Draft[] = [
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    region: "international",
    tagline: "Rice terraces, cliff-top temples and private pool villas.",
    places: ["Uluwatu Temple", "Tegallalang Terraces", "Ubud", "Nusa Penida"],
    image: "/destinations/bali.jpg",
  },
  {
    id: "maldives",
    name: "Maldives",
    country: "Maldives",
    region: "international",
    tagline: "Overwater villas on turquoise lagoons, made for honeymoons.",
    places: ["Overwater villas", "Malé", "Maafushi", "Sunset cruise"],
    image: "/destinations/maldives.jpg",
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    region: "international",
    tagline: "Record-breaking skyline, desert safaris and shopping.",
    places: ["Burj Khalifa", "Palm Jumeirah", "Desert safari", "Dubai Marina"],
    image: "/destinations/dubai.jpg",
  },
  {
    id: "kashmir",
    name: "Kashmir",
    country: "India",
    region: "domestic",
    tagline: "Houseboats on Dal Lake and snow-capped Himalayan meadows.",
    places: ["Dal Lake", "Gulmarg", "Pahalgam", "Sonamarg"],
    image: "/destinations/kashmir.jpg",
  },
  {
    id: "thailand",
    name: "Thailand",
    country: "Thailand",
    region: "international",
    tagline: "Island hopping, street food and golden temples.",
    places: ["Phuket", "Phi Phi Islands", "Bangkok", "Krabi"],
    image: "/destinations/thailand.jpg",
  },
  {
    id: "sri-lanka",
    name: "Sri Lanka",
    country: "Sri Lanka",
    region: "international",
    tagline: "Ancient rock fortresses, tea hills and golden beaches.",
    places: ["Sigiriya", "Ella", "Galle Fort", "Kandy"],
    image: "/showcase/sri-lanka.jpg",
  },
  {
    id: "malaysia",
    name: "Malaysia",
    country: "Malaysia",
    region: "international",
    tagline: "Twin towers, island beaches and a street-food capital.",
    places: ["Petronas Towers", "Langkawi", "Penang", "Genting Highlands"],
    image: "/showcase/malaysia.jpg",
  },
  {
    id: "laos",
    name: "Laos",
    country: "Laos",
    region: "international",
    tagline: "Slow-paced river towns and turquoise waterfalls.",
    places: ["Luang Prabang", "Kuang Si Falls", "Vang Vieng", "Vientiane"],
    image: "/showcase/laos.jpg",
  },
  {
    id: "cambodia",
    name: "Cambodia",
    country: "Cambodia",
    region: "international",
    tagline: "Sunrise over Angkor Wat and the temples of Siem Reap.",
    places: ["Angkor Wat", "Siem Reap", "Bayon Temple", "Phnom Penh"],
    image: "/showcase/cambodia.jpg",
  },
  {
    id: "russia",
    name: "Russia",
    country: "Russia",
    region: "international",
    tagline: "Onion domes, grand palaces and white nights.",
    places: ["Red Square, Moscow", "St Petersburg", "Hermitage Museum", "Lake Baikal"],
    image: "/showcase/russia.jpg",
  },
  {
    id: "goa",
    name: "Goa",
    country: "India",
    region: "domestic",
    tagline: "Beach shacks, Portuguese lanes and easy weekends.",
    places: ["Baga Beach", "Fort Aguada", "Old Goa", "Palolem"],
    image: pexels(457882),
  },
  {
    id: "kerala",
    name: "Kerala",
    country: "India",
    region: "domestic",
    tagline: "Quiet backwaters, tea estates and Ayurveda retreats.",
    places: ["Alleppey backwaters", "Munnar", "Kovalam", "Thekkady"],
    image: pexels(962464),
  },
  {
    id: "manali",
    name: "Manali",
    country: "India",
    region: "domestic",
    tagline: "Snow, trekking and river rafting in the Himalayas.",
    places: ["Solang Valley", "Rohtang Pass", "Old Manali", "Hadimba Temple"],
    image: pexels(1366919),
  },
  {
    id: "rajasthan",
    name: "Rajasthan",
    country: "India",
    region: "domestic",
    tagline: "Royal forts, palaces and desert camps.",
    places: ["Amer Fort, Jaipur", "Lake Pichola, Udaipur", "Jaisalmer", "Jodhpur"],
    image: "/showcase/rajasthan.jpg",
  },
  {
    id: "andaman",
    name: "Andaman",
    country: "India",
    region: "domestic",
    tagline: "Clear water, white sand and some of India's best diving.",
    places: ["Havelock Island", "Radhanagar Beach", "Neil Island", "Port Blair"],
    image: "/showcase/andaman.jpg",
  },
  {
    id: "singapore",
    name: "Singapore",
    country: "Singapore",
    region: "international",
    tagline: "A spotless city of gardens, skyline views and family fun.",
    places: ["Sentosa", "Gardens by the Bay", "Marina Bay Sands", "Night Safari"],
    image: pexels(777059),
  },
];

export const SHOWCASE_DESTINATIONS: ShowcaseDestination[] = DRAFTS.map((d) => ({
  ...d,
  startingPrice: priceFor(d.id),
  href: `/packages?q=${encodeURIComponent(d.name)}`,
}));
