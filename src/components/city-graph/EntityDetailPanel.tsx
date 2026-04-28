import { CalendarDays, X } from "lucide-react";
import {
  getEntityById,
  getEdgesForEntity,
  getLayerMeta,
} from "@/data/city-graph";
import type { CityGraphEntity, CityEvent } from "@/types/city-graph";

interface EntityDetailPanelProps {
  entityId: string;
  onClose: () => void;
  onSelectEntity: (id: string) => void;
}

function formatShortDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(iso)
  );
}

export function EntityDetailPanel({
  entityId,
  onClose,
  onSelectEntity,
}: EntityDetailPanelProps) {
  const entity = getEntityById(entityId);
  if (!entity) return null;

  const layerMeta = getLayerMeta(entity.layer);
  const edges = getEdgesForEntity(entityId);

  // Group connected entities — separate events from other connections
  const connections: { entity: CityGraphEntity; relationship: string }[] = [];
  const events: CityEvent[] = [];

  for (const edge of edges) {
    const otherId = edge.source === entityId ? edge.target : edge.source;
    const other = getEntityById(otherId);
    if (!other) continue;

    if (other.layer === "events") {
      events.push(other as CityEvent);
    } else {
      connections.push({
        entity: other,
        relationship: edge.label || edge.relationship,
      });
    }
  }

  return (
    <div className="future-panel-strong absolute bottom-4 right-4 z-[1100] w-72 max-h-[60%] overflow-y-auto city-graph-detail-scroll animate-in slide-in-from-right-4 duration-200">
      <div className="flex items-start justify-between">
        <div>
          <span
            className="inline-block rounded-full px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em]"
            style={{ background: `${layerMeta.color}20`, color: layerMeta.color }}
          >
            {layerMeta.label}
          </span>
          <h3 className="mt-2 text-sm font-semibold text-white">{entity.label}</h3>
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-5 text-white/60">{entity.description}</p>

      {entity.status && (
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background:
                entity.status === "active" ? "#A2D729"
                : entity.status === "warning" ? "#FFE66D"
                : entity.status === "critical" ? "#FF6B6B"
                : "rgba(255,255,255,0.3)",
            }}
          />
          <span className="text-[0.65rem] capitalize text-white/50">{entity.status}</span>
        </div>
      )}

      {/* Events at this location */}
      {events.length > 0 && (
        <div className="mt-4 border-t border-white/8 pt-3">
          <div className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.2em] text-[#FFE66D]/70">
            <CalendarDays className="h-3 w-3" />
            Events ({events.length})
          </div>
          <div className="mt-2 space-y-1.5">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl bg-[#FFE66D]/[0.04] border border-[#FFE66D]/10 px-2.5 py-2"
              >
                <p className="text-xs font-medium text-white/80">{evt.label}</p>
                <div className="mt-1 flex items-center gap-2 text-[0.6rem] text-white/40">
                  <span>{formatShortDate(evt.startAt)}</span>
                  {evt.attendeeCount && <span>· {evt.attendeeCount} attending</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other connections */}
      {connections.length > 0 && (
        <div className="mt-4 border-t border-white/8 pt-3">
          <p className="text-[0.6rem] uppercase tracking-[0.2em] text-white/40">
            Connections ({connections.length})
          </p>
          <div className="mt-2 space-y-1.5">
            {connections.map(({ entity: conn, relationship }) => {
              const connLayer = getLayerMeta(conn.layer);
              return (
                <button
                  key={conn.id}
                  onClick={() => onSelectEntity(conn.id)}
                  className="flex w-full items-center gap-2 rounded-xl bg-white/4 px-2.5 py-2 text-left transition-colors hover:bg-white/8"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: connLayer.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-white/80">
                      {conn.label}
                    </p>
                    <p className="text-[0.6rem] text-white/40">{relationship}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
