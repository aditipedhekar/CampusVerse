import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { CampusEvent, CampusLocation, UserPreferences } from '../types/campus';
import {
  CAMPUS_CLUBS,
  CAMPUS_EVENTS,
  QUEST_CHALLENGES,
  QUEST_DEMO_LEADERBOARD,
} from '../data/campusLife';
import { CAMPUS_LOCATIONS } from '../data/campusLocations';
import { DEPARTMENTS } from '../data/departments';
import { TranslationStrings } from '../data/translations';
import { CampusIcon } from '../components/icons/CampusIcon';

interface CampusLifePageProps {
  t: TranslationStrings;
  prefs: UserPreferences;
  registeredEvents: string[];
  joinedClubs: string[];
  exploredQuests: string[];
  onToggleRegisterEvent: (eventId: string) => void;
  onToggleJoinClub: (clubId: string) => void;
  onCheckInQuest: (questId: string) => void;
  onNavigateToLocation: (loc: CampusLocation) => void;
  onSelectLocation: (loc: CampusLocation) => void;
}

export const CampusLifePage: React.FC<CampusLifePageProps> = ({
  t,
  prefs,
  registeredEvents,
  joinedClubs,
  exploredQuests,
  onToggleRegisterEvent,
  onToggleJoinClub,
  onCheckInQuest,
  onNavigateToLocation,
  onSelectLocation,
}) => {
  const [subTab, setSubTab] = useState<'events' | 'clubs' | 'quest'>('events');
  const [eventCat, setEventCat] = useState<string>('All');
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  const eventCategories = [
    'All',
    'Hackathon',
    'Exhibition',
    'Seminar',
    'Workshop',
    'Guest Lecture',
    'Cultural',
    'Sports',
    'Competition',
  ];

  const filteredEvents = useMemo(() => {
    if (eventCat === 'All') return CAMPUS_EVENTS;
    return CAMPUS_EVENTS.filter((e) => e.category === eventCat);
  }, [eventCat]);

  const totalXp = useMemo(
    () =>
      QUEST_CHALLENGES.filter((q) => exploredQuests.includes(q.id)).reduce(
        (sum, q) => sum + q.xp,
        0
      ),
    [exploredQuests]
  );

  const maxXp = useMemo(
    () => QUEST_CHALLENGES.reduce((sum, q) => sum + q.xp, 0),
    []
  );

  const explorerRank =
    totalXp >= 650
      ? 'VPPCOEVA Campus Fellow'
      : totalXp >= 400
      ? 'Senior Wayfinder'
      : totalXp >= 200
      ? 'Campus Navigator'
      : 'First-Year Explorer';

  const userDept = DEPARTMENTS.find((d) => d.id === prefs.departmentId);

  const handleVenueAction = (locationId?: string) => {
    if (!locationId) return;
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === locationId);
    if (!loc) return;
    if (loc.mapNodeId) {
      onNavigateToLocation(loc);
    } else {
      onSelectLocation(loc);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {t.campusLife.title}
          </h1>
          <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75 max-w-2xl">
            {t.campusLife.subtitle}
          </p>
        </div>

        {/* Sub-tab Switcher */}
        <div className="inline-flex p-1 rounded-xl bg-[#EAE2D3]/70 dark:bg-white/10 self-start">
          {(
            [
              { id: 'events', label: t.campusLife.eventsTab },
              { id: 'clubs', label: t.campusLife.clubsTab },
              { id: 'quest', label: t.campusLife.questTab },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === item.id
                  ? 'bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C]'
                  : 'text-[#2B303A] dark:text-[#EAE2D3]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ======================== EVENTS TAB ======================== */}
      {subTab === 'events' && (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {eventCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setEventCat(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  eventCat === cat
                    ? 'bg-[#581828] text-[#FAF7F2]'
                    : 'bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {filteredEvents.map((evt) => {
              const isReg = registeredEvents.includes(evt.id);
              const count = evt.registeredCount + (isReg ? 1 : 0);
              return (
                <article
                  key={evt.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#581828] dark:text-[#E5A9B7]">
                        {evt.category} · Sample Event
                      </span>
                      <span className="text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums">
                        {evt.date}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedEvent(evt)}
                      className="text-left group"
                    >
                      <h2 className="font-display font-semibold text-lg leading-snug group-hover:text-[#183A6D] dark:group-hover:text-[#C5A059] transition-colors">
                        {evt.title}
                      </h2>
                    </button>

                    <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/80 leading-relaxed line-clamp-2">
                      {evt.description}
                    </p>

                    <div className="space-y-1 pt-1 text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70">
                      <p className="flex items-center gap-1.5 tabular-nums">
                        <Clock size={13} className="shrink-0 text-[#9A6B32]" />
                        <span>{evt.time}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin size={13} className="shrink-0 text-[#183A6D] dark:text-[#C5A059]" />
                        <span className="truncate">{evt.venueName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#EAE2D3]/80 dark:border-white/10 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums">
                      {count} / {evt.seatsAvailable} seats
                    </span>

                    <div className="flex items-center gap-2">
                      {evt.venueLocationId && (
                        <button
                          type="button"
                          onClick={() => handleVenueAction(evt.venueLocationId)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#EAE2D3] dark:border-white/15 text-xs font-medium hover:border-[#183A6D] flex items-center gap-1 whitespace-nowrap"
                        >
                          <Navigation size={12} /> Venue
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleRegisterEvent(evt.id)}
                        className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                          isReg
                            ? 'bg-[#164A41] text-[#FAF7F2]'
                            : 'bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2]'
                        }`}
                      >
                        {isReg ? t.campusLife.registered : t.campusLife.register}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================== CLUBS TAB ======================== */}
      {subTab === 'clubs' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAMPUS_CLUBS.map((club) => {
            const isMember = joinedClubs.includes(club.id);
            return (
              <article
                key={club.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] dark:bg-white/10 text-[#183A6D] dark:text-[#C5A059] flex items-center justify-center">
                      <CampusIcon name={club.icon} size={22} />
                    </div>
                    <span className="text-xs font-medium text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums flex items-center gap-1">
                      <Users size={13} /> {club.membersCount + (isMember ? 1 : 0)}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#9A6B32] dark:text-[#C5A059]">
                      {club.category}
                    </p>
                    <h2 className="font-display font-semibold text-base mt-0.5 leading-snug">
                      {club.name}
                    </h2>
                    <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/80 mt-1.5 leading-relaxed">
                      {club.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EAE2D3]/80 dark:border-white/10 space-y-3">
                  <button
                    type="button"
                    onClick={() => handleVenueAction(club.meetingLocationId)}
                    className="text-xs text-[#183A6D] dark:text-[#C5A059] hover:underline flex items-center gap-1"
                  >
                    <MapPin size={12} /> {club.meetingVenue}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleJoinClub(club.id)}
                    className={`w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      isMember
                        ? 'bg-[#164A41]/15 text-[#164A41] dark:bg-[#164A41]/40 dark:text-emerald-300 border border-[#164A41]/30'
                        : 'bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2]'
                    }`}
                  >
                    {isMember ? t.campusLife.joined : t.campusLife.joinClub}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ======================== CAMPUS QUEST TAB ======================== */}
      {subTab === 'quest' && (
        <div className="space-y-6">
          {/* Explorer Progress Summary */}
          <section className="rounded-2xl bg-[#0B192C] text-[#FAF7F2] p-6 border border-[#C5A059]/40">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#C5A059] uppercase tracking-wider flex items-center gap-1.5">
                  <Compass size={14} /> Campus Quest · Architectural Exploration
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  {explorerRank}
                </h2>
                <p className="text-xs text-[#EAE2D3]/75">
                  Discover verified VPPCOEVA landmarks across Ground to Sixth Floor to build your campus mastery.
                </p>
              </div>

              <div className="flex items-center gap-6 shrink-0">
                <div>
                  <p className="text-[11px] text-[#EAE2D3]/65">Earned XP</p>
                  <p className="font-display text-2xl font-bold text-[#C5A059] tabular-nums">
                    {totalXp} <span className="text-sm font-normal text-[#EAE2D3]/65">/ {maxXp}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#EAE2D3]/65">Landmarks</p>
                  <p className="font-display text-2xl font-bold tabular-nums">
                    {exploredQuests.length} / {QUEST_CHALLENGES.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 h-2 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full bg-[#C5A059] transition-all duration-300"
                style={{ width: `${Math.round((totalXp / maxXp) * 100)}%` }}
              />
            </div>
          </section>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Challenges Checklist */}
            <section className="lg:col-span-7 space-y-3">
              <h3 className="font-display text-lg font-semibold">Exploration Milestones</h3>
              <div className="space-y-3">
                {QUEST_CHALLENGES.map((q) => {
                  const done = exploredQuests.includes(q.id);
                  const loc = CAMPUS_LOCATIONS.find((l) => l.id === q.locationId);
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums">
                          {q.category} · {q.floorLabel} · +{q.xp} XP
                        </p>
                        <h4 className="font-display font-semibold text-base flex items-center gap-2">
                          <span>{q.title}</span>
                          {done && (
                            <CheckCircle2
                              size={16}
                              className="text-[#164A41] dark:text-emerald-400 shrink-0"
                            />
                          )}
                        </h4>
                        <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/80">
                          {q.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {loc && (
                          <button
                            type="button"
                            onClick={() => onNavigateToLocation(loc)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#EAE2D3] dark:border-white/15 text-xs font-medium hover:border-[#183A6D] whitespace-nowrap"
                          >
                            Route
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onCheckInQuest(q.id)}
                          disabled={done}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                            done
                              ? 'bg-[#164A41]/15 text-[#164A41] dark:text-emerald-300 cursor-default'
                              : 'bg-[#183A6D] hover:bg-[#0B192C] text-[#FAF7F2]'
                          }`}
                        >
                          {done ? t.campusLife.explored : t.campusLife.markExplored}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Demonstration Leaderboard & Unlocked Achievements */}
            <aside className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold flex items-center gap-2">
                    <Trophy size={16} className="text-[#C5A059]" />
                    <span>Campus Leaderboard</span>
                  </h3>
                  <span className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60">
                    Demo Data
                  </span>
                </div>

                <div className="divide-y divide-[#EAE2D3]/80 dark:divide-white/10 text-sm">
                  {[
                    ...QUEST_DEMO_LEADERBOARD,
                    {
                      rank: 0,
                      name: `${prefs.displayName.trim() || 'Campus Explorer'} (You)`,
                      department: `${userDept?.code ?? 'VPP'} · ${prefs.academicYear}`,
                      xp: totalXp,
                      landmarks: exploredQuests.length,
                    },
                  ]
                    .sort((a, b) => b.xp - a.xp)
                    .map((entry, idx) => {
                      const isSelf = entry.name.endsWith('(You)');
                      return (
                        <div
                          key={entry.name}
                          className={`py-2.5 flex items-center justify-between gap-3 ${
                            isSelf
                              ? 'font-semibold text-[#183A6D] dark:text-[#C5A059]'
                              : ''
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-6 text-xs font-display font-bold tabular-nums text-[#9A6B32] dark:text-[#C5A059]">
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm truncate">{entry.name}</p>
                              <p className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60 font-normal">
                                {entry.department} · {entry.landmarks} landmarks
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
                            {entry.xp} XP
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Achievements */}
              <div className="rounded-2xl bg-[#EAE2D3]/45 dark:bg-white/5 border border-[#EAE2D3] dark:border-white/10 p-5 space-y-3">
                <h3 className="font-display text-base font-semibold flex items-center gap-2">
                  <Award size={16} className="text-[#9A6B32] dark:text-[#C5A059]" />
                  <span>Unlocked Distinctions</span>
                </h3>
                <ul className="space-y-2 text-xs">
                  <li className="flex items-center justify-between">
                    <span>First Landmark Discovered</span>
                    <span className="font-semibold text-[#164A41] dark:text-emerald-400">
                      {exploredQuests.length >= 1 ? 'Unlocked' : 'Locked'}
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Multi-Floor Wayfinder (3+ Landmarks)</span>
                    <span className="font-semibold text-[#164A41] dark:text-emerald-400">
                      {exploredQuests.length >= 3 ? 'Unlocked' : `${exploredQuests.length}/3`}
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Complete VPPCOEVA Architectural Tour</span>
                    <span className="font-semibold text-[#164A41] dark:text-emerald-400">
                      {exploredQuests.length === QUEST_CHALLENGES.length
                        ? 'Unlocked'
                        : `${exploredQuests.length}/${QUEST_CHALLENGES.length}`}
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-[#0B192C]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FAF7F2] dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0B192C] text-[#FAF7F2] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#C5A059]">
                {selectedEvent.category} · Sample Event Details
              </span>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close event details"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold leading-snug">
                {selectedEvent.title}
              </h2>
              <p className="text-sm text-[#2B303A]/85 dark:text-[#EAE2D3]/85 leading-relaxed">
                {selectedEvent.description}
              </p>
              <dl className="space-y-2 text-xs pt-3 border-t border-[#EAE2D3] dark:border-white/10">
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-[#9A6B32]" />
                  <span className="tabular-nums">
                    {selectedEvent.date} · {selectedEvent.time}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-[#183A6D] dark:text-[#C5A059]" />
                  <span>{selectedEvent.venueName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-[#581828] dark:text-[#E5A9B7]" />
                  <span>Hosted by {selectedEvent.organizer}</span>
                </div>
              </dl>
              <div className="flex items-center gap-3 pt-2">
                {selectedEvent.venueLocationId && (
                  <button
                    type="button"
                    onClick={() => {
                      handleVenueAction(selectedEvent.venueLocationId);
                      setSelectedEvent(null);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#EAE2D3] dark:border-white/15 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Navigation size={14} /> Navigate to Venue
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleRegisterEvent(selectedEvent.id)}
                  className="flex-1 min-h-[44px] px-5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2] text-sm font-semibold"
                >
                  {registeredEvents.includes(selectedEvent.id)
                    ? 'Cancel Prototype Registration'
                    : 'Register Seat (Prototype)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
