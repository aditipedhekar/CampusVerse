export type Campus3DViewMode =
  | 'exterior'
  | 'cutaway'
  | 'isolate'
  | 'exploded'
  | 'walkthrough';

export type CameraPresetId =
  | 'hero'
  | 'aerial'
  | 'top'
  | 'forecourt'
  | 'west'
  | 'east';

export interface FloorGroupSpec {
  floor: number;
  shortCode: string;
  label: string;
  glbGroupName: string;
  baseY: number;
  centerY: number;
}

export interface CameraPresetSpec {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface LayerVisibilityState {
  site: boolean;
  roof: boolean;
  walls: boolean;
}

/**
 * Exact node group names and vertical elevations verified from public/campus.glb
 * ("Campus Atlas | R13 targeted repairs", Y floor-to-floor spacing = 3.40 m).
 */
export const GLB_MODEL_URL = '/campus.glb';

export const GLB_SITE_GROUP = 'Site and compound';
export const GLB_ROOF_GROUP = 'Roof';

export const GLB_FLOOR_GROUPS: FloorGroupSpec[] = [
  { floor: 0, shortCode: 'G', label: 'Ground Floor', glbGroupName: 'Ground floor', baseY: 0.0, centerY: 1.7 },
  { floor: 1, shortCode: '1', label: 'First Floor', glbGroupName: 'Floor 1', baseY: 3.4, centerY: 5.1 },
  { floor: 2, shortCode: '2', label: 'Second Floor', glbGroupName: 'Floor 2', baseY: 6.8, centerY: 8.5 },
  { floor: 3, shortCode: '3', label: 'Third Floor', glbGroupName: 'Floor 3', baseY: 10.2, centerY: 11.9 },
  { floor: 4, shortCode: '4', label: 'Fourth Floor', glbGroupName: 'Floor 4', baseY: 13.6, centerY: 15.3 },
  { floor: 5, shortCode: '5', label: 'Fifth Floor', glbGroupName: 'Floor 5', baseY: 17.0, centerY: 18.7 },
  { floor: 6, shortCode: '6', label: 'Sixth Floor', glbGroupName: 'Floor 6', baseY: 20.4, centerY: 22.1 },
];

/**
 * Camera presets calibrated to campus.glb overall bounding box:
 * X: [-52.0, 53.5], Y: [-0.47, 24.54], Z: [-25.5, 45.0]
 */
export const CAMERA_PRESETS: CameraPresetSpec[] = [
  {
    id: 'hero',
    label: 'Front 3/4',
    position: [52, 28, 72],
    target: [0, 10, 4],
  },
  {
    id: 'forecourt',
    label: 'Entrance',
    position: [4, 9.5, 56],
    target: [0, 9, 10],
  },
  {
    id: 'aerial',
    label: 'Aerial',
    position: [-56, 54, 62],
    target: [0, 8, 4],
  },
  {
    id: 'top',
    label: 'Top Plan',
    position: [0, 108, 12],
    target: [0, 8, 4],
  },
  {
    id: 'west',
    label: 'A-Wing',
    position: [-78, 22, 26],
    target: [0, 10, 2],
  },
  {
    id: 'east',
    label: 'B-Wing',
    position: [78, 22, 26],
    target: [0, 10, 2],
  },
];

export const WALKTHROUGH_BOUNDS = {
  minX: -48,
  maxX: 49,
  minZ: -20,
  maxZ: 42,
  eyeHeightOffset: 1.68,
  moveSpeed: 9.5,
};
