import type { MapNode, RouteEdge } from '../types/campus.ts';
import { CAMPUS_LOCATIONS } from './campusLocations.ts';

export const FLOOR_SPINE_COORDS = {
  bWingNorth: { x: 184, y: 112 },
  bWingMid: { x: 184, y: 178 },
  bWingSouth: { x: 184, y: 244 },
  stairsB: { x: 210, y: 244 },
  centralWest: { x: 296, y: 222 },
  centralMid: { x: 404, y: 252 },
  centralEast: { x: 514, y: 282 },
  liftBank: { x: 574, y: 312 },
  stairsA: { x: 604, y: 344 },
  washroomCentral: { x: 598, y: 266 },
  aWingNorth: { x: 622, y: 356 },
  aWingMid: { x: 622, y: 444 },
  aWingSouth: { x: 622, y: 526 },
  groundEntrance: { x: 390, y: 344 },
  groundRamp: { x: 318, y: 344 },
};

function buildCampusGraph(): { nodes: MapNode[]; edges: RouteEdge[] } {
  const nodes: MapNode[] = [];
  const edges: RouteEdge[] = [];

  const addNode = (node: MapNode) => {
    if (!nodes.some((n) => n.id === node.id)) {
      nodes.push(node);
    }
  };

  const addBidirectionalEdge = (
    from: string,
    to: string,
    distanceMeters: number,
    type: RouteEdge['type'],
    accessible: boolean,
    instructionHint?: string
  ) => {
    edges.push({ from, to, distanceMeters, type, accessible, instructionHint });
    edges.push({ from: to, to: from, distanceMeters, type, accessible, instructionHint });
  };

  // Build identical structural backbone for Floors 0 through 6 based on verified floor plans
  for (let f = 0; f <= 6; f++) {
    const p = `n-f${f}`;
    const c = FLOOR_SPINE_COORDS;

    addNode({ id: `${p}-corr-bn`, label: `B-Wing North Corridor (Floor ${f})`, floor: f, x: c.bWingNorth.x, y: c.bWingNorth.y, type: 'corridor', accessible: true, wing: 'B-Wing' });
    addNode({ id: `${p}-corr-bm`, label: `B-Wing Corridor (Floor ${f})`, floor: f, x: c.bWingMid.x, y: c.bWingMid.y, type: 'corridor', accessible: true, wing: 'B-Wing' });
    addNode({ id: `${p}-corr-bs`, label: `B-Wing Junction (Floor ${f})`, floor: f, x: c.bWingSouth.x, y: c.bWingSouth.y, type: 'corridor', accessible: true, wing: 'B-Wing' });
    addNode({ id: `${p}-stairs-b`, label: `B-Wing Staircase (Floor ${f})`, floor: f, x: c.stairsB.x, y: c.stairsB.y, type: 'staircase', accessible: false, wing: 'B-Wing' });

    addNode({ id: `${p}-corr-cw`, label: `Central Wing West Passage (Floor ${f})`, floor: f, x: c.centralWest.x, y: c.centralWest.y, type: 'corridor', accessible: true, wing: 'Central Wing' });
    addNode({ id: `${p}-corr-cm`, label: `Central Wing Passage (Floor ${f})`, floor: f, x: c.centralMid.x, y: c.centralMid.y, type: 'corridor', accessible: true, wing: 'Central Wing' });
    addNode({ id: `${p}-corr-ce`, label: `Central Wing Lift Lobby (Floor ${f})`, floor: f, x: c.centralEast.x, y: c.centralEast.y, type: 'corridor', accessible: true, wing: 'Central Wing' });

    addNode({ id: `${p}-lift`, label: `Central Lift Bank (Floor ${f})`, floor: f, x: c.liftBank.x, y: c.liftBank.y, type: 'lift', accessible: true, wing: 'Central Wing', locationId: f === 0 ? 'central-lifts' : undefined });
    addNode({ id: `${p}-stairs-a`, label: `Main Staircase A (Floor ${f})`, floor: f, x: c.stairsA.x, y: c.stairsA.y, type: 'staircase', accessible: false, wing: 'A-Wing' });
    addNode({ id: `${p}-washroom`, label: `Washrooms & Water Point (Floor ${f})`, floor: f, x: c.washroomCentral.x, y: c.washroomCentral.y, type: 'washroom', accessible: true, wing: 'Central Wing', locationId: f === 0 ? 'washrooms-all' : undefined });

    addNode({ id: `${p}-corr-an`, label: `A-Wing North Corridor (Floor ${f})`, floor: f, x: c.aWingNorth.x, y: c.aWingNorth.y, type: 'corridor', accessible: true, wing: 'A-Wing' });
    addNode({ id: `${p}-corr-am`, label: `A-Wing Main Corridor (Floor ${f})`, floor: f, x: c.aWingMid.x, y: c.aWingMid.y, type: 'corridor', accessible: true, wing: 'A-Wing' });
    addNode({ id: `${p}-corr-as`, label: `A-Wing South Corridor (Floor ${f})`, floor: f, x: c.aWingSouth.x, y: c.aWingSouth.y, type: 'corridor', accessible: true, wing: 'A-Wing' });

    // Horizontal corridor connections
    addBidirectionalEdge(`${p}-corr-bn`, `${p}-corr-bm`, 10, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-bm`, `${p}-corr-bs`, 10, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-bs`, `${p}-stairs-b`, 5, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-bs`, `${p}-corr-cw`, 14, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-cw`, `${p}-corr-cm`, 16, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-cm`, `${p}-corr-ce`, 16, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-ce`, `${p}-lift`, 8, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-ce`, `${p}-washroom`, 10, 'corridor', true);
    addBidirectionalEdge(`${p}-lift`, `${p}-corr-an`, 9, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-an`, `${p}-stairs-a`, 6, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-an`, `${p}-corr-am`, 14, 'corridor', true);
    addBidirectionalEdge(`${p}-corr-am`, `${p}-corr-as`, 14, 'corridor', true);

    // Ground floor main entrance & accessible ramp
    if (f === 0) {
      addNode({
        id: 'n-f0-entrance',
        label: 'Main Entrance & Security Forecourt',
        floor: 0,
        x: c.groundEntrance.x,
        y: c.groundEntrance.y,
        type: 'entrance',
        accessible: true,
        wing: 'Central Wing',
        locationId: 'main-entrance',
      });
      addNode({
        id: 'n-f0-ramp',
        label: 'Accessible Entrance Ramp (Ground Floor)',
        floor: 0,
        x: c.groundRamp.x,
        y: c.groundRamp.y,
        type: 'ramp',
        accessible: true,
        wing: 'Central Wing',
      });
      addBidirectionalEdge('n-f0-entrance', 'n-f0-corr-cm', 12, 'corridor', true, 'Enter the Ground Floor Central Corridor');
      addBidirectionalEdge('n-f0-entrance', 'n-f0-ramp', 7, 'ramp', true, 'Use the step-free entrance ramp');
      addBidirectionalEdge('n-f0-ramp', 'n-f0-corr-cw', 13, 'ramp', true, 'Continue along the accessible passage');
      addBidirectionalEdge('n-f0-entrance', 'n-f0-corr-ce', 15, 'corridor', true, 'Head toward the Central Lift Lobby and A-Wing');
    }

    // Vertical connections between Floor f-1 and Floor f
    if (f > 0) {
      const prev = `n-f${f - 1}`;
      // Central Lift Bank — step-free accessible vertical link
      addBidirectionalEdge(`${prev}-lift`, `${p}-lift`, 7, 'lift', true, `Take Central Lift to Floor ${f}`);
      // Main Staircase A — non-step-free vertical link
      addBidirectionalEdge(`${prev}-stairs-a`, `${p}-stairs-a`, 9, 'staircase', false, `Take Main Staircase A`);
      // B-Wing Staircase B — non-step-free vertical link
      addBidirectionalEdge(`${prev}-stairs-b`, `${p}-stairs-b`, 9, 'staircase', false, `Take B-Wing Staircase`);
    }
  }

  // Attach every mapped campus location as a room node connected to its nearest wing corridor spine
  for (const loc of CAMPUS_LOCATIONS) {
    if (loc.floor === null || !loc.mapNodeId || !loc.mapRect) continue;
    // Skip nodes already created as structural nodes (entrance, lift, washroom)
    if (nodes.some((n) => n.id === loc.mapNodeId)) continue;

    const cx = Math.round(loc.mapRect.x + loc.mapRect.w / 2);
    const cy = Math.round(loc.mapRect.y + loc.mapRect.h / 2);

    addNode({
      id: loc.mapNodeId,
      label: loc.roomCode ? `${loc.name} (${loc.roomCode})` : loc.name,
      floor: loc.floor,
      x: cx,
      y: cy,
      type: 'room',
      accessible: loc.accessible,
      wing: loc.wing,
      locationId: loc.id,
    });

    // Find closest corridor node on the same floor
    const corridorCandidates = nodes.filter(
      (n) => n.floor === loc.floor && n.type === 'corridor'
    );
    let nearest = corridorCandidates[0];
    let minDist = Infinity;

    for (const cand of corridorCandidates) {
      const d = Math.hypot(cand.x - cx, cand.y - cy);
      if (d < minDist) {
        minDist = d;
        nearest = cand;
      }
    }

    if (nearest) {
      const distMeters = Math.max(4, Math.round(minDist / 12));
      addBidirectionalEdge(loc.mapNodeId, nearest.id, distMeters, 'door', loc.accessible);
    }
  }

  return { nodes, edges };
}

const BUILT_GRAPH = buildCampusGraph();

export const CAMPUS_NODES: MapNode[] = BUILT_GRAPH.nodes;
export const CAMPUS_EDGES: RouteEdge[] = BUILT_GRAPH.edges;

export function getNodeById(nodeId: string): MapNode | undefined {
  return CAMPUS_NODES.find((n) => n.id === nodeId);
}

export function getNodesByFloor(floor: number): MapNode[] {
  return CAMPUS_NODES.filter((n) => n.floor === floor);
}
