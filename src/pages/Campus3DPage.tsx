import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Footprints,
  Layers,
  List,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Navigation,
  RotateCcw,
  Scissors,
  X,
} from 'lucide-react';
import { CampusLocation, UserPreferences } from '../types/campus';
import {
  CAMPUS_LOCATIONS,
  FLOOR_DIRECTORY,
  getFloorLabel,
} from '../data/campusLocations';
import { CampusIcon, getCategoryAccentClass } from '../components/icons/CampusIcon';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  Campus3DViewMode,
  GLB_FLOOR_GROUPS,
  LayerVisibilityState,
} from '../components/campus3d/campus3dConfig';
import {
  Campus3DCanvas,
  WalkthroughInputState,
} from '../components/campus3d/Campus3DCanvas';

interface Campus3DPageProps {
  prefs: UserPreferences;
  activeFloor: number;
  onChangeFloor: (floor: number) => void;
  onSelectLocation: (loc: CampusLocation) => void;
  onNavigateToLocation: (loc: CampusLocation) => void;
  onOpen2DMap: (floor: number) => void;
  onOpenExplore: () => void;
}

const VIEW_MODES: Array<{
  id: Campus3DViewMode;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'exterior', label: 'Exterior', icon: <Building2 size={14} /> },
  { id: 'cutaway', label: 'Cutaway', icon: <Scissors size={14} /> },
  { id: 'isolate', label: 'Isolate', icon: <Eye size={14} /> },
  { id: 'exploded', label: 'Exploded', icon: <Layers size={14} /> },
  { id: 'walkthrough', label: 'Walk', icon: <Footprints size={14} /> },
];

export default function Campus3DPage({
  prefs,
  activeFloor,
  onChangeFloor,
  onSelectLocation,
  onNavigateToLocation,
  onOpen2DMap,
  onOpenExplore,
}: Campus3DPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const walkInputRef = useRef<WalkthroughInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const [viewMode, setViewMode] = useState<Campus3DViewMode>('exterior');
  const [explodeFactor, setExplodeFactor] = useState<number>(0.65);
  const [layers, setLayers] = useState<LayerVisibilityState>({
    site: true,
    roof: true,
    walls: true,
  });
  const [cameraRequest, setCameraRequest] = useState<{
    preset: CameraPresetId;
    nonce: number;
  } | null>(null);

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [dockTab, setDockTab] = useState<'floors' | 'camera' | 'layers'>('floors');
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [loadProgress, setLoadProgress] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pickedLabel, setPickedLabel] = useState<string | null>(null);

  const floorMeta = useMemo(
    () => FLOOR_DIRECTORY.find((f) => f.floor === activeFloor) ?? FLOOR_DIRECTORY[0],
    [activeFloor]
  );

  const floorLocations = useMemo(
    () =>
      CAMPUS_LOCATIONS.filter(
        (l) => l.floor === activeFloor && l.verificationStatus === 'verified_blueprint'
      ),
    [activeFloor]
  );

  const triggerPreset = useCallback((preset: CameraPresetId) => {
    setCameraRequest({ preset, nonce: Date.now() });
  }, []);

  const handleResetView = useCallback(() => {
    setViewMode('exterior');
    setExplodeFactor(0.65);
    setLayers({ site: true, roof: true, walls: true });
    setPickedLabel(null);
    triggerPreset('hero');
  }, [triggerPreset]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in some embedded iframe contexts
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts: H toggles dock, R/F climb floors in walkthrough, Escape closes drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && directoryOpen) {
        setDirectoryOpen(false);
      } else if (viewMode === 'walkthrough' && (e.key === 'r' || e.key === 'R')) {
        onChangeFloor(Math.min(6, activeFloor + 1));
      } else if (viewMode === 'walkthrough' && (e.key === 'f' || e.key === 'F')) {
        onChangeFloor(Math.max(0, activeFloor - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeFloor, directoryOpen, onChangeFloor, viewMode]);

  const bindWalkButton = (dir: keyof WalkthroughInputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      walkInputRef.current[dir] = true;
    },
    onPointerUp: () => {
      walkInputRef.current[dir] = false;
    },
    onPointerLeave: () => {
      walkInputRef.current[dir] = false;
    },
    onPointerCancel: () => {
      walkInputRef.current[dir] = false;
    },
  });

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#E9E4DA] dark:bg-[#0B192C] ${
        isFullscreen
          ? 'h-screen rounded-none border-0'
          : 'h-[calc(100vh-7.5rem)] lg:h-[calc(100vh-5.5rem)] min-h-[520px] rounded-2xl border border-[#EAE2D3] dark:border-white/15 shadow-sm'
      }`}
    >
      {/* 3D WebGL Canvas (100% Unobstructed Center) */}
      {!loadError ? (
        <Campus3DCanvas
          viewMode={viewMode}
          activeFloor={activeFloor}
          explodeFactor={explodeFactor}
          layers={layers}
          darkMode={prefs.darkMode}
          reducedMotion={prefs.reducedMotion}
          cameraRequest={cameraRequest}
          walkInputRef={walkInputRef}
          onLoadProgress={setLoadProgress}
          onModelReady={() => setModelReady(true)}
          onLoadError={(msg) => setLoadError(msg)}
          onFloorPicked={(fl, label) => {
            setPickedLabel(label);
            if (fl !== null) {
              onChangeFloor(fl);
            }
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#FAF7F2] dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#581828]/12 text-[#581828] dark:bg-[#581828]/35 dark:text-[#F0B4C2] flex items-center justify-center mx-auto">
              <AlertTriangle size={22} />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display font-semibold text-lg">
                3D View Unavailable on This Device
              </h2>
              <p className="text-xs sm:text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75 leading-relaxed">
                {loadError}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpen2DMap(activeFloor)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C] text-xs font-semibold flex items-center gap-1.5"
              >
                <MapIcon size={14} /> Open 2D Blueprint Map
              </button>
              <button
                type="button"
                onClick={onOpenExplore}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#EAE2D3] dark:border-white/15 text-xs font-semibold flex items-center gap-1.5"
              >
                <Compass size={14} /> Browse Directory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay (Solid Surface — No backdrop-filter over WebGL) */}
      {!modelReady && !loadError && (
        <div className="absolute inset-0 z-20 bg-[#0B192C] text-[#FAF7F2] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-xs w-full space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#183A6D] border border-[#C5A059]/60 flex items-center justify-center mx-auto">
              <Building2 size={24} className="text-[#C5A059]" />
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-lg font-semibold tracking-tight">
                Loading VPPCOEVA 3D Model
              </h1>
              <p className="text-xs text-[#EAE2D3]/75">
                Preparing 7-floor architectural geometry & materials…
              </p>
            </div>
            <div className="w-full h-2 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full bg-[#C5A059] transition-all duration-200"
                style={{ width: `${Math.max(8, loadProgress)}%` }}
              />
            </div>
            <p className="text-[11px] font-medium text-[#C5A059] tabular-nums">
              {loadProgress}%
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Identity & Active Context Readout (No backdrop-filter) */}
      {modelReady && !loadError && (
        <div className="absolute top-3 left-3 z-10 pointer-events-none max-w-[calc(100%-10rem)]">
          <div className="pointer-events-auto inline-flex flex-col px-3.5 py-2.5 rounded-xl bg-[#0B192C]/94 text-[#FAF7F2] border border-[#C5A059]/40 shadow-md">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-xs sm:text-sm tracking-tight leading-none">
                VPPCOEVA 3D Campus
              </span>
              <span className="text-[10px] font-semibold text-[#C5A059] uppercase tracking-wider">
                {viewMode}
              </span>
            </div>
            <p className="text-[11px] text-[#EAE2D3]/80 mt-1 truncate">
              {pickedLabel ??
                (viewMode === 'exterior'
                  ? '7-Floor Architectural Model · Drag to orbit, scroll to zoom'
                  : `${floorMeta.label} · ${floorLocations.length} verified spaces`)}
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Right Action Bar (Directory Drawer, 2D Map, Fullscreen) */}
      {modelReady && !loadError && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDirectoryOpen((v) => !v)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border shadow-md transition-colors ${
              directoryOpen
                ? 'bg-[#C5A059] text-[#0B192C] border-[#C5A059]'
                : 'bg-[#0B192C]/94 text-[#FAF7F2] border-[#C5A059]/35 hover:bg-[#183A6D]'
            }`}
          >
            <List size={14} />
            <span className="hidden sm:inline">
              {floorMeta.shortCode} Rooms ({floorLocations.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpen2DMap(activeFloor)}
            aria-label="Switch to 2D Blueprint Map"
            title="Switch to 2D Blueprint Map"
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0B192C]/94 hover:bg-[#183A6D] text-[#FAF7F2] border border-white/15 text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors"
          >
            <MapIcon size={14} className="text-[#C5A059]" />
            <span className="hidden md:inline">2D Plan</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen 3D view'}
            className="min-w-[38px] min-h-[38px] rounded-xl bg-[#0B192C]/94 hover:bg-[#183A6D] text-[#FAF7F2] border border-white/15 flex items-center justify-center shadow-md transition-colors"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Center Occlusion) */}
      {modelReady && !loadError && (
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(920px,calc(100%-1.5rem))] flex flex-col items-center pointer-events-none"
        >
          {/* Collapse / Expand Handle */}
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="pointer-events-auto mb-1.5 min-h-[30px] px-3.5 py-1 rounded-t-xl rounded-b-lg bg-[#0B192C]/94 hover:bg-[#183A6D] text-[#EAE2D3] border border-[#C5A059]/40 text-[11px] font-semibold flex items-center gap-1.5 shadow-md transition-colors"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp size={13} className="text-[#C5A059]" />
                <span>Show 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronDown size={13} className="text-[#C5A059]" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full rounded-2xl bg-[#0B192C]/95 text-[#FAF7F2] border border-[#C5A059]/40 shadow-xl p-2.5 sm:p-3 space-y-2.5">
              {/* Row 1: View Mode Switcher + Dock Section Tabs + Reset */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {VIEW_MODES.map((m) => {
                    const active = viewMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setViewMode(m.id);
                          setPickedLabel(null);
                          if (m.id === 'isolate' || m.id === 'cutaway') {
                            setDockTab('floors');
                          }
                        }}
                        className={`min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#C5A059] text-[#0B192C]'
                            : 'bg-white/8 text-[#EAE2D3] hover:bg-white/14'
                        }`}
                      >
                        {m.icon}
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  {viewMode !== 'walkthrough' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setDockTab('floors')}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                          dockTab === 'floors'
                            ? 'bg-[#183A6D] text-[#FAF7F2] border border-[#C5A059]/50'
                            : 'text-[#EAE2D3]/75 hover:text-[#FAF7F2]'
                        }`}
                      >
                        Floors
                      </button>
                      <button
                        type="button"
                        onClick={() => setDockTab('camera')}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors ${
                          dockTab === 'camera'
                            ? 'bg-[#183A6D] text-[#FAF7F2] border border-[#C5A059]/50'
                            : 'text-[#EAE2D3]/75 hover:text-[#FAF7F2]'
                        }`}
                      >
                        <Camera size={12} /> Angles
                      </button>
                      <button
                        type="button"
                        onClick={() => setDockTab('layers')}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                          dockTab === 'layers'
                            ? 'bg-[#183A6D] text-[#FAF7F2] border border-[#C5A059]/50'
                            : 'text-[#EAE2D3]/75 hover:text-[#FAF7F2]'
                        }`}
                      >
                        Layers
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset 3D camera and view"
                    title="Reset camera"
                    className="min-w-[32px] min-h-[32px] rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#EAE2D3] ml-1"
                  >
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>

              {/* Row 2: Contextual Controls (Walkthrough OR Explode/Floors/Camera/Layers) */}
              <div className="pt-2 border-t border-white/12">
                {viewMode === 'walkthrough' ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Move forward"
                        {...bindWalkButton('forward')}
                        className="min-w-[38px] min-h-[36px] rounded-lg bg-[#183A6D] active:bg-[#C5A059] active:text-[#0B192C] flex items-center justify-center"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move left"
                        {...bindWalkButton('left')}
                        className="min-w-[38px] min-h-[36px] rounded-lg bg-[#183A6D] active:bg-[#C5A059] active:text-[#0B192C] flex items-center justify-center"
                      >
                        <ArrowLeft size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move backward"
                        {...bindWalkButton('backward')}
                        className="min-w-[38px] min-h-[36px] rounded-lg bg-[#183A6D] active:bg-[#C5A059] active:text-[#0B192C] flex items-center justify-center"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move right"
                        {...bindWalkButton('right')}
                        className="min-w-[38px] min-h-[36px] rounded-lg bg-[#183A6D] active:bg-[#C5A059] active:text-[#0B192C] flex items-center justify-center"
                      >
                        <ArrowRight size={15} />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-[#EAE2D3]/75 hidden sm:inline">
                        Floor:
                      </span>
                      <button
                        type="button"
                        disabled={activeFloor <= 0}
                        onClick={() => onChangeFloor(Math.max(0, activeFloor - 1))}
                        className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/18 disabled:opacity-35 text-xs font-semibold"
                      >
                        Down (F)
                      </button>
                      <span className="px-2 text-xs font-display font-bold text-[#C5A059] tabular-nums">
                        {floorMeta.shortCode}
                      </span>
                      <button
                        type="button"
                        disabled={activeFloor >= 6}
                        onClick={() => onChangeFloor(Math.min(6, activeFloor + 1))}
                        className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/18 disabled:opacity-35 text-xs font-semibold"
                      >
                        Up (R)
                      </button>
                    </div>

                    <p className="text-[11px] text-[#EAE2D3]/70 hidden md:block">
                      WASD / hold arrows to move · Drag or swipe viewport to look
                    </p>
                  </div>
                ) : dockTab === 'camera' ? (
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {CAMERA_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => triggerPreset(preset.id)}
                        className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white/8 hover:bg-[#183A6D] border border-white/10 text-xs font-medium whitespace-nowrap transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                ) : dockTab === 'layers' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { key: 'site', label: 'Site & Forecourt' },
                        { key: 'roof', label: 'Roof & Parapets' },
                        { key: 'walls', label: 'Walls & Glazing' },
                      ] as Array<{ key: keyof LayerVisibilityState; label: string }>
                    ).map((item) => {
                      const on = layers[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setLayers((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            on
                              ? 'bg-[#183A6D] text-[#FAF7F2] border-[#C5A059]/60'
                              : 'bg-white/5 text-[#EAE2D3]/60 border-white/10'
                          }`}
                        >
                          {on ? 'Showing: ' : 'Hidden: '}
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Floor Selector Strip (G through 6) */}
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {GLB_FLOOR_GROUPS.map((fg) => {
                        const active = activeFloor === fg.floor;
                        return (
                          <button
                            key={fg.floor}
                            type="button"
                            onClick={() => {
                              onChangeFloor(fg.floor);
                              setPickedLabel(fg.label);
                              if (viewMode === 'exterior') {
                                setViewMode('cutaway');
                              }
                            }}
                            className={`min-w-[40px] min-h-[34px] px-2.5 rounded-lg font-display font-bold text-xs tabular-nums transition-colors ${
                              active
                                ? 'bg-[#C5A059] text-[#0B192C]'
                                : 'bg-white/8 hover:bg-white/16 text-[#EAE2D3]'
                            }`}
                          >
                            {fg.shortCode}
                          </button>
                        );
                      })}
                    </div>

                    {/* Exploded Separation Slider when in Exploded mode */}
                    {viewMode === 'exploded' ? (
                      <label className="flex items-center gap-2.5 text-xs text-[#EAE2D3] shrink-0">
                        <span className="text-[11px] text-[#EAE2D3]/80">Floor Spacing</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(explodeFactor * 100)}
                          onChange={(e) => setExplodeFactor(Number(e.target.value) / 100)}
                          className="w-28 sm:w-36 accent-[#C5A059]"
                        />
                        <span className="tabular-nums text-[11px] font-semibold text-[#C5A059] w-8">
                          {Math.round(explodeFactor * 100)}%
                        </span>
                      </label>
                    ) : (
                      <span className="text-[11px] text-[#EAE2D3]/75 truncate hidden sm:inline">
                        {floorMeta.label}: {floorMeta.summary}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* On-Demand Verified Floor Directory Slide-Over Drawer (Zero persistent side clutter) */}
      {directoryOpen && (
        <aside
          aria-label={`${floorMeta.label} verified directory`}
          className="absolute top-14 right-3 bottom-24 z-20 w-[min(340px,calc(100%-1.5rem))] rounded-2xl bg-[#FAF7F2] dark:bg-[#0F2138] text-[#0B192C] dark:text-[#FAF7F2] border border-[#EAE2D3] dark:border-white/15 shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3 bg-[#0B192C] text-[#FAF7F2] border-b border-[#C5A059]/40 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display font-semibold text-sm truncate">
                {getFloorLabel(activeFloor)} Directory
              </h2>
              <p className="text-[11px] text-[#EAE2D3]/75 truncate">
                {floorLocations.length} blueprint-verified spaces
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDirectoryOpen(false)}
              aria-label="Close floor directory"
              className="min-w-[34px] min-h-[34px] rounded-lg hover:bg-white/10 flex items-center justify-center"
            >
              <X size={16} />
            </button>
          </div>

          <div className="px-4 py-2.5 bg-[#EAE2D3]/55 dark:bg-white/5 border-b border-[#EAE2D3] dark:border-white/10 text-[11px] text-[#2B303A]/85 dark:text-[#EAE2D3]/80 leading-snug">
            Connected by floor level to VPPCOEVA’s verified directory. Select a space to view details or launch 2D indoor routing.
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#EAE2D3] dark:divide-white/10">
            {floorLocations.map((loc) => (
              <div
                key={loc.id}
                className="p-3.5 flex items-center justify-between gap-2.5 hover:bg-white dark:hover:bg-white/5 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${getCategoryAccentClass(
                      loc.category
                    )}`}
                  >
                    <CampusIcon name={loc.icon} size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums truncate">
                      {loc.roomCode ? `Room ${loc.roomCode} · ` : ''}
                      {loc.wing}
                    </p>
                    <p className="font-display font-semibold text-xs truncate">
                      {loc.name}
                    </p>
                  </div>
                </button>
                {loc.mapNodeId && (
                  <button
                    type="button"
                    onClick={() => onNavigateToLocation(loc)}
                    aria-label={`Route to ${loc.name}`}
                    className="min-w-[34px] min-h-[34px] rounded-lg bg-[#183A6D] hover:bg-[#0B192C] text-[#FAF7F2] flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Navigation size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-[#EAE2D3] dark:border-white/10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpen2DMap(activeFloor)}
              className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C] text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <MapIcon size={13} /> Open 2D Floor Plan
            </button>
            <button
              type="button"
              onClick={onOpenExplore}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#EAE2D3] dark:border-white/15 text-xs font-medium"
            >
              Directory
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
