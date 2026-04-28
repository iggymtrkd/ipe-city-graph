// ---------------------------------------------------------------------------
// City Graph — Type Definitions
// ---------------------------------------------------------------------------

// Geo primitives
export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface SvgPoint {
  x: number;
  y: number;
}

// Layer identifiers
export type CityGraphLayerId =
  | "identity"
  | "infrastructure"
  | "governance"
  | "commerce"
  | "safety"
  | "environment"
  | "events";

// Base entity — every node in the graph extends this
export interface CityGraphEntity {
  id: string;
  layer: CityGraphLayerId;
  label: string;
  description: string;
  location: GeoPoint;
  status?: "active" | "inactive" | "warning" | "critical";
  createdAt: string;
}

// Graph edges
export type RelationshipType =
  | "created-by"
  | "participates"
  | "funds"
  | "monitors"
  | "located-at"
  | "responds-to"
  | "provides"
  | "votes-on"
  | "hosts"
  | "uses"
  | "depends-on";

export interface CityGraphEdge {
  id: string;
  source: string; // entity id
  target: string; // entity id
  relationship: RelationshipType;
  label?: string;
}

// ---------------------------------------------------------------------------
// Layer 1 — Identity & Skills
// ---------------------------------------------------------------------------
export interface CityPerson extends CityGraphEntity {
  layer: "identity";
  username: string;
  role: string;
  skills: string[];
  badges: string[];
}

// ---------------------------------------------------------------------------
// Layer 2 — Infrastructure
// ---------------------------------------------------------------------------
export type InfrastructureKind =
  | "solar-panel"
  | "internet-node"
  | "water-station"
  | "power-grid"
  | "ev-charger";

export interface InfrastructureNode extends CityGraphEntity {
  layer: "infrastructure";
  kind: InfrastructureKind;
  capacity: number;
  currentLoad: number;
  unit: string;
}

// ---------------------------------------------------------------------------
// Layer 3 — Governance
// ---------------------------------------------------------------------------
export type ProposalStatus = "draft" | "active" | "passed" | "rejected" | "implemented";

export interface GovernanceProposal extends CityGraphEntity {
  layer: "governance";
  title: string;
  proposer: string; // display name or RNS name
  /** Full wallet address (if available) for tooltip display */
  proposerAddress?: string;
  proposalStatus: ProposalStatus;
  votesFor: number;
  votesAgainst: number;
  budgetRequested?: number;
  category: string;
}

// ---------------------------------------------------------------------------
// Layer 4 — Commerce & Resources
// ---------------------------------------------------------------------------
export type ServiceKind =
  | "marketplace"
  | "shared-tool"
  | "skill-exchange"
  | "food-share"
  | "co-working";

export interface CommerceService extends CityGraphEntity {
  layer: "commerce";
  kind: ServiceKind;
  provider: string; // person id
  priceModel: "free" | "paid" | "barter";
  availability: "available" | "busy" | "offline";
}

// ---------------------------------------------------------------------------
// Layer 5 — Safety & Emergency
// ---------------------------------------------------------------------------
export type IncidentSeverity = "low" | "medium" | "high" | "critical";
export type IncidentKind =
  | "fire"
  | "flood"
  | "medical"
  | "security"
  | "infrastructure-failure";

export interface SafetyIncident extends CityGraphEntity {
  layer: "safety";
  incidentKind: IncidentKind;
  severity: IncidentSeverity;
  resolvedAt?: string;
  responders: string[]; // person ids
}

export interface SafetyZone extends CityGraphEntity {
  layer: "safety";
  radius: number; // in SVG units
  zoneType: "response" | "evacuation" | "monitoring";
}

// ---------------------------------------------------------------------------
// Layer 6 — Environment
// ---------------------------------------------------------------------------
export type EnvironmentMetric =
  | "air-quality"
  | "noise-level"
  | "tree-canopy"
  | "water-quality"
  | "temperature";

export interface EnvironmentSensor extends CityGraphEntity {
  layer: "environment";
  metric: EnvironmentMetric;
  value: number;
  unit: string;
  threshold: { warning: number; critical: number };
}

// ---------------------------------------------------------------------------
// Layer 7 — Events & Activity
// ---------------------------------------------------------------------------
export interface CityEvent extends CityGraphEntity {
  layer: "events";
  eventId?: string; // links to CommunityEvent.id
  startAt: string;
  endAt: string;
  attendeeCount?: number;
  tags: string[];
}

// ---------------------------------------------------------------------------
// Layer metadata for UI
// ---------------------------------------------------------------------------
export interface CityGraphLayerMeta {
  id: CityGraphLayerId;
  label: string;
  color: string;
  icon: string; // lucide icon name
  description: string;
}

// Top-level graph
export interface CityGraph {
  entities: CityGraphEntity[];
  edges: CityGraphEdge[];
  layers: CityGraphLayerMeta[];
}
