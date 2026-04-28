import { useEffect, useRef, useCallback, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import jurereMap from "@/data/jurere-map.json";
import {
  cityGraph,
  CITY_GRAPH_LAYERS,
  getEntitiesByLayer,
  getEntityById,
  getEdgesForEntity,
  getLayerMeta,
} from "@/data/city-graph";
import { edges } from "@/data/city-graph/relationships";
import type { CityGraphLayerId, GeoPoint, SafetyZone } from "@/types/city-graph";

// ── Map bounds matching jurere-map.json bbox ──
const SW: L.LatLngTuple = [-27.4518, -48.5135];
const NE: L.LatLngTuple = [-27.4334, -48.4905];
// Center = centroid of the three houses (Founder Haus, AI Haus, Privacy Haus)
const MAP_CENTER: L.LatLngTuple = [-27.43934, -48.50254];
const SVG_BOUNDS = L.latLngBounds(SW, NE);

// Prominent venue IDs
const VENUE_IDS = new Set(["com-founder-haus", "com-ai-haus", "com-privacy-haus"]);
const MAIN_VENUE = "com-founder-haus";

interface CityGraphMapProps {
  activeLayers: Set<CityGraphLayerId>;
  selectedEntityId: string | null;
  onSelectEntity: (id: string) => void;
  debugMode?: boolean;
  entityPositions?: Record<string, GeoPoint>;
  onPositionChange?: (id: string, position: GeoPoint) => void;
}

interface LatLngPoint {
  lat: number;
  lng: number;
}

// ── Marker HTML ──
function markerHtml(color: string, isSelected: boolean, isVenue: boolean, isMainVenue: boolean, label?: string): string {
  // Warm golden glow color for venues
  const venueGlow = "#FFC857";

  if (isMainVenue) {
    // Founder Haus — biggest, golden glow, always labeled
    const size = isSelected ? 44 : 36;
    return `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">
      <div style="position:absolute;inset:0;border-radius:50%;background:${venueGlow};opacity:0.15;box-shadow:0 0 30px ${venueGlow}80,0 0 60px ${venueGlow}30"></div>
      <div style="width:14px;height:14px;border-radius:50%;background:${venueGlow};box-shadow:0 0 14px ${venueGlow}"></div>
      ${label ? `<div style="position:absolute;bottom:${size + 6}px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:12px;font-weight:700;color:white;background:rgba(4,25,43,0.92);padding:3px 10px;border-radius:8px;border:1px solid ${venueGlow}60;pointer-events:none">${label}</div>` : ""}
    </div>`;
  }

  if (isVenue) {
    // AI Haus, Privacy Haus — medium, golden glow, always labeled
    const size = isSelected ? 32 : 28;
    return `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">
      <div style="position:absolute;inset:0;border-radius:50%;background:${venueGlow};opacity:0.12;box-shadow:0 0 20px ${venueGlow}60"></div>
      <div style="width:10px;height:10px;border-radius:50%;background:${venueGlow};box-shadow:0 0 10px ${venueGlow}"></div>
      ${label ? `<div style="position:absolute;bottom:${size + 5}px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;font-weight:600;color:white;background:rgba(4,25,43,0.90);padding:2px 7px;border-radius:7px;border:1px solid ${venueGlow}40;pointer-events:none">${label}</div>` : ""}
    </div>`;
  }

  // Regular nodes
  const size = isSelected ? 22 : 16;
  const dot = isSelected ? 8 : 5;
  return `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">
    <div style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:0.12;box-shadow:0 0 ${isSelected ? 14 : 6}px ${color}"></div>
    <div style="width:${dot}px;height:${dot}px;border-radius:50%;background:${color};box-shadow:0 0 5px ${color}80"></div>
    ${(isSelected && label) ? `<div style="position:absolute;bottom:${size + 4}px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;font-weight:600;color:white;background:rgba(4,25,43,0.9);padding:2px 6px;border-radius:6px;border:1px solid ${color}40;pointer-events:none">${label}</div>` : ""}
  </div>`;
}

// ── Rich tooltip HTML (matching old foreignObject style) ──
function tooltipHtml(entity: { label: string; description: string; layer: string; id: string }, color: string, layerLabel: string): string {
  return `<div style="display:flex;gap:10px;align-items:flex-start;min-width:200px;max-width:260px">
    <div style="width:36px;height:36px;border-radius:8px;background:${color}22;border:1px solid ${color}30;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:16px;font-weight:700;color:${color}">${entity.label.charAt(0)}</div>
    <div style="min-width:0;flex:1">
      <div style="font-size:13px;font-weight:600;color:white;line-height:1.3">${entity.label}</div>
      <div style="display:flex;align-items:center;gap:4px;margin-top:4px">
        <span style="width:7px;height:7px;border-radius:50%;background:${color};flex-shrink:0"></span>
        <span style="font-size:10px;color:${color};text-transform:uppercase;letter-spacing:0.08em;font-weight:600">${layerLabel}</span>
      </div>
      <div style="font-size:11px;line-height:1.5;color:rgba(255,255,255,0.55);margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${entity.description}</div>
    </div>
  </div>`;
}

// ── Bezier path in SVG coordinates ──
function bezierPath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const offset = Math.min(20, len * 0.15);
  const cx = mx + (-dy / len) * offset;
  const cy = my + (dx / len) * offset;
  return `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
}

function getMarkerRadius(entityId: string, isSelected: boolean) {
  if (entityId === MAIN_VENUE) return isSelected ? 22 : 18;
  if (VENUE_IDS.has(entityId)) return isSelected ? 16 : 14;
  return isSelected ? 11 : 8;
}

function trimEdgeEndpoints(
  from: { x: number; y: number },
  to: { x: number; y: number },
  fromPadding: number,
  toPadding: number,
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const safeFromPadding = Math.min(fromPadding, Math.max(0, len / 2 - 1));
  const safeToPadding = Math.min(toPadding, Math.max(0, len / 2 - 1));

  return {
    from: {
      x: from.x + ux * safeFromPadding,
      y: from.y + uy * safeFromPadding,
    },
    to: {
      x: to.x - ux * safeToPadding,
      y: to.y - uy * safeToPadding,
    },
  };
}

function bezierControlPoint(from: LatLngPoint, to: LatLngPoint): LatLngPoint {
  const mx = (from.lng + to.lng) / 2;
  const my = (from.lat + to.lat) / 2;
  const dx = to.lng - from.lng;
  const dy = to.lat - from.lat;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const offset = Math.min(0.0012, len * 0.18);
  return {
    lng: mx + (-dy / len) * offset,
    lat: my + (dx / len) * offset,
  };
}

function sampleBezierLatLng(from: LatLngPoint, to: LatLngPoint, steps = 24): L.LatLngExpression[] {
  const control = bezierControlPoint(from, to);
  const points: L.LatLngExpression[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const omt = 1 - t;
    const lat = omt * omt * from.lat + 2 * omt * t * control.lat + t * t * to.lat;
    const lng = omt * omt * from.lng + 2 * omt * t * control.lng + t * t * to.lng;
    points.push([lat, lng]);
  }
  return points;
}

function interpolatePath(path: L.LatLngExpression[], progress: number): L.LatLngExpression {
  const clamped = Math.max(0, Math.min(0.999999, progress));
  const scaled = clamped * (path.length - 1);
  const index = Math.floor(scaled);
  const nextIndex = Math.min(index + 1, path.length - 1);
  const frac = scaled - index;
  const [lat1, lng1] = path[index] as [number, number];
  const [lat2, lng2] = path[nextIndex] as [number, number];
  return [lat1 + (lat2 - lat1) * frac, lng1 + (lng2 - lng1) * frac];
}

function pixelRadiusToMeters(map: L.Map, lat: number, lon: number, pixelRadius: number) {
  const centerPoint = map.latLngToContainerPoint([lat, lon]);
  const edgePoint = L.point(centerPoint.x + pixelRadius, centerPoint.y);
  const edgeLatLng = map.containerPointToLatLng(edgePoint);
  return map.distance([lat, lon], edgeLatLng);
}

export function CityGraphMap({
  activeLayers,
  selectedEntityId,
  onSelectEntity,
  debugMode = false,
  entityPositions = {},
  onPositionChange,
}: CityGraphMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const layerGroupsRef = useRef<Map<CityGraphLayerId, L.LayerGroup>>(new Map());
  const edgeLayerRef = useRef<L.LayerGroup | null>(null);
  const edgeHighlightLayerRef = useRef<L.LayerGroup | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const animatedDotsRef = useRef<
    { marker: L.CircleMarker; path: L.LatLngExpression[]; durationMs: number; offsetMs: number }[]
  >([]);
  const animationFrameRef = useRef<number | null>(null);
  const animationBaseTimeRef = useRef<number>(0);
  const animationPausedAtRef = useRef<number | null>(null);
  const animationPausedTotalRef = useRef<number>(0);
  const activeLayersRef = useRef(activeLayers);
  const selectedEntityIdRef = useRef(selectedEntityId);
  const debugModeRef = useRef(debugMode);
  const entityPositionsRef = useRef(entityPositions);
  const refreshGraphRef = useRef<() => void>(() => {});
  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);
  const hoveredEntityIdRef = useRef<string | null>(null);
  const onSelectRef = useRef(onSelectEntity);
  onSelectRef.current = onSelectEntity;
  activeLayersRef.current = activeLayers;
  selectedEntityIdRef.current = selectedEntityId;
  hoveredEntityIdRef.current = hoveredEntityId;
  debugModeRef.current = debugMode;
  entityPositionsRef.current = entityPositions;

  const getEntityPosition = useCallback((entityId: string, fallback: GeoPoint) => {
    return entityPositionsRef.current[entityId] ?? fallback;
  }, []);

  const stopDotAnimation = useCallback(() => {
    if (animationFrameRef.current != null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const pauseDotAnimation = useCallback(() => {
    if (animationPausedAtRef.current != null) return;
    animationPausedAtRef.current = performance.now();
    stopDotAnimation();
  }, [stopDotAnimation]);

  const startDotAnimation = useCallback(() => {
    if (!animatedDotsRef.current.length) return;
    const now = performance.now();
    if (animationBaseTimeRef.current === 0) {
      animationBaseTimeRef.current = now;
    }
    if (animationPausedAtRef.current != null) {
      animationPausedTotalRef.current += now - animationPausedAtRef.current;
      animationPausedAtRef.current = null;
    }

    stopDotAnimation();
    const tick = () => {
      const frameNow = performance.now();
      const elapsed = frameNow - animationBaseTimeRef.current - animationPausedTotalRef.current;
      for (const dot of animatedDotsRef.current) {
        const progress = ((elapsed + dot.offsetMs) % dot.durationMs) / dot.durationMs;
        dot.marker.setLatLng(interpolatePath(dot.path, progress) as L.LatLngExpression);
      }
      animationFrameRef.current = requestAnimationFrame(tick);
    };
    animationFrameRef.current = requestAnimationFrame(tick);
  }, [stopDotAnimation]);

  // ── Init map ──
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: MAP_CENTER,
      zoom: 15,
      minZoom: 13,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: false,
      maxBounds: SVG_BOUNDS.pad(0.5),
    });

    // Dark tiles with navy tint
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    ).addTo(map);

    const tilePane = map.getPane("tilePane");
    if (tilePane) {
      tilePane.style.filter = "brightness(0.45) hue-rotate(-10deg) saturate(1.4)";
    }

    // ── Road overlay (SVG paths from jurere-map.json) ──
    const roadSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    roadSvg.setAttribute("viewBox", `0 0 ${jurereMap.width} ${jurereMap.height}`);
    roadSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    const svgLayers = [
      { paths: jurereMap.green, stroke: "rgba(162,215,41,0.28)", width: "10" },
      { paths: jurereMap.water, stroke: "rgba(122,231,255,0.42)", width: "8" },
      { paths: jurereMap.roadsMinor, stroke: "rgba(58,165,255,0.20)", width: "2.1" },
      { paths: jurereMap.roadsMajor, stroke: "rgba(122,231,255,0.50)", width: "3.3" },
      { paths: jurereMap.coastline, stroke: "rgba(162,215,41,0.88)", width: "5" },
    ];

    for (const layer of svgLayers) {
      for (const d of layer.paths) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", layer.stroke);
        path.setAttribute("stroke-width", layer.width);
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("stroke-linejoin", "round");
        roadSvg.appendChild(path);
      }
    }

    L.svgOverlay(roadSvg, SVG_BOUNDS, { interactive: false, pane: "overlayPane" }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    edgeLayerRef.current = L.layerGroup().addTo(map);
    edgeHighlightLayerRef.current = L.layerGroup().addTo(map);
    overlayLayerRef.current = L.layerGroup().addTo(map);

    map.on("zoomstart", pauseDotAnimation);
    map.on("zoomend", startDotAnimation);

    mapRef.current = map;
    return () => {
      stopDotAnimation();
      map.off("zoomstart", pauseDotAnimation);
      map.off("zoomend", startDotAnimation);
      map.remove();
      mapRef.current = null;
    };
  }, [pauseDotAnimation, startDotAnimation, stopDotAnimation]);

  // ── Build / update entity markers ──
  const rebuildMarkers = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const [, group] of layerGroupsRef.current) {
      group.clearLayers();
      map.removeLayer(group);
    }
    layerGroupsRef.current.clear();
    markersRef.current.clear();

    for (const layerMeta of CITY_GRAPH_LAYERS) {
      const group = L.layerGroup();
      layerGroupsRef.current.set(layerMeta.id, group);

      if (!activeLayers.has(layerMeta.id)) continue;

      const entities = getEntitiesByLayer(layerMeta.id);
      for (const entity of entities) {
        if ("radius" in entity && entity.layer === "safety") continue;
        if (entity.layer === "environment") continue;
        // Events don't get their own markers — they're shown via venue detail panels
        if (entity.layer === "events") continue;

        const isSelected = selectedEntityId === entity.id;
        const isVenue = VENUE_IDS.has(entity.id);
        const isMain = entity.id === MAIN_VENUE;
        const showLabel = isSelected || isVenue;
        const size = isMain ? (isSelected ? 44 : 36) : isVenue ? (isSelected ? 32 : 28) : (isSelected ? 22 : 16);

        const icon = L.divIcon({
          html: markerHtml(layerMeta.color, isSelected, isVenue, isMain, showLabel ? entity.label : undefined),
          className: "city-graph-marker-wrapper",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        const position = getEntityPosition(entity.id, entity.location);
        const marker = L.marker([position.lat, position.lon], {
          icon,
          zIndexOffset: isVenue ? 1000 : 0,
          draggable: debugMode,
        });
        marker.on("click", () => onSelectRef.current(entity.id));
        marker.on("mouseover", () => setHoveredEntityId(entity.id));
        marker.on("mouseout", () => setHoveredEntityId(null));
        if (debugMode) {
          marker.on("drag", (event: L.LeafletEvent) => {
            const dragMarker = event.target as L.Marker;
            const latLng = dragMarker.getLatLng();
            entityPositionsRef.current = {
              ...entityPositionsRef.current,
              [entity.id]: { lat: latLng.lat, lon: latLng.lng },
            };
            refreshGraphRef.current();
          });
          marker.on("dragend", (event: L.LeafletEvent) => {
            const dragMarker = event.target as L.Marker;
            const latLng = dragMarker.getLatLng();
            onPositionChange?.(entity.id, { lat: latLng.lat, lon: latLng.lng });
          });
        }

        marker.bindTooltip(
          tooltipHtml(entity, layerMeta.color, layerMeta.label),
          {
            className: "city-graph-tooltip",
            direction: "top",
            offset: [0, -(size / 2 + 4)],
          }
        );

        marker.addTo(group);
        markersRef.current.set(entity.id, marker);
      }

      group.addTo(map);
    }
  }, [activeLayers, debugMode, getEntityPosition, onPositionChange, selectedEntityId]);

  useEffect(() => { rebuildMarkers(); }, [rebuildMarkers]);

  const redrawBaseOverlays = useCallback(() => {
    const overlayLayer = overlayLayerRef.current;
    const map = mapRef.current;
    if (!overlayLayer || !map) return;

    overlayLayer.clearLayers();

    if (activeLayersRef.current.has("safety")) {
      for (const entity of getEntitiesByLayer("safety")) {
        if (!("radius" in entity)) continue;
        const zone = entity as SafetyZone;
        const position = getEntityPosition(zone.id, zone.location);
        L.circle([position.lat, position.lon], {
          radius: pixelRadiusToMeters(map, position.lat, position.lon, zone.radius),
          color: "rgba(255,107,107,0.25)",
          weight: 1.5,
          dashArray: "6 4",
          fillColor: "rgba(255,107,107,0.07)",
          fillOpacity: 0.07,
          interactive: false,
          bubblingMouseEvents: false,
        }).addTo(overlayLayer);
      }
    }

    if (activeLayersRef.current.has("environment")) {
      for (const entity of getEntitiesByLayer("environment")) {
        const position = getEntityPosition(entity.id, entity.location);
        L.circle([position.lat, position.lon], {
          radius: pixelRadiusToMeters(map, position.lat, position.lon, 35),
          stroke: false,
          fillColor: "#4ECDC4",
          fillOpacity: 0.1,
          interactive: false,
          bubblingMouseEvents: false,
        }).addTo(overlayLayer);

        const val = (entity as any).value;
        const unit = (entity as any).unit;
        if (val != null) {
          L.marker([position.lat, position.lon], {
            interactive: false,
            keyboard: false,
            zIndexOffset: 50,
            icon: L.divIcon({
              className: "city-graph-marker-wrapper",
              html: `<div style="transform:translateY(3px);text-align:center;color:#4ECDC4;font-size:9px;font-weight:600;opacity:0.8;white-space:nowrap">${val}${unit || ""}</div>`,
              iconSize: [42, 16],
              iconAnchor: [21, 8],
            }),
          }).addTo(overlayLayer);
        }
      }
    }
  }, [getEntityPosition]);

  // ── Update graph layers (edges, transaction dots, zones) ──
  const redrawGraph = useCallback(() => {
    const edgeLayer = edgeLayerRef.current;
    if (!edgeLayer) return;

    edgeLayer.clearLayers();
    animatedDotsRef.current = [];
    animationBaseTimeRef.current = 0;
    animationPausedAtRef.current = null;
    animationPausedTotalRef.current = 0;
    redrawBaseOverlays();

    // Edge lines — skip edges involving event entities (events don't render on map)
    const visibleEdges: { latLngs: L.LatLngExpression[]; hash: number; isAqua: boolean }[] = [];
    for (const edge of edges) {
      const src = getEntityById(edge.source);
      const tgt = getEntityById(edge.target);
      if (!src || !tgt) continue;
      if (src.layer === "events" || tgt.layer === "events") continue;
      if (!activeLayersRef.current.has(src.layer) || !activeLayersRef.current.has(tgt.layer)) continue;

      const srcPosition = getEntityPosition(src.id, src.location);
      const tgtPosition = getEntityPosition(tgt.id, tgt.location);
      const latLngs = sampleBezierLatLng(
        { lat: srcPosition.lat, lng: srcPosition.lon },
        { lat: tgtPosition.lat, lng: tgtPosition.lon },
      );
      const hash = edge.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const isAqua = hash % 2 === 0;

      L.polyline(latLngs, {
        color: "rgba(255,255,255,0.10)",
        weight: 0.8,
        interactive: false,
        smoothFactor: 1,
        bubblingMouseEvents: false,
      }).addTo(edgeLayer);

      visibleEdges.push({ latLngs, hash, isAqua });
    }

    // Transaction dots
    for (const { latLngs, hash, isAqua } of visibleEdges) {
      if (hash % 3 === 0) continue;
      const durationMs = (4.5 + (hash % 11) * 0.5) * 1000;
      const offsetMs = (hash % 16) * 500;
      const haloMarker = L.circleMarker(latLngs[0] as L.LatLngExpression, {
        radius: 5,
        stroke: false,
        fillOpacity: 1,
        fillColor: isAqua ? "rgba(122,231,255,0.12)" : "rgba(162,215,41,0.10)",
        interactive: false,
        bubblingMouseEvents: false,
      }).addTo(edgeLayer);
      const coreMarker = L.circleMarker(latLngs[0] as L.LatLngExpression, {
        radius: 2,
        stroke: false,
        fillOpacity: 1,
        fillColor: isAqua ? "rgba(122,231,255,0.50)" : "rgba(162,215,41,0.40)",
        interactive: false,
        bubblingMouseEvents: false,
      }).addTo(edgeLayer);
      animatedDotsRef.current.push(
        { marker: haloMarker, path: latLngs, durationMs, offsetMs },
        { marker: coreMarker, path: latLngs, durationMs, offsetMs },
      );
    }

    startDotAnimation();
  }, [getEntityPosition, redrawBaseOverlays, startDotAnimation]);

  useEffect(() => {
    redrawGraph();
  }, [redrawGraph]);

  // ── Highlight connections (hover = fade in/out, click = stick) ──
  // Hover takes priority for display — if hovering, show that entity's connections.
  // Selected connections are always visible underneath.
  const redrawHighlights = useCallback(() => {
    const highlightLayer = edgeHighlightLayerRef.current;
    if (!highlightLayer) return;

    highlightLayer.clearLayers();

    // Draw connections for both selected (sticky) and hovered (transient)
    const toDraw: { id: string; isSticky: boolean }[] = [];
    if (selectedEntityIdRef.current) toDraw.push({ id: selectedEntityIdRef.current, isSticky: true });
    if (hoveredEntityIdRef.current && hoveredEntityIdRef.current !== selectedEntityIdRef.current) {
      toDraw.push({ id: hoveredEntityIdRef.current, isSticky: false });
    }

    for (const { id, isSticky } of toDraw) {
      const entity = getEntityById(id);
      if (!entity) continue;
      if (!activeLayersRef.current.has(entity.layer)) continue;

      for (const edge of getEdgesForEntity(id)) {
        const otherId = edge.source === id ? edge.target : edge.source;
        const other = getEntityById(otherId);
        if (!other) continue;
        if (other.layer === "events") continue;
        if (!activeLayersRef.current.has(other.layer)) continue;
        const entityPosition = getEntityPosition(entity.id, entity.location);
        const otherPosition = getEntityPosition(other.id, other.location);
        const latLngs = sampleBezierLatLng(
          { lat: entityPosition.lat, lng: entityPosition.lon },
          { lat: otherPosition.lat, lng: otherPosition.lon },
        );

        L.polyline(latLngs, {
          color: isSticky ? "rgba(255,255,255,0.38)" : "rgba(122,231,255,0.30)",
          weight: isSticky ? 1.3 : 1,
          dashArray: "6 4",
          interactive: false,
          smoothFactor: 1,
          bubblingMouseEvents: false,
        }).addTo(highlightLayer);
      }
    }
  }, [getEntityPosition]);

  useEffect(() => {
    refreshGraphRef.current = () => {
      redrawGraph();
      redrawHighlights();
    };
  }, [redrawGraph, redrawHighlights]);

  useEffect(() => {
    entityPositionsRef.current = entityPositions;
    for (const [entityId, marker] of markersRef.current) {
      const entity = getEntityById(entityId);
      if (!entity) continue;
      const position = entityPositions[entityId] ?? entity.location;
      marker.setLatLng([position.lat, position.lon]);
    }
    refreshGraphRef.current();
  }, [entityPositions]);

  useEffect(() => {
    redrawHighlights();
  }, [redrawHighlights, selectedEntityId, hoveredEntityId]);

  useEffect(() => {
    redrawGraph();
    redrawHighlights();
  }, [activeLayers, redrawGraph, redrawHighlights]);

  return (
    <div className="city-graph-map-wrapper">
      {/* Overlay effects matching old dashboard-map-shell */}
      <div className="city-graph-map-grid" />
      <div className="city-graph-map-scanline" />
      <div className="city-graph-map-tint" />
      {/* Leaflet container */}
      <div
        ref={containerRef}
        className="city-graph-leaflet-map"
        style={{ width: "100%", height: "100%" }}
      />
      {/* Corner labels */}
      <div className="pointer-events-none absolute left-4 top-4 z-[1000] rounded-full border border-white/12 bg-[#021423]/78 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-white/68 backdrop-blur-md">
        City graph · Live
      </div>
    </div>
  );
}
