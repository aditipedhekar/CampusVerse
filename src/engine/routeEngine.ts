import type {
  CalculatedRoute,
  MapNode,
  RouteEdge,
  RoutePreference,
  RouteStep,
} from '../types/campus.ts';
import { CAMPUS_EDGES, getNodeById } from '../data/campusGraph.ts';
import { CAMPUS_LOCATIONS, getFloorLabel, getFloorShortCode } from '../data/campusLocations.ts';

interface QueueEntry {
  nodeId: string;
  fScore: number;
}

function heuristic(a: MapNode, b: MapNode): number {
  const planarMeters = Math.hypot(a.x - b.x, a.y - b.y) / 10;
  const verticalMeters = Math.abs(a.floor - b.floor) * 6;
  return planarMeters + verticalMeters;
}

function edgeWeight(edge: RouteEdge, preference: RoutePreference): number {
  if (preference === 'step_free' && !edge.accessible) {
    return Infinity;
  }
  if (preference === 'step_free' && edge.type === 'staircase') {
    return Infinity;
  }
  if (preference === 'lift_accessible') {
    if (edge.type === 'staircase') return Infinity;
    if (edge.type === 'lift') return edge.distanceMeters * 0.8;
  }
  if (preference === 'fastest') {
    // Slightly favor stairs for single-floor hops if very close, lifts for multi-floor
    if (edge.type === 'lift') return edge.distanceMeters + 2;
  }
  return edge.distanceMeters;
}

/**
 * Graph-based A* shortest path finder with accessibility and vertical-transition awareness.
 */
export function calculateCampusRoute(
  startNodeId: string,
  endNodeId: string,
  preference: RoutePreference = 'fastest'
): CalculatedRoute | null {
  const startNode = getNodeById(startNodeId);
  const endNode = getNodeById(endNodeId);
  if (!startNode || !endNode) return null;

  const startLoc = CAMPUS_LOCATIONS.find((l) => l.mapNodeId === startNodeId);
  const endLoc = CAMPUS_LOCATIONS.find((l) => l.mapNodeId === endNodeId);

  const fromName = startLoc ? startLoc.name : startNode.label;
  const toName = endLoc ? endLoc.name : endNode.label;

  if (startNodeId === endNodeId) {
    return {
      fromLocationName: fromName,
      toLocationName: toName,
      fromNodeId: startNodeId,
      toNodeId: endNodeId,
      preference,
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      floorsTraversed: [startNode.floor],
      nodeIds: [startNodeId],
      steps: [
        {
          index: 1,
          fromNodeId: startNodeId,
          toNodeId: endNodeId,
          floor: startNode.floor,
          toFloor: endNode.floor,
          action: 'arrive',
          instruction: `You are already at ${toName}.`,
          distanceMeters: 0,
          signageCode: `${getFloorShortCode(endNode.floor)} | ${endLoc?.roomCode ?? 'HERE'}`,
          wing: endNode.wing,
        },
      ],
      isAccessible: true,
      isDemonstrationEstimate: true,
    };
  }

  // Adjacency map
  const adj = new Map<string, RouteEdge[]>();
  for (const edge of CAMPUS_EDGES) {
    const list = adj.get(edge.from);
    if (list) list.push(edge);
    else adj.set(edge.from, [edge]);
  }

  const openSet: QueueEntry[] = [{ nodeId: startNodeId, fScore: heuristic(startNode, endNode) }];
  const cameFrom = new Map<string, { prevNodeId: string; edge: RouteEdge }>();
  const gScore = new Map<string, number>();
  gScore.set(startNodeId, 0);
  const closed = new Set<string>();

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.fScore - b.fScore);
    const current = openSet.shift()!;
    if (current.nodeId === endNodeId) break;
    if (closed.has(current.nodeId)) continue;
    closed.add(current.nodeId);

    const neighbors = adj.get(current.nodeId) ?? [];
    for (const edge of neighbors) {
      if (closed.has(edge.to)) continue;
      const weight = edgeWeight(edge, preference);
      if (!Number.isFinite(weight)) continue;

      const tentativeG = (gScore.get(current.nodeId) ?? Infinity) + weight;
      if (tentativeG < (gScore.get(edge.to) ?? Infinity)) {
        cameFrom.set(edge.to, { prevNodeId: current.nodeId, edge });
        gScore.set(edge.to, tentativeG);
        const neighborNode = getNodeById(edge.to);
        if (neighborNode) {
          openSet.push({
            nodeId: edge.to,
            fScore: tentativeG + heuristic(neighborNode, endNode),
          });
        }
      }
    }
  }

  if (!cameFrom.has(endNodeId)) {
    return null;
  }

  // Reconstruct node and edge path
  const nodeIds: string[] = [];
  const pathEdges: RouteEdge[] = [];
  let cursor: string | undefined = endNodeId;
  while (cursor) {
    nodeIds.unshift(cursor);
    const prev = cameFrom.get(cursor);
    if (prev) {
      pathEdges.unshift(prev.edge);
      cursor = prev.prevNodeId;
    } else {
      cursor = undefined;
    }
  }

  // Compress consecutive vertical segments (e.g., Floor 0 -> 1 -> 2 -> 3 lift ride becomes one clear step)
  const rawSteps: RouteStep[] = [];
  let totalDistance = 0;
  let allAccessible = true;

  let i = 0;
  while (i < pathEdges.length) {
    const edge = pathEdges[i];
    const fromN = getNodeById(edge.from)!;
    const toN = getNodeById(edge.to)!;
    if (!edge.accessible) allAccessible = false;

    if (edge.type === 'lift' || edge.type === 'staircase') {
      const verticalType = edge.type;
      const startFloor = fromN.floor;
      let segDistance = edge.distanceMeters;
      let lastEdge = edge;
      while (i + 1 < pathEdges.length && pathEdges[i + 1].type === verticalType) {
        i++;
        lastEdge = pathEdges[i];
        segDistance += lastEdge.distanceMeters;
      }
      const endVerticalNode = getNodeById(lastEdge.to)!;
      const targetFloor = endVerticalNode.floor;
      totalDistance += segDistance;

      if (verticalType === 'lift') {
        rawSteps.push({
          index: rawSteps.length + 1,
          fromNodeId: fromN.id,
          toNodeId: endVerticalNode.id,
          floor: startFloor,
          toFloor: targetFloor,
          action: 'lift',
          instruction: `Take the Central Lift Bank from ${getFloorLabel(startFloor)} to ${getFloorLabel(targetFloor)}.`,
          distanceMeters: segDistance,
          signageCode: `LIFT · ${getFloorShortCode(startFloor)} → ${getFloorShortCode(targetFloor)}`,
          wing: 'Central Wing',
        });
      } else {
        const goingUp = targetFloor > startFloor;
        const stairName = fromN.id.includes('stairs-b') ? 'B-Wing Staircase' : 'Main Staircase A';
        rawSteps.push({
          index: rawSteps.length + 1,
          fromNodeId: fromN.id,
          toNodeId: endVerticalNode.id,
          floor: startFloor,
          toFloor: targetFloor,
          action: goingUp ? 'stairs_up' : 'stairs_down',
          instruction: `${goingUp ? 'Climb' : 'Descend'} ${stairName} from ${getFloorLabel(startFloor)} to ${getFloorLabel(targetFloor)}.`,
          distanceMeters: segDistance,
          signageCode: `STAIRS · ${getFloorShortCode(startFloor)} → ${getFloorShortCode(targetFloor)}`,
          wing: fromN.wing,
        });
      }
      i++;
      continue;
    }

    // Merge consecutive corridor walks on the same floor unless reaching the destination
    if (edge.type === 'corridor' || edge.type === 'ramp') {
      const startWalkNode = fromN;
      let segDistance = edge.distanceMeters;
      let hasRamp = edge.type === 'ramp';
      let lastNode = toN;

      while (
        i + 1 < pathEdges.length &&
        (pathEdges[i + 1].type === 'corridor' || pathEdges[i + 1].type === 'ramp') &&
        getNodeById(pathEdges[i + 1].to)!.floor === startWalkNode.floor
      ) {
        i++;
        segDistance += pathEdges[i].distanceMeters;
        if (pathEdges[i].type === 'ramp') hasRamp = true;
        lastNode = getNodeById(pathEdges[i].to)!;
      }

      totalDistance += segDistance;
      const destContext =
        lastNode.type === 'lift'
          ? 'Central Lift Bank'
          : lastNode.type === 'staircase'
          ? lastNode.label.split(' (')[0]
          : `${lastNode.wing} Corridor`;

      rawSteps.push({
        index: rawSteps.length + 1,
        fromNodeId: startWalkNode.id,
        toNodeId: lastNode.id,
        floor: startWalkNode.floor,
        toFloor: lastNode.floor,
        action: hasRamp ? 'ramp' : 'walk',
        instruction: hasRamp
          ? `Follow the step-free accessible ramp and corridor (~${segDistance} m) toward ${destContext}.`
          : `Walk along ${startWalkNode.wing === lastNode.wing ? startWalkNode.wing : `${startWalkNode.wing} into ${lastNode.wing}`} (~${segDistance} m) toward ${destContext}.`,
        distanceMeters: segDistance,
        signageCode: `${getFloorShortCode(lastNode.floor)} | ${lastNode.wing.toUpperCase()}`,
        wing: lastNode.wing,
      });
      i++;
      continue;
    }

    // Door entry / exit
    totalDistance += edge.distanceMeters;
    if (i === 0) {
      rawSteps.push({
        index: rawSteps.length + 1,
        fromNodeId: fromN.id,
        toNodeId: toN.id,
        floor: fromN.floor,
        toFloor: toN.floor,
        action: 'start',
        instruction: `Exit ${fromName} into ${toN.wing} Corridor (${getFloorLabel(fromN.floor)}).`,
        distanceMeters: edge.distanceMeters,
        signageCode: `${getFloorShortCode(fromN.floor)} | START`,
        wing: fromN.wing,
      });
    } else if (i === pathEdges.length - 1) {
      rawSteps.push({
        index: rawSteps.length + 1,
        fromNodeId: fromN.id,
        toNodeId: toN.id,
        floor: fromN.floor,
        toFloor: toN.floor,
        action: 'arrive',
        instruction: `Arrive at ${toName}${endLoc?.roomCode ? ` — Room ${endLoc.roomCode}` : ''} (${getFloorLabel(toN.floor)}, ${toN.wing}).`,
        distanceMeters: edge.distanceMeters,
        signageCode: `${getFloorShortCode(toN.floor)} | ${endLoc?.roomCode ?? 'DEST'}`,
        wing: toN.wing,
      });
    }
    i++;
  }

  // Ensure final step explicitly announces arrival if last edge was a corridor/lift directly to a structural node
  const lastStep = rawSteps[rawSteps.length - 1];
  if (!lastStep || lastStep.action !== 'arrive') {
    rawSteps.push({
      index: rawSteps.length + 1,
      fromNodeId: endNodeId,
      toNodeId: endNodeId,
      floor: endNode.floor,
      toFloor: endNode.floor,
      action: 'arrive',
      instruction: `Arrive at ${toName}${endLoc?.roomCode ? ` (${endLoc.roomCode})` : ''} on ${getFloorLabel(endNode.floor)}.`,
      distanceMeters: 0,
      signageCode: `${getFloorShortCode(endNode.floor)} | ${endLoc?.roomCode ?? 'DEST'}`,
      wing: endNode.wing,
    });
  }

  const floorsTraversed = Array.from(
    new Set(nodeIds.map((id) => getNodeById(id)?.floor ?? 0))
  );

  // Average indoor walking speed ~1.1 m/s plus ~25s per lift ride
  const liftCount = rawSteps.filter((s) => s.action === 'lift').length;
  const estSeconds = totalDistance / 1.1 + liftCount * 25;
  const estimatedMinutes = Math.max(1, Math.round(estSeconds / 60));

  return {
    fromLocationName: fromName,
    toLocationName: toName,
    fromNodeId: startNodeId,
    toNodeId: endNodeId,
    preference,
    totalDistanceMeters: totalDistance,
    estimatedMinutes,
    floorsTraversed,
    nodeIds,
    steps: rawSteps.map((s, idx) => ({ ...s, index: idx + 1 })),
    isAccessible: allAccessible,
    isDemonstrationEstimate: true,
  };
}
