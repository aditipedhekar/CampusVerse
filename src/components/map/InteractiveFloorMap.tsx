import React, { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { CalculatedRoute, CampusLocation } from '../../types/campus';
import { CAMPUS_LOCATIONS, FLOOR_DIRECTORY } from '../../data/campusLocations';
import { FLOOR_SPINE_COORDS, getNodeById } from '../../data/campusGraph';

interface InteractiveFloorMapProps {
  floor: number;
  selectedLocationId?: string;
  activeRoute: CalculatedRoute | null;
  onSelectLocation: (loc: CampusLocation) => void;
  onChangeFloor: (floor: number) => void;
}

function getRoomFill(category: CampusLocation['category'], isSelected: boolean): string {
  if (isSelected) return '#183A6D';
  switch (category) {
    case 'academic':
      return '#EBF1FA';
    case 'facility':
      return '#E6F2EE';
    case 'administrative':
      return '#F2ECE1';
    case 'technology':
      return '#ECEAF7';
    case 'safety':
      return '#F9E8EA';
    default:
      return '#F5EFE4';
  }
}

function getRoomStroke(category: CampusLocation['category'], isSelected: boolean): string {
  if (isSelected) return '#C5A059';
  switch (category) {
    case 'academic':
      return '#183A6D';
    case 'facility':
      return '#164A41';
    case 'administrative':
      return '#9A6B32';
    case 'technology':
      return '#262254';
    case 'safety':
      return '#7A1C24';
    default:
      return '#0B192C';
  }
}

export const InteractiveFloorMap: React.FC<InteractiveFloorMapProps> = ({
  floor,
  selectedLocationId,
  activeRoute,
  onSelectLocation,
  onChangeFloor,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  const floorMeta = FLOOR_DIRECTORY.find((f) => f.floor === floor) ?? FLOOR_DIRECTORY[0];

  const floorLocations = useMemo(
    () => CAMPUS_LOCATIONS.filter((l) => l.floor === floor && l.mapRect),
    [floor]
  );

  // Compute polyline segments of active route that lie on the current floor
  const floorRouteSegments = useMemo(() => {
    if (!activeRoute || activeRoute.nodeIds.length < 2) return [];
    const segments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = 0; i < activeRoute.nodeIds.length - 1; i++) {
      const a = getNodeById(activeRoute.nodeIds[i]);
      const b = getNodeById(activeRoute.nodeIds[i + 1]);
      if (a && b && a.floor === floor && b.floor === floor) {
        segments.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      }
    }
    return segments;
  }, [activeRoute, floor]);

  // Identify floor transition prompt (if route changes floors from here)
  const floorTransitionStep = useMemo(() => {
    if (!activeRoute) return null;
    return activeRoute.steps.find(
      (s) => s.floor === floor && s.toFloor !== floor
    ) ?? null;
  }, [activeRoute, floor]);

  const startNode = activeRoute ? getNodeById(activeRoute.fromNodeId) : undefined;
  const endNode = activeRoute ? getNodeById(activeRoute.toNodeId) : undefined;

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-interactive-room="true"]')) return;
    setDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setPan({
      x: Math.max(-240, Math.min(240, e.clientX - dragOrigin.x)),
      y: Math.max(-180, Math.min(180, e.clientY - dragOrigin.y)),
    });
  };

  const handlePointerUp = () => setDragging(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const c = FLOOR_SPINE_COORDS;

  return (
    <div className="relative rounded-2xl bg-[#FAF7F2] dark:bg-[#0B192C] border border-[#EAE2D3] dark:border-white/15 overflow-hidden select-none">
      {/* Top Blueprint Header Strip */}
      <div className="px-4 py-3 bg-[#0B192C] text-[#FAF7F2] border-b border-[#C5A059]/35 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xs tracking-wider uppercase text-[#C5A059] tabular-nums">
            LEVEL {floorMeta.shortCode} · {floorMeta.label}
          </p>
          <p className="text-[11px] text-[#EAE2D3]/75 truncate">
            {floorMeta.wingsSummary}
          </p>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(2))))}
            aria-label="Zoom out map"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <Minus size={15} />
          </button>
          <span className="text-[11px] font-medium tabular-nums w-10 text-center text-[#EAE2D3]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(2))))}
            aria-label="Zoom in map"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label="Reset map view"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors ml-1"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* SVG Architectural Canvas */}
      <div className="blueprint-grid relative w-full aspect-[16/10.5] min-h-[340px] max-h-[540px] overflow-hidden">
        <svg
          viewBox="0 0 920 600"
          className={`w-full h-full touch-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          role="img"
          aria-label={`Interactive architectural floor plan for VPPCOEVA ${floorMeta.label}`}
        >
          <g
            transform={`translate(${460 + pan.x}, ${300 + pan.y}) scale(${zoom}) translate(-460, -300)`}
          >
            {/* Outer Structural Footprint of the 3-Wing VPPCOEVA Building */}
            <path
              d="M 36 62 L 222 62 L 222 108 L 596 218 L 626 248 L 866 298 L 866 578 L 610 578 L 610 374 L 522 332 L 352 380 L 236 376 L 170 350 L 170 268 L 36 268 Z"
              fillOpacity="0.92"
              strokeWidth="2.5"
              className="fill-white dark:fill-[#10243E] stroke-[#0B192C] dark:stroke-[#C5A059]/70"
            />

            {/* Open-to-Sky Courtyard Label */}
            <text
              x="435"
              y="436"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              opacity="0.78"
              letterSpacing="1.5"
              className="fill-[#9A6B32] dark:fill-[#C5A059]"
            >
              OPEN TO SKY ATRIUM
            </text>

            {/* Wing Titles */}
            <text
              x="104"
              y="48"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              className="fill-[#0B192C] dark:fill-[#EAE2D3]"
              letterSpacing="1.2"
            >
              B-WING
            </text>
            <text
              x="426"
              y="124"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              className="fill-[#0B192C] dark:fill-[#EAE2D3]"
              letterSpacing="1.2"
            >
              CENTRAL WING
            </text>
            <text
              x="746"
              y="286"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              className="fill-[#0B192C] dark:fill-[#EAE2D3]"
              letterSpacing="1.2"
            >
              A-WING
            </text>

            {/* Corridor Spine Guidelines */}
            <g stroke="#C5A059" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.55">
              <line x1={c.bWingNorth.x} y1={c.bWingNorth.y} x2={c.bWingSouth.x} y2={c.bWingSouth.y} />
              <line x1={c.bWingSouth.x} y1={c.bWingSouth.y} x2={c.centralWest.x} y2={c.centralWest.y} />
              <line x1={c.centralWest.x} y1={c.centralWest.y} x2={c.centralEast.x} y2={c.centralEast.y} />
              <line x1={c.centralEast.x} y1={c.centralEast.y} x2={c.liftBank.x} y2={c.liftBank.y} />
              <line x1={c.liftBank.x} y1={c.liftBank.y} x2={c.aWingNorth.x} y2={c.aWingNorth.y} />
              <line x1={c.aWingNorth.x} y1={c.aWingNorth.y} x2={c.aWingSouth.x} y2={c.aWingSouth.y} />
            </g>

            {/* Structural Circulation Markers: Lifts, Staircases, Washrooms, Ramp */}
            {/* Central Lift Bank */}
            <g>
              <rect
                x={c.liftBank.x - 22}
                y={c.liftBank.y - 16}
                width="44"
                height="32"
                rx="6"
                fill="#164A41"
                stroke="#C5A059"
                strokeWidth="1.5"
              />
              <text
                x={c.liftBank.x}
                y={c.liftBank.y + 4}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#FAF7F2"
              >
                LIFT
              </text>
            </g>

            {/* Main Staircase A */}
            <g>
              <rect
                x={c.stairsA.x - 18}
                y={c.stairsA.y - 13}
                width="36"
                height="26"
                rx="5"
                fill="#2B303A"
              />
              <text
                x={c.stairsA.x}
                y={c.stairsA.y + 3.5}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="#FAF7F2"
              >
                ST-A
              </text>
            </g>

            {/* B-Wing Staircase B */}
            <g>
              <rect
                x={c.stairsB.x - 18}
                y={c.stairsB.y - 13}
                width="36"
                height="26"
                rx="5"
                fill="#2B303A"
              />
              <text
                x={c.stairsB.x}
                y={c.stairsB.y + 3.5}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="#FAF7F2"
              >
                ST-B
              </text>
            </g>

            {/* Washrooms Block */}
            <g>
              <rect
                x={c.washroomCentral.x - 18}
                y={c.washroomCentral.y - 13}
                width="36"
                height="26"
                rx="5"
                fill="#EAE2D3"
                stroke="#0B192C"
                strokeWidth="1.2"
              />
              <text
                x={c.washroomCentral.x}
                y={c.washroomCentral.y + 3.5}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#0B192C"
              >
                WC
              </text>
            </g>

            {/* Ground Floor Step-Free Ramp */}
            {floor === 0 && (
              <g>
                <rect
                  x={c.groundRamp.x - 24}
                  y={c.groundRamp.y - 12}
                  width="48"
                  height="24"
                  rx="5"
                  fill="#164A41"
                />
                <text
                  x={c.groundRamp.x}
                  y={c.groundRamp.y + 3.5}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#FAF7F2"
                >
                  RAMP
                </text>
              </g>
            )}

            {/* Verified Interactive Rooms for This Floor */}
            {floorLocations.map((loc) => {
              const r = loc.mapRect!;
              const isSelected = selectedLocationId === loc.id;
              const isRouteTarget =
                activeRoute?.toNodeId === loc.mapNodeId ||
                activeRoute?.fromNodeId === loc.mapNodeId;
              const fill = getRoomFill(loc.category, isSelected || isRouteTarget);
              const stroke = getRoomStroke(loc.category, isSelected || isRouteTarget);
              const textColor = isSelected || isRouteTarget ? '#FAF7F2' : '#0B192C';
              const shortLabel =
                loc.name.length > 22 ? `${loc.name.slice(0, 20)}…` : loc.name;

              return (
                <g
                  key={loc.id}
                  data-interactive-room="true"
                  onClick={() => onSelectLocation(loc)}
                  className="cursor-pointer group"
                >
                  <rect
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    rx="7"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected || isRouteTarget ? 2.5 : 1.4}
                    className="transition-opacity group-hover:opacity-90"
                  />
                  {loc.roomCode && (
                    <text
                      x={r.x + r.w / 2}
                      y={r.y + r.h / 2 - (r.h > 44 ? 4 : -3)}
                      textAnchor="middle"
                      fontSize={r.w < 60 ? '9.5' : '11.5'}
                      fontWeight="700"
                      fill={textColor}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {loc.roomCode}
                    </text>
                  )}
                  {r.h > 44 && r.w > 64 && (
                    <text
                      x={r.x + r.w / 2}
                      y={r.y + r.h / 2 + 12}
                      textAnchor="middle"
                      fontSize="8.8"
                      fontWeight="500"
                      fill={textColor}
                      opacity={isSelected || isRouteTarget ? 0.92 : 0.78}
                    >
                      {shortLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Calculated Route Path Overlay on Current Floor */}
            {floorRouteSegments.map((seg, idx) => (
              <g key={idx}>
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="#FAF7F2"
                  strokeWidth="7"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="#581828"
                  strokeWidth="4"
                  strokeDasharray="8 6"
                  strokeLinecap="round"
                  className="animate-route-dash"
                />
              </g>
            ))}

            {/* Start Marker (A) if on this floor */}
            {startNode && startNode.floor === floor && (
              <g>
                <circle
                  cx={startNode.x}
                  cy={startNode.y}
                  r="12"
                  fill="#183A6D"
                  stroke="#FAF7F2"
                  strokeWidth="2.5"
                />
                <text
                  x={startNode.x}
                  y={startNode.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#FAF7F2"
                >
                  A
                </text>
              </g>
            )}

            {/* Destination Marker (B) if on this floor */}
            {endNode && endNode.floor === floor && (
              <g>
                <circle
                  cx={endNode.x}
                  cy={endNode.y}
                  r="13"
                  fill="#581828"
                  stroke="#C5A059"
                  strokeWidth="2.5"
                />
                <text
                  x={endNode.x}
                  y={endNode.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#FAF7F2"
                >
                  B
                </text>
              </g>
            )}
          </g>
        </svg>

        {/* Interactive Floor Transition Callout when Route Continues on Another Floor */}
        {floorTransitionStep && (
          <button
            type="button"
            onClick={() => onChangeFloor(floorTransitionStep.toFloor)}
            className="absolute bottom-3 left-3 right-3 sm:right-auto bg-[#0B192C] text-[#FAF7F2] border border-[#C5A059] px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center justify-between gap-3 hover:bg-[#183A6D] transition-colors"
          >
            <span>
              Continue via {floorTransitionStep.action === 'lift' ? 'Central Lift' : 'Staircase'} →{' '}
              {FLOOR_DIRECTORY.find((f) => f.floor === floorTransitionStep.toFloor)?.label}
            </span>
            <span className="text-[#C5A059] whitespace-nowrap">Switch Floor →</span>
          </button>
        )}
      </div>

      {/* Blueprint Legend Strip */}
      <div className="px-4 py-2.5 bg-white dark:bg-[#0F2138] border-t border-[#EAE2D3] dark:border-white/10 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 text-[11px] text-[#2B303A]/80 dark:text-[#EAE2D3]/75">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#EBF1FA] border border-[#183A6D]" /> Academic
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#E6F2EE] border border-[#164A41]" /> Facility
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#F2ECE1] border border-[#9A6B32]" /> Admin
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#164A41]" /> Accessible Lift / Ramp
          </span>
        </div>
        <span className="text-[10px] text-[#2B303A]/60 dark:text-[#EAE2D3]/55">
          Tap any room for details · Blueprint schematic
        </span>
      </div>
    </div>
  );
};
