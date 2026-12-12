import React, { useEffect, useMemo, useState } from 'react';
import {
  Accessibility,
  ArrowUpDown,
  Box,
  Compass,
  Info,
  List,
  Map as MapIcon,
  Navigation,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CalculatedRoute,
  CampusLocation,
  RoutePreference,
  UserPreferences,
} from '../types/campus';
import {
  CAMPUS_LOCATIONS,
  FLOOR_DIRECTORY,
  getFloorLabel,
  getFloorShortCode,
} from '../data/campusLocations';
import { calculateCampusRoute } from '../engine/routeEngine';
import { TranslationStrings } from '../data/translations';
import { InteractiveFloorMap } from '../components/map/InteractiveFloorMap';
import { CampusIcon, getCategoryAccentClass } from '../components/icons/CampusIcon';

interface NavigatePageProps {
  t: TranslationStrings;
  prefs: UserPreferences;
  activeFloor: number;
  startNodeId: string;
  destNodeId: string;
  routePreference: RoutePreference;
  onChangeFloor: (f: number) => void;
  onChangeStart: (nodeId: string) => void;
  onChangeDest: (nodeId: string) => void;
  onChangePreference: (pref: RoutePreference) => void;
  onSelectLocation: (loc: CampusLocation) => void;
  onRouteCalculated: (route: CalculatedRoute) => void;
  onOpen3D?: (floor: number) => void;
}

export const NavigatePage: React.FC<NavigatePageProps> = ({
  t,
  prefs,
  activeFloor,
  startNodeId,
  destNodeId,
  routePreference,
  onChangeFloor,
  onChangeStart,
  onChangeDest,
  onChangePreference,
  onSelectLocation,
  onRouteCalculated,
  onOpen3D,
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  // All routable verified locations
  const routableLocations = useMemo(
    () =>
      CAMPUS_LOCATIONS.filter((l) => Boolean(l.mapNodeId)).sort((a, b) => {
        if ((a.floor ?? 99) !== (b.floor ?? 99)) return (a.floor ?? 99) - (b.floor ?? 99);
        return (a.roomCode ?? a.name).localeCompare(b.roomCode ?? b.name);
      }),
    []
  );

  const floorLocations = useMemo(
    () => CAMPUS_LOCATIONS.filter((l) => l.floor === activeFloor),
    [activeFloor]
  );

  const calculatedRoute = useMemo(() => {
    if (!startNodeId || !destNodeId) return null;
    return calculateCampusRoute(startNodeId, destNodeId, routePreference);
  }, [startNodeId, destNodeId, routePreference]);

  useEffect(() => {
    if (calculatedRoute && calculatedRoute.fromNodeId !== calculatedRoute.toNodeId) {
      onRouteCalculated(calculatedRoute);
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
    };
  }, [calculatedRoute?.fromNodeId, calculatedRoute?.toNodeId, calculatedRoute?.preference, onRouteCalculated]);

  const handleSwapEndpoints = () => {
    const prevStart = startNodeId;
    onChangeStart(destNodeId);
    onChangeDest(prevStart);
  };

  const handleOutdoorGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsMessage('Geolocation is not available in this browser. Please select your starting room manually.');
      return;
    }
    setGpsMessage('Checking outdoor GPS signal…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        // VPPCOEVA Sion approx coordinates: 19.0480, 72.8741
        const dLat = (latitude - 19.048) * 111;
        const dLon = (longitude - 72.8741) * 105;
        const km = Math.hypot(dLat, dLon);
        if (km < 0.8) {
          onChangeStart('n-f0-entrance');
          onChangeFloor(0);
          setGpsMessage(
            `Outdoor GPS detected near VPPCOEVA Sion (±${Math.round(accuracy)} m). Starting point set to Main Entrance (Ground Floor). Adjust manually if you are already inside on an upper floor.`
          );
        } else {
          setGpsMessage(
            `Outdoor GPS reads ~${km.toFixed(1)} km from Sion campus (±${Math.round(accuracy)} m). Indoor positioning is manual—starting point remains set as chosen.`
          );
        }
      },
      () => {
        setGpsMessage(
          'Location permission declined or unavailable. Select your current floor and nearest landmark manually.'
        );
      },
      { timeout: 6000 }
    );
  };

  const handleSpeakDirections = () => {
    if (!calculatedRoute || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const script = [
      `Route from ${calculatedRoute.fromLocationName} to ${calculatedRoute.toLocationName}.`,
      `Estimated distance ${calculatedRoute.totalDistanceMeters} meters, about ${calculatedRoute.estimatedMinutes} minutes.`,
      ...calculatedRoute.steps.map((s) => `Step ${s.index}. ${s.instruction}`),
    ].join(' ');
    const utter = new SpeechSynthesisUtterance(script);
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const selectedDestLoc = CAMPUS_LOCATIONS.find((l) => l.mapNodeId === destNodeId);

  return (
    <div className="space-y-6">
      {/* Page Heading & Map/List Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t.navigate.title}
          </h1>
          <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75 max-w-2xl">
            {t.navigate.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <div className="inline-flex p-1 rounded-xl bg-[#EAE2D3]/65 dark:bg-white/10">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'map'
                  ? 'bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C]'
                  : 'text-[#2B303A] dark:text-[#EAE2D3]'
              }`}
            >
              <MapIcon size={14} /> {t.navigate.mapView}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C]'
                  : 'text-[#2B303A] dark:text-[#EAE2D3]'
              }`}
            >
              <List size={14} /> {t.navigate.listView}
            </button>
          </div>
          {onOpen3D && (
            <button
              type="button"
              onClick={() => onOpen3D(activeFloor)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#183A6D] dark:hover:bg-[#1e4785] text-[#FAF7F2] border border-[#C5A059]/40 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Box size={14} className="text-[#C5A059]" />
              <span>3D View</span>
            </button>
          )}
        </div>
      </div>

      {/* Route Planner Control Bar */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 space-y-4">
        <div className="grid md:grid-cols-11 gap-3 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="route-start"
              className="block text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] mb-1.5"
            >
              A · {t.navigate.fromLabel} (Manual Selection)
            </label>
            <select
              id="route-start"
              value={startNodeId}
              onChange={(e) => {
                onChangeStart(e.target.value);
                const loc = routableLocations.find((l) => l.mapNodeId === e.target.value);
                if (loc && loc.floor !== null) onChangeFloor(loc.floor);
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
            >
              {routableLocations.map((loc) => (
                <option key={loc.id} value={loc.mapNodeId}>
                  [{getFloorShortCode(loc.floor)}] {loc.roomCode ? `${loc.roomCode} · ` : ''}
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwapEndpoints}
              aria-label="Swap starting point and destination"
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[#EAE2D3] dark:border-white/15 hover:bg-[#FAF7F2] dark:hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <ArrowUpDown size={16} />
            </button>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="route-dest"
              className="block text-xs font-semibold text-[#581828] dark:text-[#E5A9B7] mb-1.5"
            >
              B · {t.navigate.toLabel}
            </label>
            <select
              id="route-dest"
              value={destNodeId}
              onChange={(e) => {
                onChangeDest(e.target.value);
                const loc = routableLocations.find((l) => l.mapNodeId === e.target.value);
                if (loc && loc.floor !== null) onChangeFloor(loc.floor);
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
            >
              {routableLocations.map((loc) => (
                <option key={loc.id} value={loc.mapNodeId}>
                  [{getFloorShortCode(loc.floor)}] {loc.roomCode ? `${loc.roomCode} · ` : ''}
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Route Preference Modes + Outdoor GPS */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAE2D3]/80 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'fastest', label: t.navigate.fastest },
                { id: 'step_free', label: t.navigate.stepFree },
                { id: 'lift_accessible', label: t.navigate.liftOnly },
              ] as Array<{ id: RoutePreference; label: string }>
            ).map((mode) => {
              const active = routePreference === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangePreference(mode.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-[#183A6D] text-[#FAF7F2] border-[#183A6D]'
                      : 'bg-[#FAF7F2] dark:bg-white/5 border-[#EAE2D3] dark:border-white/15'
                  }`}
                >
                  {mode.id !== 'fastest' && <Accessibility size={14} />}
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleOutdoorGps}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#EAE2D3] dark:border-white/15 hover:border-[#183A6D] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Compass size={14} className="text-[#183A6D] dark:text-[#C5A059]" />
            <span>{t.navigate.outdoorGpsBtn}</span>
          </button>
        </div>

        {/* Honest Indoor GPS Disclaimer / Feedback */}
        <p className="text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70 flex items-start gap-2">
          <Info size={14} className="text-[#9A6B32] dark:text-[#C5A059] shrink-0 mt-0.5" />
          <span>{gpsMessage ?? t.navigate.indoorDisclaimer}</span>
        </p>
      </section>

      {/* Architectural Floor Directory Selector (Signage-Inspired) */}
      <section aria-label={t.navigate.floorDirectory} className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold tracking-wide text-[#2B303A] dark:text-[#EAE2D3]">
            {t.navigate.floorDirectory} (Ground – 6th Floor)
          </h2>
          {calculatedRoute && calculatedRoute.floorsTraversed.length > 1 && (
            <span className="text-xs text-[#581828] dark:text-[#E5A9B7] font-medium tabular-nums">
              Active route floors:{' '}
              {calculatedRoute.floorsTraversed.map((f) => getFloorShortCode(f)).join(' → ')}
            </span>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {FLOOR_DIRECTORY.map((fl) => {
            const active = activeFloor === fl.floor;
            const onRoute = calculatedRoute?.floorsTraversed.includes(fl.floor);
            return (
              <button
                key={fl.floor}
                type="button"
                onClick={() => onChangeFloor(fl.floor)}
                className={`min-h-[48px] px-2 py-2 rounded-xl border text-center transition-colors flex flex-col items-center justify-center ${
                  active
                    ? 'bg-[#0B192C] text-[#FAF7F2] border-[#C5A059] dark:bg-[#C5A059] dark:text-[#0B192C]'
                    : onRoute
                    ? 'bg-[#581828]/10 border-[#581828]/50 text-[#581828] dark:bg-[#581828]/30 dark:text-[#F0B4C2]'
                    : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/12 hover:border-[#183A6D]'
                }`}
              >
                <span className="font-display font-bold text-sm sm:text-base tabular-nums leading-none">
                  {fl.shortCode}
                </span>
                <span className="text-[10px] opacity-75 mt-1 hidden sm:block truncate max-w-full">
                  {fl.floor === 0 ? 'Ground' : `Floor ${fl.floor}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Blueprint Map (or Floor List) + Turn-by-Turn Signage Instructions */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {viewMode === 'map' ? (
            <InteractiveFloorMap
              floor={activeFloor}
              selectedLocationId={selectedDestLoc?.id}
              activeRoute={calculatedRoute}
              onSelectLocation={onSelectLocation}
              onChangeFloor={onChangeFloor}
            />
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 overflow-hidden">
              <div className="px-5 py-3.5 bg-[#0B192C] text-[#FAF7F2] flex items-center justify-between">
                <span className="font-display font-semibold text-sm">
                  {getFloorLabel(activeFloor)} Directory
                </span>
                <span className="text-xs text-[#C5A059] tabular-nums">
                  {floorLocations.length} verified spaces
                </span>
              </div>
              <div className="divide-y divide-[#EAE2D3] dark:divide-white/10">
                {floorLocations.map((loc) => (
                  <div
                    key={loc.id}
                    className="p-4 flex items-center justify-between gap-3 hover:bg-[#FAF7F2] dark:hover:bg-white/5 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectLocation(loc)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${getCategoryAccentClass(
                          loc.category
                        )}`}
                      >
                        <CampusIcon name={loc.icon} size={19} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums">
                          {loc.roomCode ? `Room ${loc.roomCode} · ` : ''}
                          {loc.wing}
                          {loc.areaSqm ? ` · ${loc.areaSqm} sq.m` : ''}
                        </p>
                        <p className="font-display font-semibold text-sm truncate">{loc.name}</p>
                      </div>
                    </button>
                    {loc.mapNodeId && (
                      <button
                        type="button"
                        onClick={() => onChangeDest(loc.mapNodeId!)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#183A6D] text-[#FAF7F2] text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        Set Dest
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 5 Columns: Signage-Inspired Step-by-Step Wayfinding Panel */}
        <aside className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 overflow-hidden">
          <div className="px-5 py-4 bg-[#0B192C] text-[#FAF7F2] border-b border-[#C5A059]/35 flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-xs uppercase tracking-wider text-[#C5A059]">
                {t.navigate.routeSteps}
              </p>
              {calculatedRoute ? (
                <p className="text-sm font-semibold mt-0.5 tabular-nums">
                  ~{calculatedRoute.totalDistanceMeters} m · ~{calculatedRoute.estimatedMinutes} min
                  <span className="text-[#EAE2D3]/70 font-normal">
                    {' '}
                    · {calculatedRoute.isAccessible ? 'Step-Free' : 'Includes Stairs'}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-[#EAE2D3]/80 mt-0.5">No route calculated</p>
              )}
            </div>

            {calculatedRoute && (
              <button
                type="button"
                onClick={handleSpeakDirections}
                aria-label={speaking ? 'Stop voice directions' : 'Read route aloud'}
                title={prefs.voiceAssistance ? 'Voice Assistance Active' : 'Read Route Aloud'}
                className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors ${
                  speaking
                    ? 'bg-[#C5A059] text-[#0B192C]'
                    : 'bg-white/10 hover:bg-white/20 text-[#FAF7F2]'
                }`}
              >
                {speaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            )}
          </div>

          {!calculatedRoute ? (
            <div className="p-6 text-center space-y-2">
              <p className="font-display font-semibold text-sm">
                Route unavailable for this preference
              </p>
              <p className="text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/75">
                Check that both start and destination are blueprint-verified rooms, or switch route preference.
              </p>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/75 pb-3 border-b border-[#EAE2D3] dark:border-white/10">
                <span className="truncate font-medium">
                  {calculatedRoute.fromLocationName} → {calculatedRoute.toLocationName}
                </span>
              </div>

              <ol className="space-y-3">
                {calculatedRoute.steps.map((step) => {
                  const isCurrentFloor = step.floor === activeFloor;
                  return (
                    <li key={step.index}>
                      <button
                        type="button"
                        onClick={() => onChangeFloor(step.toFloor)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                          isCurrentFloor
                            ? 'bg-[#FAF7F2] dark:bg-white/8 border-[#C5A059]/60'
                            : 'bg-white dark:bg-[#081220]/40 border-[#EAE2D3]/80 dark:border-white/10 hover:border-[#183A6D]'
                        }`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-[#0B192C] dark:bg-[#183A6D] text-[#FAF7F2] font-display font-bold text-xs flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                          {step.index}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-[11px] font-semibold tracking-wider text-[#183A6D] dark:text-[#C5A059] tabular-nums">
                              {step.signageCode}
                            </span>
                            {step.distanceMeters > 0 && (
                              <span className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60 tabular-nums">
                                ~{step.distanceMeters} m
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#0B192C] dark:text-[#FAF7F2] leading-snug">
                            {step.instruction}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <p className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60 pt-2 border-t border-[#EAE2D3] dark:border-white/10 flex items-center gap-1.5">
                <Navigation size={12} className="shrink-0" />
                <span>
                  Distances and walk times are schematic estimates from the 7-floor architectural graph.
                </span>
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
