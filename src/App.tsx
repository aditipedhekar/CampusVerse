/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ErrorInfo, lazy, ReactNode, Suspense, useCallback, useEffect, useState } from 'react';
import {
  AppSection,
  CalculatedRoute,
  CampusLocation,
  RecentRouteRecord,
  RoutePreference,
  ServiceTicket,
  UserPreferences,
} from './types/campus';
import { TRANSLATIONS } from './data/translations';
import { getNodeById } from './data/campusGraph';
import { DEFAULT_PREFERENCES, localCampusStore } from './services/storageService';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { AppShell } from './components/layout/AppShell';
import { LocationDetailModal } from './components/common/LocationDetailModal';
import { OrbiAssistantDrawer } from './components/orbi/OrbiAssistantDrawer';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { NavigatePage } from './pages/NavigatePage';
import { CampusLifePage } from './pages/CampusLifePage';
import { StudentServicesPage } from './pages/StudentServicesPage';
import { ProfilePage } from './pages/ProfilePage';

const Campus3DPage = lazy(() => import('./pages/Campus3DPage'));

class Campus3DErrorBoundary extends Component<
  { children: ReactNode; onFallback2D: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Campus3D] Viewer error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] rounded-2xl bg-[#0B192C] text-[#FAF7F2] border border-[#C5A059]/30 p-8 flex flex-col items-center justify-center text-center gap-4">
          <p className="font-display text-lg font-semibold">
            3D Campus Viewer could not initialize
          </p>
          <p className="text-xs text-[#EAE2D3]/75 max-w-md">
            Your browser or GPU context interrupted the 3D scene. You can retry loading the model or switch to the 2D Architectural Blueprint Map.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C5A059] text-[#0B192C] text-xs font-semibold"
            >
              Retry 3D View
            </button>
            <button
              type="button"
              onClick={this.props.onFallback2D}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[#FAF7F2] text-xs font-semibold"
            >
              Open 2D Blueprint Map
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() =>
    localCampusStore.getPreferences()
  );
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [exploreTabOverride, setExploreTabOverride] = useState<string | undefined>(
    undefined
  );

  // Persisted campus companion collections
  const [savedLocations, setSavedLocations] = useState<string[]>(() =>
    localCampusStore.getSavedLocations()
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    localCampusStore.getRecentSearches()
  );
  const [recentRoutes, setRecentRoutes] = useState<RecentRouteRecord[]>(() =>
    localCampusStore.getRecentRoutes()
  );
  const [registeredEvents, setRegisteredEvents] = useState<string[]>(() =>
    localCampusStore.getRegisteredEvents()
  );
  const [joinedClubs, setJoinedClubs] = useState<string[]>(() =>
    localCampusStore.getJoinedClubs()
  );
  const [exploredQuests, setExploredQuests] = useState<string[]>(() =>
    localCampusStore.getExploredQuests()
  );
  const [tickets, setTickets] = useState<ServiceTicket[]>(() =>
    localCampusStore.getTickets()
  );

  // Navigation & map state
  const [activeFloor, setActiveFloor] = useState<number>(0);
  const [startNodeId, setStartNodeId] = useState<string>('n-f0-entrance');
  const [destNodeId, setDestNodeId] = useState<string>('n-f1-113');
  const [routePreference, setRoutePreference] = useState<RoutePreference>(
    prefs.defaultRoutePreference
  );

  // Modals & ORBI drawer
  const [selectedLocation, setSelectedLocation] = useState<CampusLocation | null>(
    null
  );
  const [orbiOpen, setOrbiOpen] = useState(false);
  const [orbiInitialPrompt, setOrbiInitialPrompt] = useState<string | undefined>(
    undefined
  );

  // Real online/offline connectivity tracking
  const [browserOffline, setBrowserOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const isOffline = browserOffline || prefs.simulateOffline;

  // Apply Dark Mode, Text Size, High Contrast, Reduced Motion, and Language to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', prefs.darkMode);
    root.setAttribute('data-text-size', prefs.textSize);
    root.setAttribute('data-contrast', prefs.highContrast ? 'high' : 'normal');
    root.setAttribute('data-reduced-motion', String(prefs.reducedMotion));
    root.setAttribute('lang', prefs.language);
    localCampusStore.savePreferences(prefs);
  }, [prefs]);

  const handleUpdatePrefs = (next: UserPreferences) => {
    setPrefs(next);
    if (next.defaultRoutePreference !== prefs.defaultRoutePreference) {
      setRoutePreference(next.defaultRoutePreference);
    }
  };

  const handleSelectSection = (section: AppSection, exploreFilter?: string) => {
    setExploreTabOverride(exploreFilter);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: prefs.reducedMotion ? 'auto' : 'smooth' });
  };

  const handleToggleSaveLocation = (locationId: string) => {
    setSavedLocations((prev) => {
      const next = prev.includes(locationId)
        ? prev.filter((id) => id !== locationId)
        : [locationId, ...prev];
      localCampusStore.saveSavedLocations(next);
      return next;
    });
  };

  const handleAddRecentSearch = (term: string) => {
    setRecentSearches((prev) => {
      const next = [term, ...prev.filter((item) => item !== term)].slice(0, 8);
      localCampusStore.saveRecentSearches(next);
      return next;
    });
  };

  const handleNavigateToLocation = (
    loc: CampusLocation,
    overridePref?: RoutePreference
  ) => {
    if (!loc.mapNodeId) {
      setSelectedLocation(loc);
      return;
    }
    setDestNodeId(loc.mapNodeId);
    if (overridePref) {
      setRoutePreference(overridePref);
    }
    if (loc.floor !== null) {
      setActiveFloor(loc.floor);
    }
    setActiveSection('navigate');
    window.scrollTo({ top: 0, behavior: prefs.reducedMotion ? 'auto' : 'smooth' });
  };

  const handleRouteCalculated = useCallback((route: CalculatedRoute) => {
    setRecentRoutes((prev) => {
      const exists = prev[0];
      if (
        exists &&
        exists.fromNodeId === route.fromNodeId &&
        exists.toNodeId === route.toNodeId &&
        exists.preference === route.preference
      ) {
        return prev;
      }
      const record: RecentRouteRecord = {
        id: `rr-${Date.now()}`,
        fromName: route.fromLocationName,
        toName: route.toLocationName,
        fromNodeId: route.fromNodeId,
        toNodeId: route.toNodeId,
        preference: route.preference,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      const next = [
        record,
        ...prev.filter(
          (r) =>
            !(
              r.fromNodeId === record.fromNodeId &&
              r.toNodeId === record.toNodeId
            )
        ),
      ].slice(0, 6);
      localCampusStore.saveRecentRoutes(next);
      return next;
    });
  }, []);

  const handleReplayRoute = (record: RecentRouteRecord) => {
    setStartNodeId(record.fromNodeId);
    setDestNodeId(record.toNodeId);
    setRoutePreference(record.preference);
    const startNode = getNodeById(record.fromNodeId);
    if (startNode) setActiveFloor(startNode.floor);
    setActiveSection('navigate');
  };

  const handleToggleRegisterEvent = (eventId: string) => {
    setRegisteredEvents((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      localCampusStore.saveRegisteredEvents(next);
      return next;
    });
  };

  const handleToggleJoinClub = (clubId: string) => {
    setJoinedClubs((prev) => {
      const next = prev.includes(clubId)
        ? prev.filter((id) => id !== clubId)
        : [...prev, clubId];
      localCampusStore.saveJoinedClubs(next);
      return next;
    });
  };

  const handleCheckInQuest = (questId: string) => {
    setExploredQuests((prev) => {
      if (prev.includes(questId)) return prev;
      const next = [...prev, questId];
      localCampusStore.saveExploredQuests(next);
      return next;
    });
  };

  const handleSubmitTicket = (
    draft: Omit<ServiceTicket, 'id' | 'createdAt' | 'status'>
  ) => {
    const newTicket: ServiceTicket = {
      ...draft,
      id: `tk-${Date.now()}`,
      createdAt: new Date().toLocaleDateString([], {
        day: '2-digit',
        month: 'short',
      }),
      status: 'Submitted (Local Prototype)',
    };
    setTickets((prev) => {
      const next = [newTicket, ...prev];
      localCampusStore.saveTickets(next);
      return next;
    });
  };

  const handleResetAllData = () => {
    localCampusStore.clearAll();
    setPrefs({ ...DEFAULT_PREFERENCES, onboardingCompleted: false });
    setSavedLocations(localCampusStore.getSavedLocations());
    setRecentSearches(localCampusStore.getRecentSearches());
    setRecentRoutes(localCampusStore.getRecentRoutes());
    setRegisteredEvents(localCampusStore.getRegisteredEvents());
    setJoinedClubs(localCampusStore.getJoinedClubs());
    setExploredQuests(localCampusStore.getExploredQuests());
    setTickets([]);
    setActiveSection('home');
  };

  const t = TRANSLATIONS[prefs.language] ?? TRANSLATIONS.en;

  if (!prefs.onboardingCompleted) {
    return (
      <OnboardingFlow
        initialPrefs={prefs}
        onComplete={(updated) => {
          handleUpdatePrefs(updated);
          setRoutePreference(updated.defaultRoutePreference);
        }}
        onSkip={() => {
          handleUpdatePrefs({ ...prefs, onboardingCompleted: true });
        }}
      />
    );
  }

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onSelectSection={(sec) => handleSelectSection(sec)}
        onOpenOrbi={(prompt) => {
          setOrbiInitialPrompt(prompt);
          setOrbiOpen(true);
        }}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        prefs={prefs}
        t={t}
        isOffline={isOffline}
      >
        {activeSection === 'home' && (
          <HomePage
            prefs={prefs}
            t={t}
            savedLocationIds={savedLocations}
            recentSearches={recentSearches}
            recentRoutes={recentRoutes}
            onAddRecentSearch={handleAddRecentSearch}
            onSelectSection={handleSelectSection}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            onNavigateToLocation={(loc) => handleNavigateToLocation(loc)}
            onReplayRoute={handleReplayRoute}
            onOpenOrbi={(prompt) => {
              setOrbiInitialPrompt(prompt);
              setOrbiOpen(true);
            }}
          />
        )}

        {activeSection === 'explore' && (
          <ExplorePage
            t={t}
            initialTab={exploreTabOverride}
            savedLocationIds={savedLocations}
            onToggleSave={handleToggleSaveLocation}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            onNavigateToLocation={(loc) => handleNavigateToLocation(loc)}
            onOpenFloorMap={(floor) => {
              setActiveFloor(floor);
              setActiveSection('navigate');
            }}
            onOpen3D={() => handleSelectSection('campus_3d')}
          />
        )}

        {activeSection === 'navigate' && (
          <NavigatePage
            t={t}
            prefs={prefs}
            activeFloor={activeFloor}
            startNodeId={startNodeId}
            destNodeId={destNodeId}
            routePreference={routePreference}
            onChangeFloor={setActiveFloor}
            onChangeStart={setStartNodeId}
            onChangeDest={setDestNodeId}
            onChangePreference={setRoutePreference}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            onRouteCalculated={handleRouteCalculated}
            onOpen3D={(floor) => {
              setActiveFloor(floor);
              handleSelectSection('campus_3d');
            }}
          />
        )}

        {activeSection === 'campus_3d' && (
          <Campus3DErrorBoundary onFallback2D={() => handleSelectSection('navigate')}>
            <Suspense
              fallback={
                <div className="h-[calc(100dvh-10rem)] lg:h-[calc(100dvh-6.25rem)] min-h-[460px] rounded-2xl bg-[#0B192C] text-[#FAF7F2] border border-[#C5A059]/30 flex flex-col items-center justify-center gap-3">
                  <div className="w-9 h-9 rounded-full border-2 border-[#C5A059]/30 border-t-[#C5A059] animate-spin" />
                  <p className="font-display text-sm font-semibold">
                    Preparing 3D Campus Model…
                  </p>
                  <p className="text-xs text-[#EAE2D3]/65">
                    Loading Three.js viewport and VPPCOEVA campus geometry
                  </p>
                </div>
              }
            >
              <Campus3DPage
                prefs={prefs}
                activeFloor={activeFloor}
                onChangeFloor={setActiveFloor}
                onSelectLocation={(loc) => setSelectedLocation(loc)}
                onNavigateToLocation={(loc) => handleNavigateToLocation(loc)}
                onOpen2DMap={(floor) => {
                  setActiveFloor(floor);
                  handleSelectSection('navigate');
                }}
                onOpenExplore={() => handleSelectSection('explore')}
              />
            </Suspense>
          </Campus3DErrorBoundary>
        )}

        {activeSection === 'campus_life' && (
          <CampusLifePage
            t={t}
            prefs={prefs}
            registeredEvents={registeredEvents}
            joinedClubs={joinedClubs}
            exploredQuests={exploredQuests}
            onToggleRegisterEvent={handleToggleRegisterEvent}
            onToggleJoinClub={handleToggleJoinClub}
            onCheckInQuest={handleCheckInQuest}
            onNavigateToLocation={(loc) => handleNavigateToLocation(loc)}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
          />
        )}

        {activeSection === 'services' && (
          <StudentServicesPage
            prefs={prefs}
            tickets={tickets}
            onSubmitTicket={handleSubmitTicket}
            onNavigateToLocation={(loc) => handleNavigateToLocation(loc)}
          />
        )}

        {activeSection === 'profile' && (
          <ProfilePage
            prefs={prefs}
            t={t}
            isOffline={isOffline}
            savedLocationIds={savedLocations}
            recentRoutes={recentRoutes}
            onUpdatePrefs={handleUpdatePrefs}
            onToggleSaveLocation={handleToggleSaveLocation}
            onNavigateToLocation={(loc) => handleNavigateToLocation(loc)}
            onReplayRoute={handleReplayRoute}
            onReplayOnboarding={() =>
              handleUpdatePrefs({ ...prefs, onboardingCompleted: false })
            }
            onResetAllData={handleResetAllData}
          />
        )}
      </AppShell>

      <LocationDetailModal
        location={selectedLocation}
        isSaved={selectedLocation ? savedLocations.includes(selectedLocation.id) : false}
        exploredQuests={exploredQuests}
        onClose={() => setSelectedLocation(null)}
        onToggleSave={handleToggleSaveLocation}
        onNavigateTo={(loc) => handleNavigateToLocation(loc)}
        onCheckInQuest={handleCheckInQuest}
      />

      <OrbiAssistantDrawer
        open={orbiOpen}
        initialPrompt={orbiInitialPrompt}
        prefs={prefs}
        t={t}
        isOffline={isOffline}
        onClose={() => setOrbiOpen(false)}
        onConsumeInitialPrompt={() => setOrbiInitialPrompt(undefined)}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        onStartRoute={(loc, pref) => handleNavigateToLocation(loc, pref)}
      />
    </>
  );
}
