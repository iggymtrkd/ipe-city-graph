import {
  Eye,
  EyeOff,
  Users,
  Cpu,
  Vote,
  Store,
  ShieldAlert,
  Leaf,
  CalendarDays,
} from "lucide-react";
import { CITY_GRAPH_LAYERS } from "@/data/city-graph";
import type { CityGraphLayerId } from "@/types/city-graph";

const ICON_MAP: Record<string, React.ElementType> = {
  Users,
  Cpu,
  Vote,
  Store,
  ShieldAlert,
  Leaf,
  CalendarDays,
};

interface LayerToggleProps {
  activeLayers: Set<CityGraphLayerId>;
  onToggle: (layerId: CityGraphLayerId) => void;
  onToggleAll: () => void;
}

export function LayerToggle({ activeLayers, onToggle, onToggleAll }: LayerToggleProps) {
  const allActive = activeLayers.size === CITY_GRAPH_LAYERS.length;

  return (
    <div className="flex flex-wrap gap-2 pb-2">
      <button
        onClick={onToggleAll}
        className="flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200"
        style={{
          borderColor: allActive ? "rgba(122,231,255,0.45)" : "rgba(255,255,255,0.1)",
          background: allActive ? "rgba(122,231,255,0.14)" : "rgba(255,255,255,0.04)",
          color: allActive ? "#7AE7FF" : "rgba(255,255,255,0.55)",
        }}
      >
        {allActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        {allActive ? "Show None" : "Show All"}
      </button>
      {CITY_GRAPH_LAYERS.map((layer) => {
        const Icon = ICON_MAP[layer.icon];
        const isActive = activeLayers.has(layer.id);

        return (
          <button
            key={layer.id}
            onClick={() => onToggle(layer.id)}
            className="flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200"
            style={{
              borderColor: isActive ? `${layer.color}60` : "rgba(255,255,255,0.1)",
              background: isActive ? `${layer.color}18` : "rgba(255,255,255,0.04)",
              color: isActive ? layer.color : "rgba(255,255,255,0.55)",
            }}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {layer.label}
          </button>
        );
      })}
    </div>
  );
}
