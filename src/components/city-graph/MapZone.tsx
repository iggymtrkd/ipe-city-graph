import { latLonToSvg } from "@/data/city-graph";
import type { SafetyZone } from "@/types/city-graph";

interface MapZoneProps {
  zone: SafetyZone;
  color: string;
}

export function MapZone({ zone, color }: MapZoneProps) {
  const pos = latLonToSvg(zone.location);

  return (
    <g>
      <circle
        cx={pos.x}
        cy={pos.y}
        r={zone.radius}
        fill={`${color}12`}
        stroke={`${color}40`}
        strokeWidth="1.5"
        strokeDasharray="6 4"
        className="city-graph-zone-pulse"
      />
    </g>
  );
}
