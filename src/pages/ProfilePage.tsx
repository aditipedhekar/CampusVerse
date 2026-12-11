import React, { useState } from 'react';
import {
  Accessibility,
  Bell,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Database,
  Globe,
  HelpCircle,
  LogOut,
  Moon,
  Navigation,
  RotateCcw,
  Sun,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  AcademicYear,
  CampusLocation,
  LanguageCode,
  RecentRouteRecord,
  TextSizePreference,
  UserPreferences,
  UserRole,
} from '../types/campus';
import { CAMPUS_LOCATIONS, getFloorLabel } from '../data/campusLocations';
import { CAMPUS_NODES } from '../data/campusGraph';
import { DEPARTMENTS } from '../data/departments';
import { CAMPUS_FAQS } from '../data/campusLife';
import { TranslationStrings } from '../data/translations';
import { InstitutionalLogo } from '../components/common/InstitutionalLogo';

interface ProfilePageProps {
  prefs: UserPreferences;
  t: TranslationStrings;
  isOffline: boolean;
  savedLocationIds: string[];
  recentRoutes: RecentRouteRecord[];
  onUpdatePrefs: (next: UserPreferences) => void;
  onToggleSaveLocation: (locId: string) => void;
  onNavigateToLocation: (loc: CampusLocation) => void;
  onReplayRoute: (record: RecentRouteRecord) => void;
  onReplayOnboarding: () => void;
  onResetAllData: () => void;
}

const YEARS: AcademicYear[] = ['FE', 'SE', 'TE', 'BE', 'FY', 'SY', 'TY', 'Final Year', 'N/A'];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  prefs,
  t,
  isOffline,
  savedLocationIds,
  recentRoutes,
  onUpdatePrefs,
  onToggleSaveLocation,
  onNavigateToLocation,
  onReplayRoute,
  onReplayOnboarding,
  onResetAllData,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedDept =
    DEPARTMENTS.find((d) => d.id === prefs.departmentId) ?? DEPARTMENTS[0];

  const savedLocations = savedLocationIds
    .map((id) => CAMPUS_LOCATIONS.find((l) => l.id === id))
    .filter((l): l is CampusLocation => Boolean(l));

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {t.profile.title}
        </h1>
        <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75">
          {t.profile.subtitle}
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identity, Language, Appearance, Accessibility */}
        <div className="lg:col-span-7 space-y-6">
          {/* Identity Card */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-5">
            <div className="flex items-center gap-4">
              <InstitutionalLogo
                src={selectedDept.logoPath}
                alt={selectedDept.name}
                size="md"
              />
              <div className="min-w-0">
                <h2 className="font-display font-semibold text-lg truncate">
                  {prefs.displayName}
                </h2>
                <p className="text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70 capitalize">
                  {prefs.role} · {selectedDept.name}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#EAE2D3] dark:border-white/10">
              <div>
                <label htmlFor="pref-name" className="block text-xs font-medium mb-1">
                  Display Name
                </label>
                <input
                  id="pref-name"
                  type="text"
                  value={prefs.displayName}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, displayName: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
                />
              </div>

              <div>
                <label htmlFor="pref-role" className="block text-xs font-medium mb-1">
                  Campus Role
                </label>
                <select
                  id="pref-role"
                  value={prefs.role}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, role: e.target.value as UserRole })
                  }
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty / Staff</option>
                  <option value="visitor">Visitor / Parent</option>
                </select>
              </div>

              <div>
                <label htmlFor="pref-dept" className="block text-xs font-medium mb-1">
                  Department / Institution
                </label>
                <select
                  id="pref-dept"
                  value={prefs.departmentId}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, departmentId: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pref-year" className="block text-xs font-medium mb-1">
                  Academic Year
                </label>
                <select
                  id="pref-year"
                  value={prefs.academicYear}
                  onChange={(e) =>
                    onUpdatePrefs({
                      ...prefs,
                      academicYear: e.target.value as AcademicYear,
                    })
                  }
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Language & Appearance */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-5">
            <div className="space-y-2.5">
              <h2 className="font-display text-base font-semibold flex items-center gap-2">
                <Globe size={17} className="text-[#183A6D] dark:text-[#C5A059]" />
                <span>{t.profile.languageLabel}</span>
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { code: 'en', label: 'English', sub: 'Default' },
                    { code: 'mr', label: 'मराठी', sub: 'Marathi' },
                    { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
                  ] as Array<{ code: LanguageCode; label: string; sub: string }>
                ).map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, language: lang.code })}
                    className={`min-h-[52px] px-3 py-2 rounded-xl border text-center transition-colors ${
                      prefs.language === lang.code
                        ? 'bg-[#0B192C] text-[#FAF7F2] border-[#C5A059] dark:bg-[#C5A059] dark:text-[#0B192C]'
                        : 'bg-[#FAF7F2] dark:bg-white/5 border-[#EAE2D3] dark:border-white/12'
                    }`}
                  >
                    <span className="block text-sm font-semibold">{lang.label}</span>
                    <span className="block text-[10px] opacity-75">{lang.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAE2D3] dark:border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {prefs.darkMode ? (
                  <Moon size={18} className="text-[#C5A059]" />
                ) : (
                  <Sun size={18} className="text-[#9A6B32]" />
                )}
                <div>
                  <p className="text-sm font-semibold">{t.profile.darkMode}</p>
                  <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                    Deep Imperial Navy interface for low-light comfort
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.darkMode}
                onClick={() =>
                  onUpdatePrefs({ ...prefs, darkMode: !prefs.darkMode })
                }
                className={`min-w-[54px] h-8 rounded-full p-1 transition-colors flex items-center ${
                  prefs.darkMode ? 'bg-[#183A6D] justify-end' : 'bg-[#EAE2D3] justify-start'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-white shadow-sm block" />
              </button>
            </div>
          </section>

          {/* Accessibility Controls */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-4">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Accessibility size={18} className="text-[#164A41] dark:text-emerald-400" />
              <span>{t.profile.accessibilityTitle}</span>
            </h2>

            {/* Text Size */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#2B303A]/80 dark:text-[#EAE2D3]/80">
                Interface Text Size
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'normal', label: 'Standard (100%)' },
                    { id: 'large', label: 'Large (112%)' },
                    { id: 'xl', label: 'Extra Large (125%)' },
                  ] as Array<{ id: TextSizePreference; label: string }>
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, textSize: sz.id })}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      prefs.textSize === sz.id
                        ? 'bg-[#183A6D] text-[#FAF7F2] border-[#183A6D]'
                        : 'bg-[#FAF7F2] dark:bg-white/5 border-[#EAE2D3] dark:border-white/12'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Boolean Accessibility Toggles */}
            <div className="divide-y divide-[#EAE2D3]/80 dark:divide-white/10 pt-2 text-sm">
              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <span>
                  <span className="font-medium block">Prefer Step-Free & Lift Routes</span>
                  <span className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                    Automatically avoids staircases in Campus Wayfinding
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs.defaultRoutePreference === 'step_free'}
                  onChange={(e) =>
                    onUpdatePrefs({
                      ...prefs,
                      defaultRoutePreference: e.target.checked ? 'step_free' : 'fastest',
                    })
                  }
                  className="w-5 h-5 accent-[#183A6D]"
                />
              </label>

              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <span>
                  <span className="font-medium block">High Contrast Mode</span>
                  <span className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                    Maximizes foreground-to-surface readability outdoors
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs.highContrast}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, highContrast: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#183A6D]"
                />
              </label>

              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <span>
                  <span className="font-medium block">Reduced Motion</span>
                  <span className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                    Disables route line animation and interface transitions
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs.reducedMotion}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, reducedMotion: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#183A6D]"
                />
              </label>

              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <span className="flex items-start gap-2">
                  <Volume2 size={16} className="mt-0.5 text-[#183A6D] dark:text-[#C5A059] shrink-0" />
                  <span>
                    <span className="font-medium block">Voice Route Assistance</span>
                    <span className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                      Enables spoken turn-by-turn wayfinding readout
                    </span>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs.voiceAssistance}
                  onChange={(e) =>
                    onUpdatePrefs({ ...prefs, voiceAssistance: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#183A6D]"
                />
              </label>
            </div>
          </section>

          {/* Notification Preferences */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-3">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Bell size={17} className="text-[#9A6B32] dark:text-[#C5A059]" />
              <span>Notification Preferences</span>
            </h2>
            {(
              [
                { key: 'events', label: 'Campus Events & Hackathons' },
                { key: 'academicNotices', label: 'Examination & Academic Circulars' },
                { key: 'campusUpdates', label: 'Facility & Wayfinding Updates' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between py-2 text-sm cursor-pointer"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={prefs.notificationsEnabled[item.key]}
                  onChange={(e) =>
                    onUpdatePrefs({
                      ...prefs,
                      notificationsEnabled: {
                        ...prefs.notificationsEnabled,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 accent-[#183A6D]"
                />
              </label>
            ))}
          </section>
        </div>

        {/* Right Column: Offline-First Cache, Saved Places, FAQ & Reset */}
        <div className="lg:col-span-5 space-y-6">
          {/* Offline-First Cache & Status */}
          <section className="p-5 rounded-2xl bg-[#0B192C] text-[#FAF7F2] border border-[#C5A059]/35 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold flex items-center gap-2">
                <Database size={16} className="text-[#C5A059]" />
                <span>{t.profile.offlineTitle}</span>
              </h2>
              <span className="text-xs font-medium flex items-center gap-1.5 text-[#C5A059]">
                {isOffline ? <WifiOff size={14} /> : <Wifi size={14} />}
                <span>{isOffline ? 'Offline' : 'Online'}</span>
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/15">
              <div>
                <dt className="text-[#EAE2D3]/65">Cached Directory</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {CAMPUS_LOCATIONS.length} Locations · 7 Floors
                </dd>
              </div>
              <div>
                <dt className="text-[#EAE2D3]/65">Local Route Graph</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {CAMPUS_NODES.length} Wayfinding Nodes
                </dd>
              </div>
            </dl>

            <div className="text-[11px] text-[#EAE2D3]/80 space-y-1">
              <p>
                <strong className="text-[#FAF7F2]">Works Offline:</strong> 7-floor blueprint map,
                A* indoor routing, directory, saved places, and local ORBI lookup.
              </p>
              <p>
                <strong className="text-[#C5A059]">Requires Internet:</strong> Live Gemini AI
                responses and future real-time ERP/event sync.
              </p>
            </div>

            <label className="pt-3 border-t border-white/15 flex items-center justify-between text-xs cursor-pointer">
              <span>Simulate Offline Mode (Test Cache)</span>
              <input
                type="checkbox"
                checked={prefs.simulateOffline}
                onChange={(e) =>
                  onUpdatePrefs({ ...prefs, simulateOffline: e.target.checked })
                }
                className="w-4 h-4 accent-[#C5A059]"
              />
            </label>
          </section>

          {/* Saved Places */}
          <section className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-3">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Bookmark size={16} className="text-[#C5A059]" />
              <span>Saved Places ({savedLocations.length})</span>
            </h2>
            {savedLocations.length === 0 ? (
              <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                No saved places yet.
              </p>
            ) : (
              <div className="divide-y divide-[#EAE2D3]/80 dark:divide-white/10">
                {savedLocations.map((loc) => (
                  <div
                    key={loc.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{loc.name}</p>
                      <p className="text-xs text-[#2B303A]/65 dark:text-[#EAE2D3]/65 tabular-nums">
                        {getFloorLabel(loc.floor)} · {loc.roomCode ?? loc.wing}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {loc.mapNodeId && (
                        <button
                          type="button"
                          onClick={() => onNavigateToLocation(loc)}
                          aria-label={`Route to ${loc.name}`}
                          className="min-w-[34px] min-h-[34px] rounded-lg bg-[#183A6D] text-[#FAF7F2] flex items-center justify-center"
                        >
                          <Navigation size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleSaveLocation(loc.id)}
                        className="text-xs text-[#7A1C24] dark:text-[#FCA5A5] hover:underline px-1.5"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Routes */}
          {recentRoutes.length > 0 && (
            <section className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-2.5">
              <h2 className="font-display text-base font-semibold">Recent Routes</h2>
              {recentRoutes.slice(0, 3).map((rr) => (
                <button
                  key={rr.id}
                  type="button"
                  onClick={() => onReplayRoute(rr)}
                  className="w-full p-2.5 rounded-xl bg-[#FAF7F2] dark:bg-white/5 text-left text-xs hover:border-[#183A6D] border border-transparent transition-colors"
                >
                  <span className="font-semibold block truncate">{rr.toName}</span>
                  <span className="text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                    From {rr.fromName} · {rr.preference.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </section>
          )}

          {/* Help & FAQ */}
          <section className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 space-y-3">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <HelpCircle size={16} className="text-[#183A6D] dark:text-[#C5A059]" />
              <span>Help & Campus FAQs</span>
            </h2>
            <div className="divide-y divide-[#EAE2D3]/80 dark:divide-white/10">
              {CAMPUS_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-medium"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    {isOpen && (
                      <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/80 mt-2 leading-relaxed">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Session & Onboarding Actions */}
          <section className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onReplayOnboarding}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 hover:border-[#183A6D] text-xs font-semibold flex items-center justify-center gap-2"
            >
              <RotateCcw size={14} />
              <span>{t.profile.replayOnboarding}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#7A1C24]/30 text-[#7A1C24] dark:text-[#FCA5A5] hover:bg-[#7A1C24]/8 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut size={14} />
                <span>{t.profile.resetData} / Sign Out</span>
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#7A1C24]/10 border border-[#7A1C24]/40 space-y-2.5 text-center">
                <p className="text-xs font-medium text-[#7A1C24] dark:text-[#FCA5A5]">
                  Clear all local preferences, saved places, and quest progress?
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-white dark:bg-[#0F2138] text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetAllData();
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-[#7A1C24] text-white text-xs font-semibold"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
