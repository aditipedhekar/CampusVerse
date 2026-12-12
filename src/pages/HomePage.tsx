import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Box,
  ChevronRight,
  Clock,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  AppSection,
  CampusEvent,
  CampusLocation,
  Department,
  RecentRouteRecord,
  UserPreferences,
} from '../types/campus';
import { CAMPUS_LOCATIONS, getFloorLabel, getFloorShortCode } from '../data/campusLocations';
import { DEPARTMENTS, MASTER_INSTITUTION } from '../data/departments';
import { CAMPUS_EVENTS, CAMPUS_NOTICES } from '../data/campusLife';
import { TranslationStrings } from '../data/translations';
import { CampusIcon, getCategoryAccentClass, OrbiMark } from '../components/icons/CampusIcon';
import { InstitutionalLogo } from '../components/common/InstitutionalLogo';

interface HomePageProps {
  prefs: UserPreferences;
  t: TranslationStrings;
  savedLocationIds: string[];
  recentSearches: string[];
  recentRoutes: RecentRouteRecord[];
  onAddRecentSearch: (q: string) => void;
  onSelectSection: (section: AppSection, exploreFilter?: string) => void;
  onSelectLocation: (loc: CampusLocation) => void;
  onNavigateToLocation: (loc: CampusLocation) => void;
  onReplayRoute: (record: RecentRouteRecord) => void;
  onOpenOrbi: (prompt?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  prefs,
  t,
  savedLocationIds,
  recentSearches,
  recentRoutes,
  onAddRecentSearch,
  onSelectSection,
  onSelectLocation,
  onNavigateToLocation,
  onReplayRoute,
  onOpenOrbi,
}) => {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const userDept: Department | undefined = DEPARTMENTS.find(
    (d) => d.id === prefs.departmentId
  );

  const greeting =
    prefs.role === 'faculty'
      ? t.home.greetingFaculty
      : prefs.role === 'visitor'
      ? t.home.greetingVisitor
      : t.home.greetingStudent;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { locations: [], departments: [], events: [] };

    const locations = CAMPUS_LOCATIONS.filter((l) => {
      const text = `${l.name} ${l.roomCode ?? ''} ${l.subcategory} ${l.wing} ${l.description}`.toLowerCase();
      return text.includes(q);
    }).slice(0, 6);

    const departments = DEPARTMENTS.filter((d) =>
      `${d.name} ${d.code} ${d.shortName} ${d.faculty}`.toLowerCase().includes(q)
    ).slice(0, 3);

    const events = CAMPUS_EVENTS.filter((e) =>
      `${e.title} ${e.category} ${e.venueName} ${e.organizer}`.toLowerCase().includes(q)
    ).slice(0, 3);

    return { locations, departments, events };
  }, [query]);

  const hasSearchQuery = query.trim().length > 0;
  const totalMatches =
    searchResults.locations.length +
    searchResults.departments.length +
    searchResults.events.length;

  const popularDestinations = useMemo(
    () => CAMPUS_LOCATIONS.filter((l) => l.popular && l.id !== 'main-entrance').slice(0, 6),
    []
  );

  const savedLocations = useMemo(
    () =>
      savedLocationIds
        .map((id) => CAMPUS_LOCATIONS.find((l) => l.id === id))
        .filter((l): l is CampusLocation => Boolean(l)),
    [savedLocationIds]
  );

  const quickActions = [
    {
      id: 'find-room',
      label: t.home.findRoom,
      sub: 'Rooms & Labs',
      icon: 'location',
      onClick: () => onSelectSection('explore', 'academic'),
    },
    {
      id: 'campus-map',
      label: t.home.campusMap,
      sub: 'Interactive 2D Plan',
      icon: 'map',
      onClick: () => onSelectSection('navigate'),
    },
    {
      id: 'directory',
      label: t.home.directory,
      sub: '12 Departments',
      icon: 'building',
      onClick: () => onSelectSection('explore', 'departments'),
    },
    {
      id: 'events',
      label: t.home.events,
      sub: `${CAMPUS_EVENTS.length} Activities`,
      icon: 'events',
      onClick: () => onSelectSection('campus_life'),
    },
    {
      id: 'services',
      label: t.home.studentServices,
      sub: 'ID, Exams, Helpdesk',
      icon: 'exam_dept',
      onClick: () => onSelectSection('services'),
    },
    {
      id: 'orbi',
      label: t.home.askOrbi,
      sub: 'Instant Guidance',
      icon: 'navigation',
      onClick: () => onOpenOrbi(),
    },
  ];

  const handleSelectSearchLocation = (loc: CampusLocation) => {
    onAddRecentSearch(loc.roomCode ? `${loc.name} (${loc.roomCode})` : loc.name);
    setQuery('');
    setSearchFocused(false);
    onSelectLocation(loc);
  };

  return (
    <div className="space-y-8">
      {/* Hero Greeting & Search */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#9A6B32] dark:text-[#C5A059]">
              {MASTER_INSTITUTION.fullName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              {greeting}, {prefs.displayName}
            </h1>
            <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75">
              {userDept ? `${userDept.shortName}` : 'Campus Explorer'}
              {prefs.role === 'student' && prefs.academicYear !== 'N/A'
                ? ` · ${prefs.academicYear}`
                : ''}
              <span aria-hidden="true"> · </span>
              <span>Sion, Mumbai</span>
            </p>
          </div>

          {userDept && (
            <button
              type="button"
              onClick={() => onSelectSection('explore', 'departments')}
              className="self-start md:self-auto flex items-center gap-3 p-2.5 pr-4 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 hover:border-[#C5A059] transition-colors text-left"
            >
              <InstitutionalLogo src={userDept.logoPath} alt={userDept.name} size="sm" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                  Your Department
                </p>
                <p className="font-display font-semibold text-sm truncate max-w-[180px]">
                  {userDept.code} · {userDept.shortName}
                </p>
              </div>
            </button>
          )}
        </div>

        {/* Main Universal Campus Search */}
        <div className="relative" ref={searchBoxRef}>
          <div className="relative flex items-center">
            <Search
              size={19}
              className="absolute left-4 text-[#183A6D] dark:text-[#C5A059] pointer-events-none"
            />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.home.searchPlaceholder}
              aria-label="Search campus rooms, departments, facilities, and events"
              className="w-full min-h-[52px] pl-12 pr-12 py-3.5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 focus:border-[#183A6D] dark:focus:border-[#C5A059] shadow-sm text-sm sm:text-base placeholder:text-[#2B303A]/50 dark:placeholder:text-[#EAE2D3]/45"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#EAE2D3]/60 dark:hover:bg-white/10"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {(hasSearchQuery || (searchFocused && recentSearches.length > 0)) && (
            <div className="mt-2 bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 rounded-2xl shadow-xl overflow-hidden">
              {!hasSearchQuery ? (
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                      Recent Searches
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchFocused(false)}
                      className="text-xs text-[#183A6D] dark:text-[#C5A059] hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setQuery(item)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-white/5 border border-[#EAE2D3] dark:border-white/10 text-xs font-medium hover:border-[#183A6D] transition-colors flex items-center gap-1.5"
                      >
                        <Clock size={12} className="text-[#9A6B32]" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : totalMatches === 0 ? (
                <div className="p-6 text-center space-y-2">
                  <p className="text-sm font-medium">No verified campus entries match "{query}".</p>
                  <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                    Try searching a room number (113, 215, 003, 006-B), department (CE, BFA, VPPLC), or ask ORBI.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenOrbi(`Where is ${query}?`);
                      setSearchFocused(false);
                    }}
                    className="mt-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#0B192C] text-[#FAF7F2] text-xs font-semibold"
                  >
                    Ask ORBI about "{query}"
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#EAE2D3] dark:divide-white/10 max-h-96 overflow-y-auto">
                  {searchResults.locations.map((loc) => (
                    <div
                      key={loc.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF7F2] dark:hover:bg-white/5 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectSearchLocation(loc)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left"
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${getCategoryAccentClass(
                            loc.category
                          )}`}
                        >
                          <CampusIcon name={loc.icon} size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{loc.name}</p>
                          <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70 truncate tabular-nums">
                            {loc.roomCode ? `Room ${loc.roomCode} · ` : ''}
                            {getFloorLabel(loc.floor)} · {loc.wing}
                          </p>
                        </div>
                      </button>
                      {loc.mapNodeId && (
                        <button
                          type="button"
                          onClick={() => {
                            onAddRecentSearch(loc.name);
                            setQuery('');
                            setSearchFocused(false);
                            onNavigateToLocation(loc);
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#183A6D] text-[#FAF7F2] text-xs font-medium whitespace-nowrap shrink-0"
                        >
                          Route
                        </button>
                      )}
                    </div>
                  ))}

                  {searchResults.departments.map((dept) => (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => {
                        onAddRecentSearch(dept.name);
                        setQuery('');
                        setSearchFocused(false);
                        onSelectSection('explore', 'departments');
                      }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#FAF7F2] dark:hover:bg-white/5 transition-colors"
                    >
                      <InstitutionalLogo src={dept.logoPath} alt={dept.name} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{dept.name}</p>
                        <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                          Department · {dept.faculty}
                        </p>
                      </div>
                      <ChevronRight size={16} className="text-[#2B303A]/40" />
                    </button>
                  ))}

                  {searchResults.events.map((evt: CampusEvent) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => {
                        onAddRecentSearch(evt.title);
                        setQuery('');
                        setSearchFocused(false);
                        onSelectSection('campus_life');
                      }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#FAF7F2] dark:hover:bg-white/5 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#581828]/10 text-[#581828] dark:bg-[#581828]/30 dark:text-[#F0B4C2] flex items-center justify-center shrink-0">
                        <CampusIcon name="events" size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{evt.title}</p>
                        <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70 truncate">
                          Event · {evt.date} · {evt.venueName}
                        </p>
                      </div>
                      <ChevronRight size={16} className="text-[#2B303A]/40" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section aria-labelledby="quick-actions-heading" className="space-y-3.5">
        <h2
          id="quick-actions-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          {t.home.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className="p-4 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 hover:border-[#183A6D] dark:hover:border-[#C5A059] text-left flex flex-col justify-between min-h-[108px] transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-white/8 text-[#183A6D] dark:text-[#C5A059] flex items-center justify-center group-hover:bg-[#0B192C] group-hover:text-[#FAF7F2] dark:group-hover:bg-[#C5A059] dark:group-hover:text-[#0B192C] transition-colors">
                <CampusIcon name={act.icon} size={20} />
              </div>
              <div className="mt-3">
                <p className="font-display font-semibold text-sm leading-tight">{act.label}</p>
                <p className="text-[11px] text-[#2B303A]/70 dark:text-[#EAE2D3]/65 mt-0.5 truncate">
                  {act.sub}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive 3D Campus Model Feature Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B192C] dark:bg-[#183A6D] text-[#C5A059] border border-[#C5A059]/35 flex items-center justify-center shrink-0">
            <Box size={24} strokeWidth={1.85} />
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B32] dark:text-[#C5A059]">
              Interactive 3D Architectural Model
            </p>
            <h2 className="font-display text-lg sm:text-xl font-semibold leading-snug">
              Explore VPPCOEVA Campus in 3D
            </h2>
            <p className="text-xs sm:text-sm text-[#2B303A]/75 dark:text-[#EAE2D3]/75 max-w-xl">
              Inspect all 7 floors from Ground to Roof with interactive floor cutaway, exploded stack, layer toggles, and first-person campus walkthrough.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectSection('campus_3d')}
          className="self-start sm:self-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:hover:bg-[#d5b36d] text-[#FAF7F2] dark:text-[#0B192C] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Open 3D Campus</span>
          <ArrowRight size={16} />
        </button>
      </section>

      {/* ORBI Intelligent Assistant Preview Panel */}
      <section className="rounded-2xl bg-[#0B192C] text-[#FAF7F2] p-5 sm:p-6 border border-[#C5A059]/35">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#183A6D] border border-[#C5A059]/40 flex items-center justify-center shrink-0">
              <OrbiMark size={28} />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold leading-snug">
                {t.home.orbiBannerTitle}
              </h2>
              <p className="text-sm text-[#EAE2D3]/80 max-w-xl">{t.home.orbiBannerSub}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenOrbi()}
            className="self-start lg:self-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#d5b36d] text-[#0B192C] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.home.orbiCta}</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-white/12 flex flex-wrap gap-2">
          {[
            'Where is the Central Library?',
            'How do I reach Placement Cell using a lift?',
            'Where is the Examination Section?',
            'What events are happening?',
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onOpenOrbi(prompt)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/12 text-xs text-[#FAF7F2] transition-colors text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Editorial Content Split */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Popular Verified Destinations & Campus Events */}
        <div className="lg:col-span-7 space-y-6">
          {/* Popular Verified Destinations */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                Popular Verified Destinations
              </h2>
              <button
                type="button"
                onClick={() => onSelectSection('explore')}
                className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline"
              >
                Explore all →
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {popularDestinations.map((loc) => (
                <div
                  key={loc.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectLocation(loc)}
                    className="text-left flex items-start gap-3"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${getCategoryAccentClass(
                        loc.category
                      )}`}
                    >
                      <CampusIcon name={loc.icon} size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums">
                        {getFloorShortCode(loc.floor)}
                        {loc.roomCode ? ` · Room ${loc.roomCode}` : ''} · {loc.wing}
                      </p>
                      <h3 className="font-display font-semibold text-sm leading-snug mt-0.5 line-clamp-2">
                        {loc.name}
                      </h3>
                    </div>
                  </button>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#EAE2D3]/70 dark:border-white/10">
                    <span className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60 tabular-nums">
                      {loc.hours ?? 'Campus hours'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateToLocation(loc)}
                      className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline flex items-center gap-1"
                    >
                      <Navigation size={12} /> Directions
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Upcoming Campus Highlights */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                {t.home.highlightsTitle}
              </h2>
              <button
                type="button"
                onClick={() => onSelectSection('campus_life')}
                className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline"
              >
                All events →
              </button>
            </div>

            <div className="divide-y divide-[#EAE2D3] dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 overflow-hidden">
              {CAMPUS_EVENTS.slice(0, 3).map((evt) => (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => onSelectSection('campus_life')}
                  className="w-full p-4 text-left hover:bg-[#FAF7F2] dark:hover:bg-white/5 transition-colors flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[#581828] dark:text-[#E5A9B7] font-medium">
                      {evt.category} · {evt.date} · {evt.time}
                    </p>
                    <h3 className="font-display font-semibold text-sm sm:text-base leading-snug">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70 truncate">
                      {evt.venueName}
                    </p>
                  </div>
                  <ChevronRight size={17} className="text-[#2B303A]/40 shrink-0 mt-1" />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5 Columns: Personal Saved Places, Recent Routes & Key Announcements */}
        <div className="lg:col-span-5 space-y-6">
          {/* Saved Places */}
          <section className="rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold flex items-center gap-2">
                <Bookmark size={16} className="text-[#C5A059]" />
                <span>{t.home.savedPlaces}</span>
              </h2>
              <span className="text-xs text-[#2B303A]/65 dark:text-[#EAE2D3]/60 tabular-nums">
                {savedLocations.length} saved
              </span>
            </div>

            {savedLocations.length === 0 ? (
              <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70 py-3">
                Bookmark classrooms, libraries, or offices in Explore to keep one-tap directions here.
              </p>
            ) : (
              <div className="divide-y divide-[#EAE2D3]/70 dark:divide-white/10">
                {savedLocations.slice(0, 4).map((loc) => (
                  <div
                    key={loc.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectLocation(loc)}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-sm font-medium truncate">{loc.name}</p>
                      <p className="text-xs text-[#2B303A]/65 dark:text-[#EAE2D3]/65 tabular-nums">
                        {getFloorLabel(loc.floor)} · {loc.roomCode ?? loc.wing}
                      </p>
                    </button>
                    {loc.mapNodeId && (
                      <button
                        type="button"
                        onClick={() => onNavigateToLocation(loc)}
                        aria-label={`Navigate to ${loc.name}`}
                        className="min-w-[36px] min-h-[36px] rounded-lg bg-[#FAF7F2] dark:bg-white/10 hover:bg-[#183A6D] hover:text-[#FAF7F2] flex items-center justify-center transition-colors shrink-0"
                      >
                        <Navigation size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Routes */}
          <section className="rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 p-5 space-y-3.5">
            <h2 className="font-display text-base font-semibold">{t.home.recentRoutes}</h2>
            {recentRoutes.length === 0 ? (
              <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                Your calculated indoor routes will appear here for offline replay.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentRoutes.slice(0, 3).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => onReplayRoute(rec)}
                    className="w-full p-3 rounded-xl bg-[#FAF7F2] dark:bg-white/5 hover:border-[#183A6D] border border-[#EAE2D3]/80 dark:border-white/10 text-left transition-colors"
                  >
                    <p className="text-xs font-semibold truncate">{rec.toName}</p>
                    <p className="text-[11px] text-[#2B303A]/70 dark:text-[#EAE2D3]/65 truncate mt-0.5">
                      From {rec.fromName} · {rec.preference.replace('_', ' ')}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Key Campus Notices */}
          <section className="rounded-2xl bg-[#EAE2D3]/45 dark:bg-white/5 border border-[#EAE2D3] dark:border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Campus Updates</h2>
              <button
                type="button"
                onClick={() => onSelectSection('services')}
                className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline"
              >
                Notices →
              </button>
            </div>
            <div className="space-y-3">
              {CAMPUS_NOTICES.slice(0, 2).map((n) => (
                <div key={n.id} className="space-y-0.5">
                  <p className="text-[11px] font-medium text-[#9A6B32] dark:text-[#C5A059]">
                    {n.category} · {n.date} · Sample
                  </p>
                  <p className="text-sm font-medium leading-snug">{n.title}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
