import React, { useEffect, useState } from 'react';
import {
  Bell,
  Box,
  CalendarDays,
  Compass,
  FileText,
  Home,
  Navigation,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { AppSection, CampusLocation, UserPreferences } from '../../types/campus';
import { MASTER_INSTITUTION } from '../../data/departments';
import { CAMPUS_NOTICES } from '../../data/campusLife';
import { CAMPUS_LOCATIONS } from '../../data/campusLocations';
import { TranslationStrings } from '../../data/translations';
import { InstitutionalLogo } from '../common/InstitutionalLogo';
import { OrbiMark } from '../icons/CampusIcon';

interface AppShellProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onOpenOrbi: (initialPrompt?: string) => void;
  onSelectLocation: (loc: CampusLocation) => void;
  prefs: UserPreferences;
  t: TranslationStrings;
  isOffline: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onSelectSection,
  onOpenOrbi,
  onSelectLocation,
  prefs,
  t,
  isOffline,
  children,
}) => {
  const [noticesOpen, setNoticesOpen] = useState(false);

  useEffect(() => {
    if (!noticesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNoticesOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [noticesOpen]);

  const primaryTabs: Array<{
    id: AppSection;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'home', label: t.nav.home, icon: <Home size={20} strokeWidth={1.9} /> },
    { id: 'explore', label: t.nav.explore, icon: <Compass size={20} strokeWidth={1.9} /> },
    { id: 'navigate', label: t.nav.navigate, icon: <Navigation size={20} strokeWidth={1.9} /> },
    { id: 'campus_life', label: t.nav.campusLife, icon: <CalendarDays size={20} strokeWidth={1.9} /> },
    { id: 'profile', label: t.nav.profile, icon: <User size={20} strokeWidth={1.9} /> },
  ];

  const initials = prefs.displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#081220] text-[#0B192C] dark:text-[#FAF7F2] flex">
      {/* Desktop Left Architectural Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B192C] text-[#FAF7F2] border-r border-[#C5A059]/25 z-30">
        <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
          <InstitutionalLogo
            src={MASTER_INSTITUTION.logoPath}
            alt={MASTER_INSTITUTION.shortName}
            size="sm"
          />
          <div className="min-w-0">
            <span className="font-display font-bold text-lg tracking-tight block leading-none">
              CampusVerse
            </span>
            <span className="text-[11px] text-[#C5A059] block mt-1 truncate">
              VPPCOEVA · Sion
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {primaryTabs.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#183A6D] text-[#FAF7F2] shadow-sm'
                    : 'text-[#EAE2D3]/80 hover:bg-white/8 hover:text-[#FAF7F2]'
                }`}
              >
                <span className={active ? 'text-[#C5A059]' : 'text-[#EAE2D3]/70'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
            <button
              type="button"
              onClick={() => onSelectSection('campus_3d')}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                activeSection === 'campus_3d'
                  ? 'bg-[#183A6D] text-[#FAF7F2] shadow-sm'
                  : 'text-[#EAE2D3]/80 hover:bg-white/8 hover:text-[#FAF7F2]'
              }`}
            >
              <Box
                size={20}
                strokeWidth={1.9}
                className={activeSection === 'campus_3d' ? 'text-[#C5A059]' : 'text-[#EAE2D3]/70'}
              />
              <span className="truncate">{t.nav.explore3d}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('services')}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                activeSection === 'services'
                  ? 'bg-[#183A6D] text-[#FAF7F2]'
                  : 'text-[#EAE2D3]/80 hover:bg-white/8 hover:text-[#FAF7F2]'
              }`}
            >
              <FileText
                size={20}
                strokeWidth={1.9}
                className={activeSection === 'services' ? 'text-[#C5A059]' : 'text-[#EAE2D3]/70'}
              />
              <span className="truncate">{t.nav.services}</span>
            </button>
          </div>
        </nav>

        {/* Prominent ORBI Sidebar Entry */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <button
            type="button"
            onClick={() => onOpenOrbi()}
            className="w-full p-3.5 rounded-xl bg-white/8 hover:bg-white/12 border border-[#C5A059]/40 text-left flex items-center gap-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-[#183A6D] text-[#FAF7F2] flex items-center justify-center shrink-0">
              <OrbiMark size={22} />
            </div>
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm leading-tight">
                {t.nav.askOrbi}
              </p>
              <p className="text-[11px] text-[#EAE2D3]/70 truncate mt-0.5">
                {isOffline ? 'Local Directory Mode' : 'AI Campus Guide'}
              </p>
            </div>
          </button>

          {isOffline && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#581828] text-[#FAF7F2] text-xs">
              <WifiOff size={14} className="shrink-0" />
              <span className="truncate">Offline Cache Active</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Top Bar (Mobile & Desktop Actions) */}
        <header className="sticky top-0 z-20 h-14 bg-[#FAF7F2]/92 dark:bg-[#081220]/92 backdrop-blur-md border-b border-[#EAE2D3] dark:border-white/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden flex items-center gap-2">
              <InstitutionalLogo
                src={MASTER_INSTITUTION.logoPath}
                alt={MASTER_INSTITUTION.shortName}
                size="xs"
              />
              <span className="font-display font-bold text-base tracking-tight whitespace-nowrap">
                CampusVerse
              </span>
            </div>
            <div className="hidden lg:flex items-center gap-2 text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70 truncate">
              <span className="font-semibold text-[#0B192C] dark:text-[#FAF7F2]">
                {MASTER_INSTITUTION.shortName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{t.tagline}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOffline && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A1C24] dark:text-[#FCA5A5] px-2 py-1">
                <WifiOff size={14} />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => onSelectSection('campus_3d')}
              aria-label={t.nav.explore3d}
              className={`lg:hidden min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                activeSection === 'campus_3d'
                  ? 'bg-[#0B192C] text-[#FAF7F2] border-[#C5A059] dark:bg-[#C5A059] dark:text-[#0B192C]'
                  : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/15 text-[#0B192C] dark:text-[#FAF7F2]'
              }`}
            >
              <Box size={14} className={activeSection === 'campus_3d' ? '' : 'text-[#183A6D] dark:text-[#C5A059]'} />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => setNoticesOpen(true)}
              aria-label="Campus notifications"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-[#EAE2D3]/60 dark:hover:bg-white/10 transition-colors relative"
            >
              <Bell size={19} strokeWidth={1.85} />
              <span className="sr-only">Open notices</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('profile')}
              aria-label="Open profile and settings"
              className="min-w-[38px] min-h-[38px] rounded-xl bg-[#0B192C] dark:bg-[#183A6D] text-[#FAF7F2] font-display font-semibold text-xs flex items-center justify-center hover:bg-[#183A6D] transition-colors"
            >
              {initials || 'CV'}
            </button>
          </div>
        </header>

        {/* Scrollable Page Canvas */}
        <main
          className={
            activeSection === 'campus_3d'
              ? 'flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 pt-3 pb-20 lg:pb-6'
              : 'flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12'
          }
        >
          {children}
        </main>
      </div>

      {/* Floating ORBI Trigger (Mobile / Tablet — hidden over 3D viewport dock) */}
      {activeSection !== 'campus_3d' && (
        <button
          type="button"
          onClick={() => onOpenOrbi()}
          aria-label="Ask ORBI campus assistant"
          className="lg:hidden fixed right-4 bottom-20 z-30 min-h-[48px] px-4 rounded-full bg-[#0B192C] dark:bg-[#C5A059] text-[#FAF7F2] dark:text-[#0B192C] border border-[#C5A059]/60 shadow-lg flex items-center gap-2 active:scale-95 transition-transform"
        >
          <OrbiMark size={20} />
          <span className="font-display font-semibold text-xs whitespace-nowrap">ORBI</span>
        </button>
      )}

      {/* Mobile Persistent 5-Tab Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF7F2]/95 dark:bg-[#0B192C]/95 backdrop-blur-md border-t border-[#EAE2D3] dark:border-white/12 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 max-w-xl mx-auto">
          {primaryTabs.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSection(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                  active
                    ? 'text-[#183A6D] dark:text-[#C5A059]'
                    : 'text-[#2B303A]/70 dark:text-[#EAE2D3]/65'
                }`}
              >
                <span className="relative flex items-center justify-center">
                  {tab.icon}
                </span>
                <span className="text-[10px] font-medium leading-none truncate max-w-[68px]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Notifications Drawer */}
      {noticesOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B192C]/50 backdrop-blur-[2px] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Campus Notices"
          onClick={() => setNoticesOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FAF7F2] dark:bg-[#0F2138] h-full shadow-2xl border-l border-[#EAE2D3] dark:border-white/15 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#EAE2D3] dark:border-white/10 flex items-center justify-between">
              <div>
                <h2 className="font-display font-semibold text-lg">Campus Notices</h2>
                <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                  Sample announcements · Verify official circulars on notice boards
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNoticesOpen(false)}
                aria-label="Close notifications"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-[#EAE2D3]/50 dark:hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#EAE2D3] dark:divide-white/10">
              {CAMPUS_NOTICES.map((notice) => {
                const targetLoc = notice.officeLocationId
                  ? CAMPUS_LOCATIONS.find((l) => l.id === notice.officeLocationId)
                  : undefined;
                return (
                  <div key={notice.id} className="p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                      <span className="font-semibold text-[#183A6D] dark:text-[#C5A059]">
                        {notice.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{notice.date}</span>
                    </div>
                    <h3 className="font-display font-semibold text-sm leading-snug">
                      {notice.title}
                    </h3>
                    <p className="text-xs text-[#2B303A]/85 dark:text-[#EAE2D3]/80 leading-relaxed">
                      {notice.summary}
                    </p>
                    {targetLoc && (
                      <button
                        type="button"
                        onClick={() => {
                          setNoticesOpen(false);
                          onSelectLocation(targetLoc);
                        }}
                        className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline pt-1"
                      >
                        View {targetLoc.name} →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
