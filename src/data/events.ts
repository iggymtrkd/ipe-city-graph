import type { CommunityEvent } from "@/types/event";
import { syncedLumaEvents } from "@/data/luma-events.generated";

const fallbackEvents: CommunityEvent[] = [
  {
    id: "evt-001",
    name: "Grants Kickoff: Build for Ipe City",
    description:
      "Opening ceremony for the Ipe Village 2026 grants program. Learn about both tracks, meet the judges, and start forming teams.",
    coverUrl: "",
    startAt: "2026-04-06T18:00:00-03:00",
    endAt: "2026-04-06T21:00:00-03:00",
    timezone: "America/Sao_Paulo",
    location: { name: "Founder Haus", address: "Jurere Internacional, Florianopolis, Brazil" },
    meetingUrl: null,
    externalUrl: "https://luma.com/ipe-grants-kickoff",
    slug: null,
    hosts: [
      { name: "Igor Noronha", avatarUrl: null },
      { name: "Ipe City Team", avatarUrl: null },
    ],
    tags: ["grants", "kickoff", "ipe-city"],
    guestCount: null,
    ticketInfo: null,
  },
  {
    id: "evt-002",
    name: "XMTP & Wallet Messaging Workshop",
    description: "Hands-on workshop building encrypted, wallet-native messaging with the XMTP protocol.",
    coverUrl: "",
    startAt: "2026-04-10T14:00:00-03:00",
    endAt: "2026-04-10T17:00:00-03:00",
    timezone: "America/Sao_Paulo",
    location: { name: "Founder Haus", address: "Jurere Internacional, Florianopolis, Brazil" },
    meetingUrl: null,
    externalUrl: "https://luma.com/ipe-xmtp-workshop",
    slug: null,
    hosts: [
      { name: "XMTP Labs", avatarUrl: null },
      { name: "Julia Santos", avatarUrl: null },
    ],
    tags: ["xmtp", "messaging", "workshop"],
    guestCount: null,
    ticketInfo: null,
  },
  {
    id: "evt-003",
    name: "AI Agents for City Governance",
    description: "Explore how AI agents can evaluate proposals, surface consensus, and automate city operations.",
    coverUrl: "",
    startAt: "2026-04-14T15:00:00-03:00",
    endAt: "2026-04-14T18:00:00-03:00",
    timezone: "America/Sao_Paulo",
    location: { name: "Founder Haus", address: "Jurere Internacional, Florianopolis, Brazil" },
    meetingUrl: null,
    externalUrl: "https://luma.com/ipe-ai-governance",
    slug: null,
    hosts: [
      { name: "Ana Costa", avatarUrl: null },
      { name: "Marcelo Silva", avatarUrl: null },
    ],
    tags: ["ai", "governance", "agents"],
    guestCount: null,
    ticketInfo: null,
  },
  {
    id: "evt-004",
    name: "Rootstock Builder Night",
    description: "An evening of demos, lightning talks, and networking for builders deploying on Rootstock. Bring your laptop and your latest smart contract.",
    coverUrl: "",
    startAt: "2026-04-17T19:00:00-03:00",
    endAt: "2026-04-17T22:00:00-03:00",
    timezone: "America/Sao_Paulo",
    location: { name: "Founder Haus", address: "Jurere Internacional, Florianopolis, Brazil" },
    meetingUrl: null,
    externalUrl: "https://luma.com/ipe-rootstock-builder-night",
    slug: null,
    hosts: [
      { name: "Igor Noronha", avatarUrl: null },
      { name: "Rootstock Collective", avatarUrl: null },
    ],
    tags: ["rootstock", "builders", "networking", "demos"],
    guestCount: null,
    ticketInfo: null,
  },
];

export const events: CommunityEvent[] =
  (syncedLumaEvents.length > 0 ? syncedLumaEvents : fallbackEvents).filter(
    (event) =>
      ![
        "evt-k27xQaKT0pUmXLu",
        "evt-ZbtoDM1BFuiGKgA",
      ].includes(event.id)
  );

function sortByStartAt(items: CommunityEvent[]) {
  return [...items].sort((left, right) => left.startAt.localeCompare(right.startAt));
}

export function getEvents() {
  return sortByStartAt(events);
}

export function getUpcomingEvents() {
  const now = new Date().toISOString();
  const upcoming = sortByStartAt(events).filter((event) => event.endAt > now);
  return upcoming.length > 0 ? upcoming : sortByStartAt(events);
}

export function getPastEvents() {
  const now = new Date().toISOString();
  return sortByStartAt(events)
    .filter((event) => event.endAt <= now)
    .reverse();
}

export function getEventById(id: string) {
  return events.find((event) => event.id === id) ?? null;
}
