import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Box,
  CheckCircle2,
  Navigation,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { CampusLocation, Department } from '../types/campus';
import { CAMPUS_LOCATIONS, FLOOR_DIRECTORY, getFloorShortCode } from '../data/campusLocations';
import { DEPARTMENTS } from '../data/departments';
import { TranslationStrings } from '../data/translations';
import { CampusIcon, getCategoryAccentClass } from '../components/icons/CampusIcon';
import { InstitutionalLogo } from '../components/common/InstitutionalLogo';

type ExploreTab =
  | 'all'
  | 'departments'
  | 'academic'
  | 'facility'
  | 'administrative'
  | 'technology'
  | 'safety';

interface ExplorePageProps {
  t: TranslationStrings;
  initialTab?: string;
  savedLocationIds: string[];
  onToggleSave: (locationId: string) => void;
  onSelectLocation: (loc: CampusLocation) => void;
  onNavigateToLocation: (loc: CampusLocation) => void;
  onOpenFloorMap: (floor: number) => void;
  onOpen3D?: () => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  t,
  initialTab,
  savedLocationIds,
  onToggleSave,
  onSelectLocation,
  onNavigateToLocation,
  onOpenFloorMap,
  onOpen3D,
}) => {
  const [activeTab, setActiveTab] = useState<ExploreTab>(
    (initialTab as ExploreTab) || 'all'
  );
  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab as ExploreTab);
    }
  }, [initialTab]);

  const tabs: Array<{ id: ExploreTab; label: string }> = [
    { id: 'all', label: t.explore.all },
    { id: 'departments', label: t.explore.departments },
    { id: 'academic', label: t.explore.academic },
    { id: 'facility', label: t.explore.facilities },
    { id: 'administrative', label: t.explore.admin },
    { id: 'technology', label: t.explore.technology },
    { id: 'safety', label: t.explore.safety },
  ];

  const filteredDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DEPARTMENTS;
    return DEPARTMENTS.filter((d) =>
      `${d.name} ${d.code} ${d.shortName} ${d.faculty} ${d.description}`
        .toLowerCase()
        .includes(q)
    );
  }, [search]);

  const filteredLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CAMPUS_LOCATIONS.filter((loc) => {
      if (activeTab === 'academic' && loc.category !== 'academic') return false;
      if (activeTab === 'facility' && loc.category !== 'facility') return false;
      if (activeTab === 'administrative' && loc.category !== 'administrative') return false;
      if (activeTab === 'technology' && loc.category !== 'technology') return false;
      if (activeTab === 'safety' && loc.category !== 'safety' && loc.category !== 'transport') {
        return false;
      }
      if (verifiedOnly && loc.verificationStatus !== 'verified_blueprint') return false;
      if (floorFilter !== 'all') {
        if (floorFilter === 'unverified') {
          if (loc.floor !== null) return false;
        } else if (loc.floor !== Number(floorFilter)) {
          return false;
        }
      }
      if (!q) return true;
      return `${loc.name} ${loc.roomCode ?? ''} ${loc.subcategory} ${loc.wing} ${loc.description}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeTab, floorFilter, search, verifiedOnly]);

  const handleOpenDept = (dept: Department) => {
    if (dept.hodOfficeRoomId) {
      const loc = CAMPUS_LOCATIONS.find((l) => l.id === dept.hodOfficeRoomId);
      if (loc) {
        onSelectLocation(loc);
        return;
      }
    }
    if (dept.primaryFloors.length > 0) {
      onOpenFloorMap(dept.primaryFloors[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t.explore.title}
          </h1>
          <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75 max-w-2xl">
            {t.explore.subtitle}
          </p>
        </div>
        {onOpen3D && (
          <button
            type="button"
            onClick={onOpen3D}
            className="self-start sm:self-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:hover:bg-[#d5b36d] text-[#FAF7F2] dark:text-[#0B192C] text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Box size={15} />
            <span>Explore in 3D</span>
          </button>
        )}
      </div>

      {/* Category Filter Rail */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C]'
                  : 'bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 text-[#2B303A] dark:text-[#EAE2D3] hover:border-[#183A6D]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#183A6D] dark:text-[#C5A059]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by room number, lab, facility, or department..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 text-sm"
          />
        </div>

        {activeTab !== 'departments' && (
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Filter by floor"
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 text-xs sm:text-sm font-medium"
            >
              <option value="all">All Floors (G–6)</option>
              {FLOOR_DIRECTORY.map((f) => (
                <option key={f.floor} value={String(f.floor)}>
                  {f.shortCode} · {f.label}
                </option>
              ))}
              <option value="unverified">Campus Grounds (Verify)</option>
            </select>

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors ${
                verifiedOnly
                  ? 'bg-[#164A41] text-[#FAF7F2] border-[#164A41]'
                  : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/15'
              }`}
            >
              Blueprint Only
            </button>
          </div>
        )}
      </div>

      {/* Official Departments & Institutions Directory */}
      {(activeTab === 'departments' || (activeTab === 'all' && !search && floorFilter === 'all')) && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Official Departments & Institutions
              </h2>
              <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70 mt-0.5">
                Preserving official VPPCOEVA departmental emblems across Engineering, Visual Arts, Architecture, and Law.
              </p>
            </div>
            {activeTab === 'all' && (
              <button
                type="button"
                onClick={() => setActiveTab('departments')}
                className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline whitespace-nowrap"
              >
                View all 12 →
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(activeTab === 'departments'
              ? filteredDepartments
              : filteredDepartments.slice(0, 6)
            ).map((dept) => (
              <article
                key={dept.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <InstitutionalLogo
                      src={dept.logoPath}
                      alt={dept.name}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#9A6B32] dark:text-[#C5A059]">
                        {dept.faculty} · {dept.code} · Est. {dept.established}
                      </p>
                      <h3 className="font-display font-semibold text-base leading-snug mt-0.5">
                        {dept.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/80 leading-relaxed">
                    {dept.description}
                  </p>
                  <p className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60 leading-snug">
                    {dept.verificationNote}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EAE2D3]/80 dark:border-white/10 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70 tabular-nums">
                    {dept.primaryFloors.length > 0
                      ? `Floors ${dept.primaryFloors
                          .map((f) => (f === 0 ? 'G' : String(f)))
                          .join(', ')}`
                      : 'VPP Complex'}
                  </span>
                  {dept.primaryFloors.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => handleOpenDept(dept)}
                      className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline whitespace-nowrap"
                    >
                      Locate Wing →
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#9A6B32] dark:text-[#C5A059]">
                      Separate Building
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Campus Spaces & Facilities Directory */}
      {activeTab !== 'departments' && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-semibold">
              Campus Spaces & Facilities
            </h2>
            <span className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70 tabular-nums">
              {filteredLocations.length} locations
            </span>
          </div>

          {filteredLocations.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 text-center space-y-2">
              <p className="font-display font-semibold text-base">No matching campus spaces</p>
              <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                Adjust your floor filter or search term to view other verified spaces.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFloorFilter('all');
                  setVerifiedOnly(false);
                }}
                className="mt-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#0B192C] text-[#FAF7F2] text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLocations.map((loc) => {
                const isSaved = savedLocationIds.includes(loc.id);
                const isVerified = loc.verificationStatus === 'verified_blueprint';
                return (
                  <article
                    key={loc.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col justify-between gap-4 hover:border-[#183A6D]/50 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectLocation(loc)}
                      className="text-left space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${getCategoryAccentClass(
                            loc.category
                          )}`}
                        >
                          <CampusIcon name={loc.icon} size={22} />
                        </div>
                        <span className="font-display text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] tabular-nums">
                          {getFloorShortCode(loc.floor)}
                          {loc.roomCode ? ` · ${loc.roomCode}` : ''}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                          {loc.subcategory} · {loc.wing}
                          {loc.areaSqm ? ` · ${loc.areaSqm} sq.m` : ''}
                        </p>
                        <h3 className="font-display font-semibold text-base leading-snug mt-0.5">
                          {loc.name}
                        </h3>
                        <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/75 mt-1.5 line-clamp-2 leading-relaxed">
                          {loc.description}
                        </p>
                      </div>
                    </button>

                    <div className="pt-3 border-t border-[#EAE2D3]/80 dark:border-white/10 flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-medium flex items-center gap-1 ${
                          isVerified
                            ? 'text-[#164A41] dark:text-emerald-400'
                            : 'text-[#9A6B32] dark:text-[#C5A059]'
                        }`}
                      >
                        {isVerified ? (
                          <>
                            <CheckCircle2 size={13} />
                            <span>{t.explore.verifiedLabel}</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert size={13} />
                            <span>{t.explore.verifyRequiredLabel}</span>
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleSave(loc.id)}
                          aria-label={isSaved ? 'Remove from saved' : 'Save location'}
                          className="min-w-[36px] min-h-[36px] rounded-lg border border-[#EAE2D3] dark:border-white/15 flex items-center justify-center hover:bg-[#FAF7F2] dark:hover:bg-white/10 transition-colors"
                        >
                          <Bookmark
                            size={15}
                            className={isSaved ? 'fill-[#C5A059] text-[#C5A059]' : ''}
                          />
                        </button>
                        {loc.mapNodeId && (
                          <button
                            type="button"
                            onClick={() => onNavigateToLocation(loc)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#183A6D] text-[#FAF7F2] text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap"
                          >
                            <Navigation size={13} />
                            <span>{t.explore.directions}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
