/**
 * Day-by-day plan and inclusions for each group trip, shown on
 * /group-trips/[tripId]. Keyed by `InfluencerTrip.id`.
 *
 * DRAFT CONTENT: written from each trip's route and duration. Confirm hotels,
 * meals, transfers and activities with the operations team before relying on
 * it; a customer may hold Tripime to anything listed under `included`.
 */
export interface GroupTripDetails {
  overview: string;
  highlights: string[];
  itinerary: { title: string; description: string }[];
  stays: string;
  groupSize: string;
  included: string[];
  excluded: string[];
}

export const GROUP_TRIP_DETAILS: Record<string, GroupTripDetails> = {
  "bali-retreat": {
    overview:
      "A slow week across Bali: rice terraces and temples around Ubud, the misty lakes of the highlands, and cliff-top sunsets in Uluwatu, with a small group and a Tripime trip lead throughout.",
    highlights: [
      "Sunrise at the Handara gate",
      "Tegallalang rice terraces and Ubud palace",
      "Uluwatu temple and Kecak fire dance",
      "Private pool villa nights in Ubud",
    ],
    itinerary: [
      { title: "Arrive in Bali, transfer to Ubud", description: "Airport pickup and drive to your Ubud villa. Evening welcome dinner with the group." },
      { title: "Ubud temples and rice terraces", description: "Tegallalang terraces, Tirta Empul water temple and a walk through Ubud market." },
      { title: "Free morning, Balinese cooking class", description: "Morning at leisure or an optional spa. Afternoon cooking class with a local family." },
      { title: "Highlands: Handara and Ulun Danu", description: "Early start for the Handara gate, then the lake temple at Bratan and a stop at a coffee plantation." },
      { title: "Move to Uluwatu", description: "Transfer south to the coast. Beach afternoon and sunset at Uluwatu temple with the Kecak dance." },
      { title: "Beach day and farewell dinner", description: "Free day at Padang Padang or Melasti beach. Group seafood dinner at Jimbaran." },
      { title: "Departure", description: "Breakfast and airport drop." },
    ],
    stays: "3 nights pool villa in Ubud, 3 nights resort in Uluwatu (or similar)",
    groupSize: "10–16 travellers",
    included: [
      "6 nights' stay on twin sharing",
      "Daily breakfast, welcome and farewell dinners",
      "Airport transfers and all sightseeing in a private AC vehicle",
      "Entry tickets for listed temples and the Kecak dance",
      "Cooking class",
      "Tripime trip lead for the whole group",
    ],
    excluded: [
      "International flights",
      "Indonesia visa on arrival fee and tourist levy",
      "Travel insurance",
      "Lunches, drinks and personal expenses",
      "Optional activities such as spa or water sports",
    ],
  },
  "maldives-slow-escape": {
    overview:
      "Four unhurried nights in the Maldives: an overwater villa, snorkelling over the house reef and a private sandbank picnic, with seaplane or speedboat transfers handled for you.",
    highlights: [
      "Overwater villa with lagoon access",
      "Private sandbank picnic",
      "Guided snorkelling trip",
      "Sunset dolphin cruise",
    ],
    itinerary: [
      { title: "Arrive in Malé, transfer to the resort", description: "Meet at Malé airport and transfer to the resort by speedboat or seaplane. Settle into your villa." },
      { title: "Snorkelling and house reef", description: "Guided snorkelling trip in the morning; afternoon free on the reef or at the spa." },
      { title: "Sandbank picnic", description: "Boat out to a private sandbank for a picnic lunch and swim." },
      { title: "Free day and sunset cruise", description: "Day at leisure. Evening sunset cruise to look for dolphins." },
      { title: "Departure", description: "Breakfast and transfer back to Malé airport." },
    ],
    stays: "4 nights overwater villa (or similar)",
    groupSize: "8–12 travellers",
    included: [
      "4 nights' stay on twin sharing",
      "Half board (breakfast and dinner)",
      "Return speedboat or seaplane transfers from Malé",
      "Snorkelling trip, sandbank picnic and sunset cruise",
      "Green tax",
      "Tripime trip lead for the whole group",
    ],
    excluded: [
      "International flights",
      "Lunches and drinks unless listed",
      "Travel insurance",
      "Spa, diving and other optional activities",
    ],
  },
  "kashmir-winter-trail": {
    overview:
      "Kashmir in winter: a houseboat night on Dal Lake, snow days in Gulmarg and the quiet pine valleys of Pahalgam, with warm stays and a local guide.",
    highlights: [
      "Houseboat stay and shikara ride on Dal Lake",
      "Gulmarg Gondola and snow activities",
      "Betaab and Aru valleys in Pahalgam",
      "Mughal gardens in Srinagar",
    ],
    itinerary: [
      { title: "Arrive in Srinagar", description: "Airport pickup, check in to a Dal Lake houseboat and an evening shikara ride." },
      { title: "Srinagar sightseeing", description: "Mughal gardens, Shankaracharya temple and the old city. Move to a hotel." },
      { title: "Drive to Gulmarg", description: "Transfer to Gulmarg. Afternoon in the snow: sledging or a beginner ski session." },
      { title: "Gulmarg Gondola", description: "Gondola ride to Kongdoori (Phase 2 subject to weather), then free time in the snow." },
      { title: "Drive to Pahalgam", description: "Scenic drive via the saffron fields and Avantipora ruins. Evening at leisure by the Lidder river." },
      { title: "Pahalgam valleys", description: "Visit Betaab and Aru valleys by local cab. Back to Srinagar in the evening." },
      { title: "Departure", description: "Breakfast and airport drop." },
    ],
    stays: "1 night houseboat, 2 nights Srinagar, 2 nights Gulmarg, 1 night Pahalgam (or similar)",
    groupSize: "12–18 travellers",
    included: [
      "6 nights' stay on twin sharing",
      "Daily breakfast and dinner",
      "Airport transfers and sightseeing by private vehicle",
      "Shikara ride on Dal Lake",
      "Tripime trip lead and local guide",
    ],
    excluded: [
      "Flights to and from Srinagar",
      "Gondola tickets, ski equipment and snow gear hire",
      "Pahalgam and Gulmarg local union cabs",
      "Travel insurance and personal expenses",
    ],
  },
  "goa-new-year": {
    overview:
      "Ring in the new year in North Goa: a Panaji heritage walk, a local food trail, beach time in Morjim and Arambol, and a new year's eve party with the group.",
    highlights: [
      "Fontainhas heritage and food walk",
      "New year's eve beach party",
      "Sunset drum circle at Arambol",
      "Beach stay in Morjim",
    ],
    itinerary: [
      { title: "Arrive in Goa, Panaji", description: "Pickup from Goa airport or Madgaon station. Evening Fontainhas walk and Goan dinner." },
      { title: "Food trail and move to Morjim", description: "Local food trail: poi, chouriço and bebinca. Afternoon transfer to the Morjim beach stay." },
      { title: "New year's eve", description: "Beach day, then a new year's eve party with the group." },
      { title: "Arambol and departure", description: "Late breakfast, Arambol beach and departure drop." },
    ],
    stays: "1 night Panaji, 2 nights Morjim beach stay (or similar)",
    groupSize: "14–20 travellers",
    included: [
      "3 nights' stay on twin sharing",
      "Daily breakfast and the welcome dinner",
      "Pickup and drop from Goa airport or Madgaon station",
      "Heritage walk and food trail tastings",
      "Entry to the group's new year's eve party",
      "Tripime trip lead",
    ],
    excluded: [
      "Travel to and from Goa",
      "Drinks and meals not listed",
      "Scooter hire and water sports",
      "Travel insurance and personal expenses",
    ],
  },
  "manali-snow-camp": {
    overview:
      "A winter getaway in Manali: snow play in Solang Valley, bonfire nights, and photo walks through Old Manali's cafés and the Hadimba temple cedars.",
    highlights: [
      "Snow day in Solang Valley",
      "Bonfire and music night",
      "Old Manali photo walk",
      "Hadimba temple and Vashisht hot springs",
    ],
    itinerary: [
      { title: "Arrive in Manali", description: "Arrive by overnight Volvo or flight to Bhuntar. Check in and evening at the Mall Road." },
      { title: "Solang Valley snow day", description: "Full day in Solang Valley for snow activities. Bonfire night at the stay." },
      { title: "Old Manali photo walk", description: "Hadimba temple, Vashisht hot springs and a photo walk through Old Manali." },
      { title: "Free day", description: "Optional trip to Atal Tunnel and Sissu (weather permitting), or a café day." },
      { title: "Departure", description: "Breakfast and drop at the Volvo stand or Bhuntar airport." },
    ],
    stays: "4 nights in a cottage stay in Manali (or similar)",
    groupSize: "14–20 travellers",
    included: [
      "4 nights' stay on twin or triple sharing",
      "Daily breakfast and dinner",
      "Local sightseeing by private vehicle",
      "Bonfire night",
      "Tripime trip lead",
    ],
    excluded: [
      "Travel to and from Manali",
      "Snow activities, gear hire and Atal Tunnel permits",
      "Lunches and personal expenses",
      "Travel insurance",
    ],
  },
  "kerala-backwater-diaries": {
    overview:
      "Kerala at an easy pace: Fort Kochi's old streets, the tea hills of Munnar, and a night aboard a private houseboat on the Alleppey backwaters.",
    highlights: [
      "Fort Kochi and a Kathakali show",
      "Tea estate visit in Munnar",
      "Overnight houseboat in Alleppey",
      "Kerala meals on a banana leaf",
    ],
    itinerary: [
      { title: "Arrive in Kochi", description: "Airport pickup. Fort Kochi walk, Chinese fishing nets and an evening Kathakali show." },
      { title: "Drive to Munnar", description: "Scenic drive past waterfalls and spice gardens into the tea hills." },
      { title: "Munnar tea hills", description: "Tea museum and estate walk, Mattupetty dam and Echo Point." },
      { title: "Spice gardens and a slow morning", description: "Morning at leisure among the plantations; afternoon spice plantation tour." },
      { title: "Alleppey houseboat", description: "Board a private houseboat for a day and night on the backwaters, with meals on board." },
      { title: "Departure", description: "Disembark after breakfast and drop at Kochi airport." },
    ],
    stays: "1 night Kochi, 3 nights Munnar, 1 night houseboat (or similar)",
    groupSize: "10–16 travellers",
    included: [
      "5 nights' stay on twin sharing",
      "Daily breakfast; all meals on the houseboat",
      "Airport transfers and sightseeing by private AC vehicle",
      "Kathakali show and tea museum entry",
      "Tripime trip lead",
    ],
    excluded: [
      "Flights to and from Kochi",
      "Lunches and dinners outside the houseboat",
      "Travel insurance and personal expenses",
      "Optional activities such as Ayurvedic massage",
    ],
  },
};
