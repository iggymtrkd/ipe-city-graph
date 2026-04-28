import { useState } from "react";
import { latLonToSvg, getLayerMeta } from "@/data/city-graph";
import type { CityGraphEntity, CityEvent } from "@/types/city-graph";

interface MapPinProps {
  entity: CityGraphEntity;
  color: string;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  pulse?: boolean;
}

function formatShortDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(iso)
  );
}

const TOOLTIP_W = 200;
const TOOLTIP_H = 90;

export function MapPin({ entity, color, isSelected, onSelect, pulse }: MapPinProps) {
  const pos = latLonToSvg(entity.location);
  const [hovered, setHovered] = useState(false);
  const showTooltip = isSelected || hovered;

  const layerMeta = getLayerMeta(entity.layer);
  const isEvent = entity.layer === "events";
  const eventData = isEvent ? (entity as CityEvent) : null;

  // Clamp tooltip so it doesn't overflow SVG viewBox edges
  const tooltipX = Math.max(4, Math.min(pos.x - TOOLTIP_W / 2, 1000 - TOOLTIP_W - 4));
  const tooltipY = pos.y - TOOLTIP_H - 18;

  return (
    <g
      className="cursor-pointer"
      onClick={() => onSelect?.(entity.id)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Outer halo (hit target) */}
      <circle
        cx={pos.x}
        cy={pos.y}
        r={isSelected ? 18 : 12}
        fill={color}
        fillOpacity={0.09}
        stroke={isSelected ? color : "none"}
        strokeWidth={isSelected ? 1.5 : 0}
        className={pulse ? "city-graph-pin-pulse" : undefined}
        style={{ transition: "r 200ms ease, stroke-width 200ms ease" }}
      />
      {/* Inner dot */}
      <circle
        cx={pos.x}
        cy={pos.y}
        r={isSelected ? 7 : 5}
        fill={color}
        style={{ transition: "r 200ms ease" }}
      />

      {/* Rich HTML tooltip via foreignObject */}
      {showTooltip && (
        <foreignObject
          x={tooltipX}
          y={tooltipY}
          width={TOOLTIP_W}
          height={TOOLTIP_H}
          style={{ pointerEvents: "none", overflow: "visible" }}
        >
          <div
            style={{
              background: "rgba(4,25,43,0.94)",
              border: `1px solid ${color}40`,
              borderRadius: 10,
              padding: 8,
              backdropFilter: "blur(12px)",
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
            }}
          >
            {/* Icon / color swatch */}
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: `${color}22`,
                border: `1px solid ${color}30`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontSize: 14,
                fontWeight: 700,
                color,
              }}
            >
              {entity.label.charAt(0)}
            </div>

            <div style={{ minWidth: 0, flex: 1 }}>
              {/* Title */}
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "white",
                  lineHeight: 1.2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {entity.label}
              </div>

              {/* Category badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: color,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: 8,
                    color: `${color}cc`,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontWeight: 600,
                  }}
                >
                  {layerMeta.label}
                </span>
                {isEvent && eventData && (
                  <span style={{ fontSize: 8, color: "rgba(255,255,255,0.45)" }}>
                    · {formatShortDate(eventData.startAt)}
                    {eventData.attendeeCount ? ` · ${eventData.attendeeCount} ppl` : ""}
                  </span>
                )}
              </div>

              {/* Description */}
              <div
                style={{
                  fontSize: 8,
                  lineHeight: 1.4,
                  color: "rgba(255,255,255,0.5)",
                  marginTop: 3,
                  overflow: "hidden",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {entity.description}
              </div>
            </div>
          </div>
        </foreignObject>
      )}
    </g>
  );
}
