import { latLonToSvg } from "@/data/city-graph";
import type { EnvironmentSensor } from "@/types/city-graph";

interface MapHeatAreaProps {
  sensor: EnvironmentSensor;
  color: string;
}

function getIntensity(sensor: EnvironmentSensor): number {
  // Normalize value relative to thresholds: 0 = good, 1 = critical
  const range = sensor.threshold.critical - 0;
  return Math.min(sensor.value / range, 1);
}

export function MapHeatArea({ sensor, color }: MapHeatAreaProps) {
  const pos = latLonToSvg(sensor.location);
  const intensity = getIntensity(sensor);
  // Larger radius for higher values (more visible concern)
  const radius = 25 + intensity * 30;

  return (
    <g>
      <defs>
        <radialGradient id={`heat-${sensor.id}`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.35 * (0.3 + intensity * 0.7)} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle
        cx={pos.x}
        cy={pos.y}
        r={radius}
        fill={`url(#heat-${sensor.id})`}
      />
      {/* Value label */}
      <text
        x={pos.x}
        y={pos.y + 3}
        textAnchor="middle"
        fill={color}
        fontSize="9"
        fontWeight="600"
        opacity={0.8}
        style={{ pointerEvents: "none" }}
      >
        {sensor.value}{sensor.unit}
      </text>
    </g>
  );
}
