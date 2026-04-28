import { useCallback, useMemo, useState } from "react";
import { Network, Sparkles } from "lucide-react";
import { cityGraph, CITY_GRAPH_LAYERS } from "@/data/city-graph";
import type { CityGraphLayerId, GeoPoint } from "@/types/city-graph";
import { LayerToggle } from "@/components/city-graph/LayerToggle";
import { CityGraphMap } from "@/components/city-graph/CityGraphMap";
import { EntityDetailPanel } from "@/components/city-graph/EntityDetailPanel";

const DEBUG_STORAGE_KEY = "city-graph-debug-positions-v1";

function buildDefaultPositions() {
  return Object.fromEntries(
    cityGraph.entities
      .filter((entity) => entity.layer !== "events")
      .map((entity) => [entity.id, entity.location]),
  ) as Record<string, GeoPoint>;
}

export default function CityGraphPage() {
  const [activeLayers, setActiveLayers] = useState<Set<CityGraphLayerId>>(
    () => new Set(CITY_GRAPH_LAYERS.map((layer) => layer.id)),
  );
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [savedPositions, setSavedPositions] = useState<Record<string, GeoPoint>>(() => {
    if (typeof window === "undefined") return buildDefaultPositions();
    try {
      const saved = window.localStorage.getItem(DEBUG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, GeoPoint>) : buildDefaultPositions();
    } catch {
      return buildDefaultPositions();
    }
  });

  const handleToggle = useCallback((layerId: CityGraphLayerId) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layerId)) next.delete(layerId);
      else next.add(layerId);
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    setActiveLayers((prev) => (
      prev.size === CITY_GRAPH_LAYERS.length
        ? new Set<CityGraphLayerId>()
        : new Set(CITY_GRAPH_LAYERS.map((layer) => layer.id))
    ));
  }, []);

  const handleSelectEntity = useCallback((id: string) => {
    setSelectedEntityId((prev) => (prev === id ? null : id));
  }, []);

  const handlePositionChange = useCallback((id: string, position: GeoPoint) => {
    setSavedPositions((prev) => {
      const next = { ...prev, [id]: position };
      window.localStorage.setItem(DEBUG_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const stats = useMemo(() => {
    return CITY_GRAPH_LAYERS.map((layer) => ({
      ...layer,
      count: cityGraph.entities.filter((entity) => entity.layer === layer.id).length,
    }));
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <section className="hub-spotlight hub-panel p-5 sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,26rem)] lg:items-stretch">
          <div className="flex flex-col justify-between gap-7">
            <div className="space-y-4">
              <span className="hub-kicker">
                <Sparkles className="h-3.5 w-3.5 text-ipe-aqua" />
                City Graph
              </span>
              <div className="max-w-3xl space-y-3">
                <h2 className="heading text-4xl leading-none text-white sm:text-5xl lg:text-[3.4rem]">
                  Enabling the next-gen agentic city.
                </h2>
                <p className="text-lg font-medium text-ipe-aqua/90">
                  A civic layer designed for agents as first-class entities.
                </p>
                <p className="max-w-2xl text-base leading-7 text-white/72">
                  Every object in the city references the others by default, creating
                  an activity graph where civic context can move across people,
                  venues, infrastructure, proposals, sensors, and events.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white/45">
                <Network className="h-3.5 w-3.5" />
                <span className="text-xs uppercase tracking-[0.2em]">
                  {cityGraph.entities.length} entities · {cityGraph.edges.length} connections
                </span>
              </div>
              <LayerToggle activeLayers={activeLayers} onToggle={handleToggle} onToggleAll={handleToggleAll} />
            </div>
          </div>

          <aside className="hub-panel-muted flex flex-col gap-4 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/48">
              <Network className="h-3.5 w-3.5 text-ipe-aqua" />
              Graph layers
            </div>

            <div className="flex flex-1 flex-col gap-2">
              {stats.map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => handleToggle(layer.id)}
                  className="flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-200"
                  style={{
                    borderColor: activeLayers.has(layer.id) ? `${layer.color}30` : "rgba(255,255,255,0.06)",
                    background: activeLayers.has(layer.id) ? `${layer.color}08` : "transparent",
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-opacity"
                    style={{
                      background: layer.color,
                      opacity: activeLayers.has(layer.id) ? 1 : 0.3,
                    }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white/80">{layer.label}</span>
                    <span className="block text-[0.65rem] leading-4 text-white/40">{layer.description}</span>
                  </span>
                  <span
                    className="text-lg font-semibold tabular-nums"
                    style={{ color: activeLayers.has(layer.id) ? layer.color : "rgba(255,255,255,0.3)" }}
                  >
                    {layer.count}
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <div className="relative mt-6">
        <CityGraphMap
          activeLayers={activeLayers}
          selectedEntityId={selectedEntityId}
          onSelectEntity={handleSelectEntity}
          entityPositions={savedPositions}
          onPositionChange={handlePositionChange}
        />

        {selectedEntityId && (
          <EntityDetailPanel
            entityId={selectedEntityId}
            onClose={() => setSelectedEntityId(null)}
            onSelectEntity={handleSelectEntity}
          />
        )}
      </div>
    </main>
  );
}
