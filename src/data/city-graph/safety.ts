import type { SafetyIncident, SafetyZone } from "@/types/city-graph";

export const safetyIncidents: SafetyIncident[] = [
  {
    id: "safety-flood-warning",
    layer: "safety",
    label: "Coastal Flood Warning",
    description: "High tide + storm surge advisory for beachfront properties. Sensors detected rising water levels.",
    location: { lat: -27.44079268259575, lon: -48.49535822868348 },
    status: "warning",
    createdAt: "2026-04-08",
    incidentKind: "flood",
    severity: "medium",
    responders: ["person-marcelo", "person-lucas"],
  },
  {
    id: "safety-power-dip",
    layer: "safety",
    label: "Microgrid Brownout",
    description: "Temporary power dip detected in south sector. Battery backup engaged.",
    location: { lat: -27.439907160195315, lon: -48.49931716918945 },
    status: "active",
    createdAt: "2026-04-09",
    incidentKind: "infrastructure-failure",
    severity: "low",
    resolvedAt: "2026-04-09",
    responders: ["person-pedro"],
  },
];

export const safetyZones: SafetyZone[] = [
  {
    id: "safety-zone-beach",
    layer: "safety",
    label: "Beachfront Monitoring Zone",
    description: "Continuous environmental monitoring for flood and storm surge conditions.",
    location: { lat: -27.43665, lon: -48.50497 },
    status: "active",
    createdAt: "2025-12-01",
    radius: 60,
    zoneType: "monitoring",
  },
  {
    id: "safety-zone-village",
    layer: "safety",
    label: "Village Core Response Zone",
    description: "Primary emergency response coverage area for the residential village grid.",
    location: { lat: -27.44042, lon: -48.49970 },
    status: "active",
    createdAt: "2025-12-01",
    radius: 80,
    zoneType: "response",
  },
];

export const safetyEntities = [...safetyIncidents, ...safetyZones];
