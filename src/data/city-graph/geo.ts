import type { GeoPoint, SvgPoint } from "@/types/city-graph";

// Bounding box from jurere-map.json
const BBOX = {
  minLat: -27.4518,
  maxLat: -27.4334,
  minLon: -48.5135,
  maxLon: -48.4905,
} as const;

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 760;

export function latLonToSvg(point: GeoPoint): SvgPoint {
  const x = ((point.lon - BBOX.minLon) / (BBOX.maxLon - BBOX.minLon)) * MAP_WIDTH;
  const y = ((BBOX.maxLat - point.lat) / (BBOX.maxLat - BBOX.minLat)) * MAP_HEIGHT;
  return { x, y };
}

export function svgToLatLon(point: SvgPoint): GeoPoint {
  const lon = (point.x / MAP_WIDTH) * (BBOX.maxLon - BBOX.minLon) + BBOX.minLon;
  const lat = BBOX.maxLat - (point.y / MAP_HEIGHT) * (BBOX.maxLat - BBOX.minLat);
  return { lat, lon };
}
