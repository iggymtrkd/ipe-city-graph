import type { CityEvent } from "@/types/city-graph";
import { events as lumaEvents } from "@/data/events";
import { FOUNDER_HAUS, AI_HAUS } from "./commerce";

// Placeholder events — locations match their venue exactly (no offset)
const placeholderEvents: CityEvent[] = [
  {
    id: "event-grants-kickoff",
    layer: "events",
    label: "Grants Kickoff: Build for Ipe City",
    description: "Opening ceremony for the Ipe Village 2026 grants program.",
    location: FOUNDER_HAUS,
    status: "active",
    createdAt: "2026-03-01",
    eventId: "evt-001",
    startAt: "2026-04-06T18:00:00-03:00",
    endAt: "2026-04-06T21:00:00-03:00",
    attendeeCount: 35,
    tags: ["grants", "kickoff", "ipe-city"],
  },
  {
    id: "event-xmtp-workshop",
    layer: "events",
    label: "XMTP & Wallet Messaging Workshop",
    description: "Hands-on workshop building encrypted, wallet-native messaging.",
    location: FOUNDER_HAUS,
    status: "active",
    createdAt: "2026-03-15",
    eventId: "evt-002",
    startAt: "2026-04-10T14:00:00-03:00",
    endAt: "2026-04-10T17:00:00-03:00",
    attendeeCount: 20,
    tags: ["xmtp", "messaging", "workshop"],
  },
  {
    id: "event-ai-governance",
    layer: "events",
    label: "AI Agents for City Governance",
    description: "Explore how AI agents can evaluate proposals and automate city operations.",
    location: AI_HAUS,
    status: "active",
    createdAt: "2026-03-20",
    eventId: "evt-003",
    startAt: "2026-04-14T15:00:00-03:00",
    endAt: "2026-04-14T18:00:00-03:00",
    attendeeCount: 28,
    tags: ["ai", "governance", "agents"],
  },
];

// Luma events excluded from map markers
const EXCLUDED_LUMA_SLUGS = new Set(["cognition-floripa"]);

function buildLumaOverlay(): CityEvent[] {
  const placeholderEventIds = new Set(placeholderEvents.map((e) => e.eventId));

  return lumaEvents
    .filter((e) => !placeholderEventIds.has(e.id))
    .filter((e) => !e.slug || !EXCLUDED_LUMA_SLUGS.has(e.slug))
    .map((e) => ({
      id: `luma-${e.id}`,
      layer: "events" as const,
      label: e.name,
      description: e.description,
      // All events sit exactly at Founder Haus — they won't render as map markers
      location: e.location?.geo ?? FOUNDER_HAUS,
      status: "active" as const,
      createdAt: e.startAt.slice(0, 10),
      eventId: e.id,
      startAt: e.startAt,
      endAt: e.endAt,
      attendeeCount: e.guestCount ?? undefined,
      tags: e.tags,
    }));
}

export const eventsEntities: CityEvent[] = [
  ...placeholderEvents,
  ...buildLumaOverlay(),
];
