import type { CityGraphEdge } from "@/types/city-graph";

export const edges: CityGraphEdge[] = [
  // ═══ THREE HOUSES — hub connections ═══

  // Founder Haus ↔ AI Haus ↔ Privacy Haus (inter-venue)
  { id: "e-fhaus-aihaus", source: "com-founder-haus", target: "com-ai-haus", relationship: "provides", label: "sister venue" },
  { id: "e-fhaus-privhaus", source: "com-founder-haus", target: "com-privacy-haus", relationship: "provides", label: "sister venue" },
  { id: "e-aihaus-privhaus", source: "com-ai-haus", target: "com-privacy-haus", relationship: "provides", label: "sister venue" },

  // Founder Haus ↔ Everyone (main hub)
  { id: "e-lucas-fhaus", source: "person-lucas", target: "com-founder-haus", relationship: "provides" },
  { id: "e-marcelo-fhaus", source: "person-marcelo", target: "com-founder-haus", relationship: "uses" },
  { id: "e-ana-fhaus", source: "person-ana", target: "com-founder-haus", relationship: "uses" },
  { id: "e-camila-fhaus", source: "person-camila", target: "com-founder-haus", relationship: "uses" },
  { id: "e-pedro-fhaus", source: "person-pedro", target: "com-founder-haus", relationship: "uses" },
  { id: "e-beatriz-fhaus", source: "person-beatriz", target: "com-founder-haus", relationship: "uses" },
  { id: "e-rafael-fhaus", source: "person-rafael", target: "com-founder-haus", relationship: "uses" },
  { id: "e-julia-fhaus", source: "person-julia", target: "com-founder-haus", relationship: "uses" },
  { id: "e-fhaus-internet", source: "com-founder-haus", target: "infra-internet-hub", relationship: "depends-on" },
  { id: "e-fhaus-solar", source: "com-founder-haus", target: "infra-solar-north", relationship: "depends-on", label: "powered by" },
  { id: "e-fhaus-grid", source: "com-founder-haus", target: "infra-power-grid", relationship: "depends-on" },
  { id: "e-grants-fhaus", source: "event-grants-kickoff", target: "com-founder-haus", relationship: "located-at" },
  { id: "e-xmtp-fhaus", source: "event-xmtp-workshop", target: "com-founder-haus", relationship: "located-at" },
  { id: "e-fhaus-bike", source: "com-founder-haus", target: "gov-bike-lanes", relationship: "located-at", label: "nearby" },
  { id: "e-fhaus-garden", source: "com-founder-haus", target: "gov-community-garden", relationship: "funds", label: "sponsors" },
  { id: "e-fhaus-zone", source: "com-founder-haus", target: "safety-zone-village", relationship: "located-at" },

  // AI Haus ↔ connections
  { id: "e-ana-aihaus", source: "person-ana", target: "com-ai-haus", relationship: "provides" },
  { id: "e-marcelo-aihaus", source: "person-marcelo", target: "com-ai-haus", relationship: "uses" },
  { id: "e-pedro-aihaus", source: "person-pedro", target: "com-ai-haus", relationship: "uses" },
  { id: "e-lucas-aihaus", source: "person-lucas", target: "com-ai-haus", relationship: "uses" },
  { id: "e-aihaus-internet", source: "com-ai-haus", target: "infra-internet-hub", relationship: "depends-on" },
  { id: "e-aihaus-solar", source: "com-ai-haus", target: "infra-solar-north", relationship: "depends-on" },
  { id: "e-ai-gov-aihaus", source: "event-ai-governance", target: "com-ai-haus", relationship: "located-at" },
  { id: "e-aihaus-noise", source: "com-ai-haus", target: "gov-noise-policy", relationship: "votes-on" },

  // Privacy Haus ↔ connections
  { id: "e-julia-privhaus", source: "person-julia", target: "com-privacy-haus", relationship: "provides" },
  { id: "e-beatriz-privhaus", source: "person-beatriz", target: "com-privacy-haus", relationship: "uses" },
  { id: "e-rafael-privhaus", source: "person-rafael", target: "com-privacy-haus", relationship: "uses" },
  { id: "e-camila-privhaus", source: "person-camila", target: "com-privacy-haus", relationship: "uses" },
  { id: "e-privhaus-internet", source: "com-privacy-haus", target: "infra-internet-hub", relationship: "depends-on" },
  { id: "e-privhaus-ev", source: "com-privacy-haus", target: "infra-ev-charger", relationship: "located-at", label: "nearby" },

  // ═══ Identity ↔ Governance ═══
  { id: "e-marcelo-bike", source: "person-marcelo", target: "gov-bike-lanes", relationship: "created-by", label: "proposed" },
  { id: "e-camila-garden", source: "person-camila", target: "gov-community-garden", relationship: "created-by", label: "proposed" },
  { id: "e-ana-noise", source: "person-ana", target: "gov-noise-policy", relationship: "created-by", label: "drafted" },
  { id: "e-julia-bike-vote", source: "person-julia", target: "gov-bike-lanes", relationship: "votes-on" },
  { id: "e-rafael-garden-vote", source: "person-rafael", target: "gov-community-garden", relationship: "votes-on" },

  // ═══ Identity ↔ Events ═══
  { id: "e-ana-ai-gov", source: "person-ana", target: "event-ai-governance", relationship: "hosts" },
  { id: "e-marcelo-ai-gov", source: "person-marcelo", target: "event-ai-governance", relationship: "hosts" },
  { id: "e-julia-xmtp", source: "person-julia", target: "event-xmtp-workshop", relationship: "hosts" },
  { id: "e-lucas-grants", source: "person-lucas", target: "event-grants-kickoff", relationship: "participates" },
  { id: "e-beatriz-grants", source: "person-beatriz", target: "event-grants-kickoff", relationship: "participates" },

  // ═══ Identity ↔ Other Commerce ═══
  { id: "e-pedro-tools", source: "person-pedro", target: "com-tool-library", relationship: "provides" },
  { id: "e-camila-market", source: "person-camila", target: "com-food-share", relationship: "provides" },
  { id: "e-beatriz-skills", source: "person-beatriz", target: "com-skill-exchange", relationship: "provides" },
  { id: "e-marcelo-marketplace", source: "person-marcelo", target: "com-marketplace", relationship: "provides" },

  // ═══ Identity ↔ Infrastructure ═══
  { id: "e-pedro-internet", source: "person-pedro", target: "infra-internet-hub", relationship: "monitors" },
  { id: "e-marcelo-grid", source: "person-marcelo", target: "infra-power-grid", relationship: "monitors" },
  { id: "e-julia-solar-n", source: "person-julia", target: "infra-solar-north", relationship: "uses" },

  // ═══ Identity ↔ Safety ═══
  { id: "e-marcelo-flood", source: "person-marcelo", target: "safety-flood-warning", relationship: "responds-to" },
  { id: "e-lucas-flood", source: "person-lucas", target: "safety-flood-warning", relationship: "responds-to" },
  { id: "e-pedro-brownout", source: "person-pedro", target: "safety-power-dip", relationship: "responds-to" },

  // ═══ Infrastructure ↔ Infrastructure ═══
  { id: "e-solar-s-ev", source: "infra-solar-south", target: "infra-ev-charger", relationship: "provides", label: "powers" },
  { id: "e-grid-solar-n", source: "infra-power-grid", target: "infra-solar-north", relationship: "depends-on" },
  { id: "e-grid-solar-s", source: "infra-power-grid", target: "infra-solar-south", relationship: "depends-on" },
  { id: "e-internet-hub-beach", source: "infra-internet-hub", target: "infra-internet-beach", relationship: "provides", label: "relays" },

  // ═══ Governance ↔ other ═══
  { id: "e-bike-infra", source: "gov-bike-lanes", target: "infra-ev-charger", relationship: "located-at", label: "near" },
  { id: "e-noise-policy-sensor", source: "gov-noise-policy", target: "env-noise-beach", relationship: "depends-on", label: "uses data from" },
  { id: "e-noise-policy-village", source: "gov-noise-policy", target: "env-noise-village", relationship: "depends-on", label: "uses data from" },
  { id: "e-ai-gov-noise", source: "event-ai-governance", target: "gov-noise-policy", relationship: "funds", label: "informs" },

  // ═══ Safety ↔ other ═══
  { id: "e-flood-water", source: "safety-flood-warning", target: "env-water-lagoon", relationship: "monitors" },
  { id: "e-brownout-grid", source: "safety-power-dip", target: "infra-power-grid", relationship: "depends-on", label: "affected" },
];
