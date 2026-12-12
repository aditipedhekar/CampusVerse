import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  Campus3DViewMode,
  GLB_FLOOR_GROUPS,
  GLB_MODEL_URL,
  GLB_ROOF_GROUP,
  GLB_SITE_GROUP,
  LayerVisibilityState,
  WALKTHROUGH_BOUNDS,
} from './campus3dConfig';

export interface WalkthroughInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

interface Campus3DCanvasProps {
  viewMode: Campus3DViewMode;
  activeFloor: number;
  explodeFactor: number; // 0..1
  layers: LayerVisibilityState;
  darkMode: boolean;
  reducedMotion: boolean;
  cameraRequest: { preset: CameraPresetId; nonce: number } | null;
  walkInputRef: React.MutableRefObject<WalkthroughInputState>;
  onLoadProgress: (percent: number) => void;
  onModelReady: (stats: { meshCount: number; groupNames: string[] }) => void;
  onLoadError: (message: string) => void;
  onFloorPicked?: (floor: number | null, label: string) => void;
}

// Reusable module-scope math helpers (zero GC inside render loop)
const _vForward = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _vMove = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _pointer = new THREE.Vector2();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export const Campus3DCanvas: React.FC<Campus3DCanvasProps> = ({
  viewMode,
  activeFloor,
  explodeFactor,
  layers,
  darkMode,
  reducedMotion,
  cameraRequest,
  walkInputRef,
  onLoadProgress,
  onModelReady,
  onLoadError,
  onFloorPicked,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Store dynamic props in refs so React UI updates never tear down the WebGL context
  const stateRef = useRef({
    viewMode,
    activeFloor,
    explodeFactor,
    layers,
    darkMode,
    reducedMotion,
  });
  stateRef.current = {
    viewMode,
    activeFloor,
    explodeFactor,
    layers,
    darkMode,
    reducedMotion,
  };

  const callbacksRef = useRef({
    onLoadProgress,
    onModelReady,
    onLoadError,
    onFloorPicked,
  });
  callbacksRef.current = {
    onLoadProgress,
    onModelReady,
    onLoadError,
    onFloorPicked,
  };

  // Bridge hooks from React prop updates into the persistent Three.js engine
  const engineApiRef = useRef<{
    applySceneState: () => void;
    applyTheme: () => void;
    animateToPreset: (preset: CameraPresetId) => void;
    enterOrUpdateWalkthrough: (floor: number, resetPosition: boolean) => void;
    focusOnFloor: (floor: number, mode: Campus3DViewMode) => void;
    requestRender: () => void;
  } | null>(null);

  const prevModeRef = useRef<Campus3DViewMode>(viewMode);
  const prevFloorRef = useRef<number>(activeFloor);

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!checkWebGLAvailable()) {
      callbacksRef.current.onLoadError(
        'WebGL is not supported or is disabled on this device. You can still use the 2D Interactive Floor Map.'
      );
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;
    let frameId = 0;

    // Scene, camera, renderer
    const scene = new THREE.Scene();
    const initialBg = stateRef.current.darkMode ? 0x0b192c : 0xe9e4da;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.Fog(initialBg, 145, 340);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.25, 600);
    const heroPreset = CAMERA_PRESETS[0];
    camera.position.set(...heroPreset.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    // Mandatory studio environment reflection map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced warm/cool architectural lighting rig (<= 3 lights, 1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x8f877a, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
    sunLight.position.set(58, 86, 62);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 230;
      sunLight.shadow.camera.left = -75;
      sunLight.shadow.camera.right = 75;
      sunLight.shadow.camera.top = 75;
      sunLight.shadow.camera.bottom = -75;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.035;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xd9e7ff, 0.45);
    rimLight.position.set(-64, 38, -58);
    scene.add(rimLight);

    // Subtle extended horizon ground plane beneath Site and compound so compound sits grounded
    const groundGeo = new THREE.PlaneGeometry(520, 520);
    const groundMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.darkMode ? 0x0d1f36 : 0xdcd6c8,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    });
    const groundPlane = new THREE.Mesh(groundGeo, groundMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -0.52;
    groundPlane.receiveShadow = !isSoftwareGl;
    scene.add(groundPlane);

    // OrbitControls for exterior / cutaway / isolate / exploded inspection
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...heroPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 12;
    controls.maxDistance = 190;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.update();

    // Model group references (preserved untouched from campus.glb)
    let loadedRoot: THREE.Object3D | null = null;
    const floorObjects = new Map<number, { obj: THREE.Object3D; basePosY: number }>();
    let siteObject: THREE.Object3D | null = null;
    let roofObject: { obj: THREE.Object3D; basePosY: number } | null = null;
    const wallMeshes: THREE.Object3D[] = [];

    // Camera transition state
    let transitionActive = false;
    const transitionPos = new THREE.Vector3();
    const transitionTarget = new THREE.Vector3();

    // Walkthrough state (yaw/pitch + keyboard keys + pointer drag)
    const walkState = {
      yaw: Math.PI, // Facing towards -Z (into the campus building from the front forecourt)
      pitch: -0.04,
      targetY: WALKTHROUGH_BOUNDS.eyeHeightOffset,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };
    const pressedKeys = new Set<string>();

    // Cancel scripted camera transition if user manually grabs OrbitControls
    const onControlStart = () => {
      transitionActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // Render scheduling (on-demand + smooth transition / walkthrough loop + software-GL fence pacing)
    let renderBusy = false;
    let renderDirty = false;
    let lastFrameTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function applyFloorAndLayerVisibility() {
      const { viewMode: mode, activeFloor: floor, layers: lyr } = stateRef.current;

      if (siteObject) {
        siteObject.visible = mode === 'isolate' ? false : lyr.site;
      }

      if (roofObject) {
        if (mode === 'isolate' || mode === 'cutaway') {
          roofObject.obj.visible = false;
        } else {
          roofObject.obj.visible = lyr.roof;
        }
      }

      floorObjects.forEach(({ obj }, flNum) => {
        if (mode === 'isolate') {
          obj.visible = flNum === floor;
        } else if (mode === 'cutaway') {
          obj.visible = flNum <= floor;
        } else {
          obj.visible = true;
        }
      });

      for (const wallObj of wallMeshes) {
        wallObj.visible = lyr.walls;
      }

      controls.enabled = mode !== 'walkthrough';
    }

    function computeTargetFloorOffset(floorIndex: number): number {
      const { viewMode: mode, explodeFactor: exp } = stateRef.current;
      if (mode !== 'exploded') return 0;
      return floorIndex * (exp * 4.8);
    }

    function stepExplodedOffsets(dt: number): boolean {
      const snap = stateRef.current.reducedMotion || isSoftwareGl;
      let moving = false;

      floorObjects.forEach(({ obj, basePosY }, flNum) => {
        const targetY = basePosY + computeTargetFloorOffset(flNum);
        if (snap) {
          obj.position.y = targetY;
        } else {
          const nextY = THREE.MathUtils.damp(obj.position.y, targetY, 7, dt);
          obj.position.y = nextY;
          if (Math.abs(nextY - targetY) > 0.015) moving = true;
        }
      });

      if (roofObject) {
        const roofTarget = roofObject.basePosY + computeTargetFloorOffset(7);
        if (snap) {
          roofObject.obj.position.y = roofTarget;
        } else {
          const nextY = THREE.MathUtils.damp(roofObject.obj.position.y, roofTarget, 7, dt);
          roofObject.obj.position.y = nextY;
          if (Math.abs(nextY - roofTarget) > 0.015) moving = true;
        }
      }

      return moving;
    }

    function stepWalkthrough(dt: number): boolean {
      if (stateRef.current.viewMode !== 'walkthrough') return false;

      const touch = walkInputRef.current;
      const forwardInput =
        (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp') || touch.forward ? 1 : 0) -
        (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown') || touch.backward ? 1 : 0);
      const strafeInput =
        (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight') || touch.right ? 1 : 0) -
        (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft') || touch.left ? 1 : 0);

      let moved = false;

      // Apply camera orientation
      _euler.set(walkState.pitch, walkState.yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(_euler);

      if (forwardInput !== 0 || strafeInput !== 0) {
        _vForward.set(-Math.sin(walkState.yaw), 0, -Math.cos(walkState.yaw)).normalize();
        _vRight.crossVectors(_vForward, _vUp).normalize();
        _vMove
          .set(0, 0, 0)
          .addScaledVector(_vForward, forwardInput)
          .addScaledVector(_vRight, strafeInput);

        if (_vMove.lengthSq() > 0) {
          _vMove.normalize().multiplyScalar(WALKTHROUGH_BOUNDS.moveSpeed * dt);
          camera.position.x = THREE.MathUtils.clamp(
            camera.position.x + _vMove.x,
            WALKTHROUGH_BOUNDS.minX,
            WALKTHROUGH_BOUNDS.maxX
          );
          camera.position.z = THREE.MathUtils.clamp(
            camera.position.z + _vMove.z,
            WALKTHROUGH_BOUNDS.minZ,
            WALKTHROUGH_BOUNDS.maxZ
          );
          moved = true;
        }
      }

      // Smoothly interpolate floor height in walkthrough
      const floorSpec = GLB_FLOOR_GROUPS[stateRef.current.activeFloor] ?? GLB_FLOOR_GROUPS[0];
      walkState.targetY = floorSpec.baseY + WALKTHROUGH_BOUNDS.eyeHeightOffset;
      if (Math.abs(camera.position.y - walkState.targetY) > 0.01) {
        camera.position.y = stateRef.current.reducedMotion
          ? walkState.targetY
          : THREE.MathUtils.damp(camera.position.y, walkState.targetY, 7, dt);
        moved = true;
      }

      return moved || walkState.dragging;
    }

    function stepCameraTransition(dt: number): boolean {
      if (!transitionActive || stateRef.current.viewMode === 'walkthrough') return false;
      if (stateRef.current.reducedMotion || isSoftwareGl) {
        camera.position.copy(transitionPos);
        controls.target.copy(transitionTarget);
        controls.update();
        transitionActive = false;
        return false;
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, transitionPos.x, 6.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, transitionPos.y, 6.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, transitionPos.z, 6.5, dt);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, transitionTarget.x, 6.5, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, transitionTarget.y, 6.5, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, transitionTarget.z, 6.5, dt);

      const dist =
        camera.position.distanceTo(transitionPos) +
        controls.target.distanceTo(transitionTarget);
      if (dist < 0.08) {
        camera.position.copy(transitionPos);
        controls.target.copy(transitionTarget);
        transitionActive = false;
        return false;
      }
      return true;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastFrameTime) / 1000, 0.08);
        lastFrameTime = now;
        renderDirty = false;

        const explodeMoving = stepExplodedOffsets(dt);
        const camMoving = stepCameraTransition(dt);
        const walkMoving = stepWalkthrough(dt);

        if (stateRef.current.viewMode !== 'walkthrough') {
          controls.update();
        }

        renderer.render(scene, camera);

        const isWalkActive =
          stateRef.current.viewMode === 'walkthrough' &&
          (pressedKeys.size > 0 ||
            walkInputRef.current.forward ||
            walkInputRef.current.backward ||
            walkInputRef.current.left ||
            walkInputRef.current.right ||
            walkMoving);

        const needsAnotherFrame =
          renderDirty || explodeMoving || camMoving || isWalkActive;

        const finishFrame = () => {
          renderBusy = false;
          if (needsAnotherFrame && !disposed) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(finishFrame);
        } else {
          finishFrame();
        }
      });
    }

    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('change', onControlChange);

    // Click-to-pick floor in Orbit/Exploded/Cutaway + Drag-to-look in Walkthrough
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (stateRef.current.viewMode === 'walkthrough') {
        walkState.dragging = true;
        walkState.lastX = e.clientX;
        walkState.lastY = e.clientY;
        renderer.domElement.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.viewMode === 'walkthrough' && walkState.dragging) {
        const dx = e.clientX - walkState.lastX;
        const dy = e.clientY - walkState.lastY;
        walkState.lastX = e.clientX;
        walkState.lastY = e.clientY;
        walkState.yaw -= dx * 0.0045;
        walkState.pitch = THREE.MathUtils.clamp(walkState.pitch - dy * 0.0038, -0.65, 0.65);
        requestRender();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.viewMode === 'walkthrough') {
        walkState.dragging = false;
        return;
      }

      // Only trigger floor pick on clean tap/click (not orbit drag)
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist > 6 || !loadedRoot || !callbacksRef.current.onFloorPicked) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);

      const visibleHits = raycaster
        .intersectObject(loadedRoot, true)
        .filter((h) => {
          let cur: THREE.Object3D | null = h.object;
          while (cur) {
            if (!cur.visible) return false;
            cur = cur.parent;
          }
          return true;
        });

      if (visibleHits.length === 0) return;

      let cur: THREE.Object3D | null = visibleHits[0].object;
      while (cur) {
        const matchedFloor = GLB_FLOOR_GROUPS.find((fg) => fg.glbGroupName === cur?.name);
        if (matchedFloor) {
          callbacksRef.current.onFloorPicked(matchedFloor.floor, matchedFloor.label);
          return;
        }
        if (cur.name === GLB_SITE_GROUP) {
          callbacksRef.current.onFloorPicked(0, 'Site & Campus Forecourt');
          return;
        }
        if (cur.name === GLB_ROOF_GROUP) {
          callbacksRef.current.onFloorPicked(6, 'Roof Terrace & Parapets');
          return;
        }
        cur = cur.parent;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (stateRef.current.viewMode === 'walkthrough') {
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          pressedKeys.add(e.code);
          lastFrameTime = performance.now();
          requestRender();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Responsive ResizeObserver on container
    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    // Expose imperative bridge to React effects
    engineApiRef.current = {
      applySceneState: () => {
        applyFloorAndLayerVisibility();
        lastFrameTime = performance.now();
        requestRender();
      },
      applyTheme: () => {
        const bgHex = stateRef.current.darkMode ? 0x0b192c : 0xe9e4da;
        scene.background = new THREE.Color(bgHex);
        scene.fog = new THREE.Fog(bgHex, 145, 340);
        groundMat.color.setHex(stateRef.current.darkMode ? 0x0d1f36 : 0xdcd6c8);
        hemiLight.intensity = stateRef.current.darkMode ? 0.72 : 0.88;
        sunLight.intensity = stateRef.current.darkMode ? 1.35 : 1.58;
        requestRender();
      },
      animateToPreset: (presetId: CameraPresetId) => {
        const spec = CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];
        transitionPos.set(...spec.position);
        transitionTarget.set(...spec.target);
        transitionActive = true;
        lastFrameTime = performance.now();
        requestRender();
      },
      enterOrUpdateWalkthrough: (floor: number, resetPosition: boolean) => {
        const spec = GLB_FLOOR_GROUPS[floor] ?? GLB_FLOOR_GROUPS[0];
        walkState.targetY = spec.baseY + WALKTHROUGH_BOUNDS.eyeHeightOffset;
        transitionActive = false;
        controls.enabled = false;
        if (resetPosition) {
          // Place user cleanly facing the main building corridor / entrance
          camera.position.set(0, walkState.targetY, floor === 0 ? 27 : 12.5);
          walkState.yaw = 0; // Look toward -Z (into the building)
          walkState.pitch = -0.02;
          _euler.set(walkState.pitch, walkState.yaw, 0, 'YXZ');
          camera.quaternion.setFromEuler(_euler);
        }
        lastFrameTime = performance.now();
        requestRender();
      },
      focusOnFloor: (floor: number, mode: Campus3DViewMode) => {
        const spec = GLB_FLOOR_GROUPS[floor] ?? GLB_FLOOR_GROUPS[0];
        if (mode === 'isolate' || mode === 'cutaway') {
          transitionPos.set(38, spec.centerY + 26, 48);
          transitionTarget.set(0, spec.centerY, 1);
          transitionActive = true;
        } else if (mode === 'exploded') {
          transitionPos.set(66, 42, 86);
          transitionTarget.set(0, 18, 2);
          transitionActive = true;
        }
        lastFrameTime = performance.now();
        requestRender();
      },
      requestRender,
    };

    // Load the exact unmodified campus.glb model
    THREE.Cache.enabled = true;
    const loader = new GLTFLoader();
    loader.load(
      GLB_MODEL_URL,
      (gltf) => {
        if (disposed) return;

        loadedRoot = gltf.scene;
        let meshCount = 0;
        const groupNames: string[] = [];

        loadedRoot.traverse((child) => {
          if (child.name) {
            if (child.name === GLB_SITE_GROUP) {
              siteObject = child;
              groupNames.push(child.name);
            } else if (child.name === GLB_ROOF_GROUP) {
              roofObject = { obj: child, basePosY: child.position.y };
              groupNames.push(child.name);
            } else {
              const flSpec = GLB_FLOOR_GROUPS.find((fg) => fg.glbGroupName === child.name);
              if (flSpec) {
                floorObjects.set(flSpec.floor, { obj: child, basePosY: child.position.y });
                groupNames.push(child.name);
              }
            }

            if (child.name.endsWith('| Walls') || child.name.endsWith('| Windows')) {
              wallMeshes.push(child);
            }
          }

          if ((child as THREE.Mesh).isMesh) {
            meshCount += 1;
            const mesh = child as THREE.Mesh;
            if (!isSoftwareGl) {
              mesh.castShadow = true;
              mesh.receiveShadow = true;
            }
          }
        });

        scene.add(loadedRoot);
        applyFloorAndLayerVisibility();

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        callbacksRef.current.onLoadProgress(100);
        callbacksRef.current.onModelReady({ meshCount, groupNames });

        if (stateRef.current.viewMode === 'walkthrough') {
          engineApiRef.current?.enterOrUpdateWalkthrough(stateRef.current.activeFloor, true);
        } else if (
          stateRef.current.viewMode === 'isolate' ||
          stateRef.current.viewMode === 'cutaway'
        ) {
          engineApiRef.current?.focusOnFloor(
            stateRef.current.activeFloor,
            stateRef.current.viewMode
          );
        } else {
          requestRender();
        }
      },
      (progress) => {
        if (disposed) return;
        if (progress.lengthComputable && progress.total > 0) {
          const pct = Math.min(99, Math.round((progress.loaded / progress.total) * 100));
          callbacksRef.current.onLoadProgress(pct);
        }
      },
      (error) => {
        if (disposed) return;
        const msg = error instanceof Error ? error.message : 'Unable to load /campus.glb.';
        callbacksRef.current.onLoadError(`Failed to load the 3D campus model (${msg}).`);
      }
    );

    // Poll touch walkthrough buttons smoothly while active
    const touchPollId = window.setInterval(() => {
      if (
        !disposed &&
        stateRef.current.viewMode === 'walkthrough' &&
        (walkInputRef.current.forward ||
          walkInputRef.current.backward ||
          walkInputRef.current.left ||
          walkInputRef.current.right)
      ) {
        lastFrameTime = performance.now();
        requestRender();
      }
    }, 50);

    return () => {
      disposed = true;
      window.clearInterval(touchPollId);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();

      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);

      // Dispose all GPU resources cleanly
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (!mat) continue;
            for (const val of Object.values(mat)) {
              if (val && (val as THREE.Texture).isTexture) {
                (val as THREE.Texture).dispose();
              }
            }
            mat.dispose();
          }
        }
      });

      envTarget.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineApiRef.current = null;
    };
  }, [walkInputRef]);

  // Sync viewMode / floor / explode / layer changes without recreating WebGL context
  useEffect(() => {
    const api = engineApiRef.current;
    if (!api) return;

    const modeChanged = prevModeRef.current !== viewMode;
    const floorChanged = prevFloorRef.current !== activeFloor;
    prevModeRef.current = viewMode;
    prevFloorRef.current = activeFloor;

    api.applySceneState();

    if (viewMode === 'walkthrough') {
      api.enterOrUpdateWalkthrough(activeFloor, modeChanged);
    } else if (modeChanged && viewMode === 'exterior') {
      api.animateToPreset('hero');
    } else if (
      (modeChanged || floorChanged) &&
      (viewMode === 'isolate' || viewMode === 'cutaway' || viewMode === 'exploded')
    ) {
      api.focusOnFloor(activeFloor, viewMode);
    }
  }, [viewMode, activeFloor, explodeFactor, layers]);

  // Sync light/dark theme cleanly
  useEffect(() => {
    engineApiRef.current?.applyTheme();
  }, [darkMode]);

  // Trigger explicit camera presets
  useEffect(() => {
    if (cameraRequest) {
      engineApiRef.current?.animateToPreset(cameraRequest.preset);
    }
  }, [cameraRequest]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D architectural model of VPPCOEVA campus"
    />
  );
};
