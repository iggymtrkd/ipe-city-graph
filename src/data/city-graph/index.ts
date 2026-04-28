import type {
  CityGraph,
  CityGraphEntity,
  CityGraphLayerId,
  CityGraphLayerMeta,
} from "@/types/city-graph";
import { identityEntities } from "./identity";
import { infrastructureEntities } from "./infrastructure";
import { governanceEntities } from "./governance";
import { commerceEntities } from "./commerce";
import { safetyEntities } from "./safety";
import { environmentEntities } from "./environment";
import { eventsEntities } from "./events-activity";
import { edges } from "./relationships";

export { latLonToSvg, svgToLatLon, MAP_WIDTH, MAP_HEIGHT } from "./geo";

export const CITY_GRAPH_LAYERS: CityGraphLayerMeta[] = [
  { id: "identity", label: "People", color: "#7AE7FF", icon: "Users", description: "Residents, builders, and their skills" },
  { id: "infrastructure", label: "Infrastructure", color: "#3AA5FF", icon: "Cpu", description: "Solar, internet, water, power, EV charging" },
  { id: "governance", label: "Governance", color: "#A2D729", icon: "Vote", description: "Proposals, votes, and budget allocation" },
  { id: "commerce", label: "Commerce", color: "#F2E7C9", icon: "Store", description: "Services, shared resources, and marketplaces" },
  { id: "safety", label: "Safety", color: "#FF6B6B", icon: "ShieldAlert", description: "Incidents, response zones, and alerts" },
  { id: "environment", label: "Environment", color: "#4ECDC4", icon: "Leaf", description: "Air quality, noise, water, and temperature" },
  { id: "events", label: "Events", color: "#FFE66D", icon: "CalendarDays", description: "Community events, workshops, and gatherings" },
];

const allEntities: CityGraphEntity[] = [
  ...identityEntities,
  ...infrastructureEntities,
  ...governanceEntities,
  ...commerceEntities,
  ...safetyEntities,
  ...environmentEntities,
  ...eventsEntities,
];

export const cityGraph: CityGraph = {
  entities: allEntities,
  edges,
  layers: CITY_GRAPH_LAYERS,
};

export function getEntitiesByLayer(layerId: CityGraphLayerId): CityGraphEntity[] {
  return allEntities.filter((e) => e.layer === layerId);
}

export function getEntityById(id: string): CityGraphEntity | undefined {
  return allEntities.find((e) => e.id === id);
}

export function getEdgesForEntity(entityId: string) {
  return edges.filter((e) => e.source === entityId || e.target === entityId);
}

export function getConnectedEntities(entityId: string): CityGraphEntity[] {
  const relatedEdges = getEdgesForEntity(entityId);
  const connectedIds = new Set<string>();
  for (const edge of relatedEdges) {
    if (edge.source === entityId) connectedIds.add(edge.target);
    else connectedIds.add(edge.source);
  }
  return allEntities.filter((e) => connectedIds.has(e.id));
}

export function getLayerMeta(layerId: CityGraphLayerId): CityGraphLayerMeta {
  return CITY_GRAPH_LAYERS.find((l) => l.id === layerId)!;
}
