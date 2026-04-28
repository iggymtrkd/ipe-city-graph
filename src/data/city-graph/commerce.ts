import type { CommerceService } from "@/types/city-graph";

// Real venue coordinates — geocoded from OpenStreetMap Nominatim
// Founder Haus: Av. dos Merlins, 156
const FOUNDER_HAUS = { lat: -27.43890, lon: -48.49985 };
// AI Haus: R. da Anchôva, 315
const AI_HAUS = { lat: -27.43747, lon: -48.50342 };
// Privacy Haus: R. dos Corais, 244
const PRIVACY_HAUS = { lat: -27.44166, lon: -48.50434 };

export { FOUNDER_HAUS, AI_HAUS, PRIVACY_HAUS };

export const commerceEntities: CommerceService[] = [
  {
    id: "com-founder-haus",
    layer: "commerce",
    label: "Founder Haus",
    description: "The main hub of Ipê Village — a co-living and co-working space for builders, founders, and techno-optimists on Av. dos Merlins, 156. Where most city activity converges.",
    location: FOUNDER_HAUS,
    status: "active",
    createdAt: "2025-11-01",
    kind: "co-working",
    provider: "person-lucas",
    priceModel: "free",
    availability: "available",
  },
  {
    id: "com-ai-haus",
    layer: "commerce",
    label: "AI Haus",
    description: "Dedicated AI research and hacking space on R. da Anchôva, 315. Hosts ML workshops, agent hackathons, and inference infrastructure for the village.",
    location: AI_HAUS,
    status: "active",
    createdAt: "2026-01-10",
    kind: "co-working",
    provider: "person-ana",
    priceModel: "free",
    availability: "available",
  },
  {
    id: "com-privacy-haus",
    layer: "commerce",
    label: "Privacy Haus",
    description: "ZK and privacy-focused builder space on R. dos Corais, 244. Hosts cryptography study groups, ZK proof workshops, and privacy tooling sprints.",
    location: PRIVACY_HAUS,
    status: "active",
    createdAt: "2026-02-01",
    kind: "co-working",
    provider: "person-julia",
    priceModel: "free",
    availability: "available",
  },
  {
    id: "com-tool-library",
    layer: "commerce",
    label: "Village Tool Library",
    description: "Shared tools, 3D printers, and electronics equipment available for residents.",
    location: { lat: -27.44132, lon: -48.49808 },
    status: "active",
    createdAt: "2026-01-15",
    kind: "shared-tool",
    provider: "person-pedro",
    priceModel: "free",
    availability: "available",
  },
  {
    id: "com-food-share",
    layer: "commerce",
    label: "Beach Market",
    description: "Weekly community market with local produce, baked goods, and handmade crafts.",
    location: { lat: -27.43653639702049, lon: -48.50490689277649 },
    status: "active",
    createdAt: "2026-02-01",
    kind: "food-share",
    provider: "person-camila",
    priceModel: "paid",
    availability: "available",
  },
  {
    id: "com-skill-exchange",
    layer: "commerce",
    label: "Skill Exchange Board",
    description: "Residents trade skills: Portuguese lessons for smart-contract audits, cooking for design.",
    location: { lat: -27.440649856882786, lon: -48.50502490997315 },
    status: "active",
    createdAt: "2026-02-15",
    kind: "skill-exchange",
    provider: "person-beatriz",
    priceModel: "barter",
    availability: "available",
  },
  {
    id: "com-marketplace",
    layer: "commerce",
    label: "Jurere Digital Market",
    description: "On-chain marketplace for local services, freelance work, and digital goods.",
    location: { lat: -27.442839830832497, lon: -48.50056171417237 },
    status: "active",
    createdAt: "2026-03-01",
    kind: "marketplace",
    provider: "person-marcelo",
    priceModel: "paid",
    availability: "available",
  },
];
