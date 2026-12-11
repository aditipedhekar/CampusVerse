import React, { useEffect } from 'react';
import {
  Accessibility,
  Bookmark,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Navigation,
  ShieldAlert,
  X,
} from 'lucide-react';
import { CampusLocation } from '../../types/campus';
import { DEPARTMENTS } from '../../data/departments';
import { getFloorLabel, getFloorShortCode } from '../../data/campusLocations';
import { QUEST_CHALLENGES } from '../../data/campusLife';
import { CampusIcon, getCategoryAccentClass } from '../icons/CampusIcon';
import { InstitutionalLogo } from './InstitutionalLogo';

interface LocationDetailModalProps {
  location: CampusLocation | null;
  isSaved: boolean;
  exploredQuests: string[];
  onClose: () => void;
  onToggleSave: (locationId: string) => void;
  onNavigateTo: (location: CampusLocation) => void;
  onCheckInQuest: (questId: string) => void;
}

export const LocationDetailModal: React.FC<LocationDetailModalProps> = ({
  location,
  isSaved,
  exploredQuests,
  onClose,
  onToggleSave,
  onNavigateTo,
  onCheckInQuest,
}) => {
  useEffect(() => {
    if (!location) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [location, onClose]);

  if (!location) return null;

  const dept = location.departmentId
    ? DEPARTMENTS.find((d) => d.id === location.departmentId)
    : undefined;

  const matchingQuest = QUEST_CHALLENGES.find((q) => q.locationId === location.id);
  const questDone = matchingQuest ? exploredQuests.includes(matchingQuest.id) : false;

  const signageHeader = `${getFloorShortCode(location.floor)}${
    location.roomCode ? ` · ${location.roomCode}` : ''
  }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B192C]/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#FAF7F2] dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Architectural Signage Strip */}
        <div className="bg-[#0B192C] text-[#FAF7F2] px-5 py-4 flex items-center justify-between border-b border-[#C5A059]/40">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display font-semibold tracking-wider text-xs text-[#C5A059] tabular-nums whitespace-nowrap">
              {signageHeader}
            </span>
            <span className="text-white/30" aria-hidden="true">|</span>
            <span className="text-xs text-[#EAE2D3] truncate">{location.wing}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location details"
            className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-lg text-[#EAE2D3] hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${getCategoryAccentClass(
                location.category
              )}`}
            >
              <CampusIcon name={location.icon} size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#183A6D] dark:text-[#C5A059] mb-1">
                {location.subcategory}
                {location.areaSqm ? ` · ${location.areaSqm} sq.m` : ''}
              </p>
              <h2
                id="location-modal-title"
                className="font-display text-xl font-semibold text-[#0B192C] dark:text-[#FAF7F2] leading-snug"
              >
                {location.name}
              </h2>
              {(location.nameMr || location.nameHi) && (
                <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/70 mt-1">
                  {[location.nameMr, location.nameHi].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm text-[#2B303A] dark:text-[#EAE2D3]/90 leading-relaxed">
            {location.description}
          </p>

          {/* Structured Metadata Grid */}
          <dl className="grid grid-cols-2 gap-3 pt-4 border-t border-[#EAE2D3] dark:border-white/10 text-sm">
            <div>
              <dt className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/60 flex items-center gap-1.5">
                <MapPin size={13} /> Floor & Wing
              </dt>
              <dd className="font-medium text-[#0B192C] dark:text-[#FAF7F2] mt-0.5 tabular-nums">
                {getFloorLabel(location.floor)} · {location.wing}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/60 flex items-center gap-1.5">
                <Clock size={13} /> Typical Hours
              </dt>
              <dd className="font-medium text-[#0B192C] dark:text-[#FAF7F2] mt-0.5 tabular-nums">
                {location.hours ?? 'Verify on-site'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/60 flex items-center gap-1.5">
                <Accessibility size={13} /> Accessibility
              </dt>
              <dd className="font-medium text-[#0B192C] dark:text-[#FAF7F2] mt-0.5">
                {location.accessible
                  ? location.floor === 0
                    ? 'Step-free via Main Ramp'
                    : 'Step-free via Central Lift Bank'
                  : 'Stairs required'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/60 flex items-center gap-1.5">
                {location.verificationStatus === 'verified_blueprint' ? (
                  <CheckCircle2 size={13} className="text-[#164A41] dark:text-emerald-400" />
                ) : (
                  <ShieldAlert size={13} className="text-[#9A6B32] dark:text-[#C5A059]" />
                )}
                Verification
              </dt>
              <dd className="font-medium text-[#0B192C] dark:text-[#FAF7F2] mt-0.5">
                {location.verificationStatus === 'verified_blueprint'
                  ? 'Architect Blueprint Verified'
                  : 'Requires On-Site Verification'}
              </dd>
            </div>
          </dl>

          {/* Associated Official Department */}
          {dept && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#EAE2D3]/50 dark:bg-white/5 border border-[#EAE2D3] dark:border-white/10">
              <InstitutionalLogo src={dept.logoPath} alt={dept.name} size="sm" />
              <div className="min-w-0">
                <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                  Associated Department · {dept.code}
                </p>
                <p className="text-sm font-semibold text-[#0B192C] dark:text-[#FAF7F2] truncate">
                  {dept.name}
                </p>
              </div>
            </div>
          )}

          {/* Campus Quest Check-in Opportunity */}
          {matchingQuest && (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0B192C]/5 dark:bg-[#C5A059]/10 border border-[#C5A059]/40">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#9A6B32] dark:text-[#C5A059] flex items-center gap-1.5">
                  <Compass size={13} /> Campus Quest Landmark · +{matchingQuest.xp} XP
                </p>
                <p className="text-sm font-medium text-[#0B192C] dark:text-[#FAF7F2] mt-0.5">
                  {matchingQuest.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCheckInQuest(matchingQuest.id)}
                disabled={questDone}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  questDone
                    ? 'bg-[#164A41]/15 text-[#164A41] dark:text-emerald-300 cursor-default'
                    : 'bg-[#0B192C] text-[#FAF7F2] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C]'
                }`}
              >
                {questDone ? 'Explored' : 'Check In'}
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:px-6 border-t border-[#EAE2D3] dark:border-white/10 bg-white/80 dark:bg-[#0B192C]/80 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSave(location.id)}
            className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium border flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-[#C5A059]/15 border-[#C5A059] text-[#0B192C] dark:text-[#FAF7F2]'
                : 'border-[#EAE2D3] dark:border-white/15 text-[#0B192C] dark:text-[#FAF7F2] hover:bg-[#EAE2D3]/50 dark:hover:bg-white/5'
            }`}
          >
            <Bookmark size={16} className={isSaved ? 'fill-[#C5A059] text-[#C5A059]' : ''} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          {location.mapNodeId ? (
            <button
              type="button"
              onClick={() => {
                onNavigateTo(location);
                onClose();
              }}
              className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#183A6D] hover:bg-[#0B192C] text-[#FAF7F2] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Navigation size={16} />
              <span>Navigate Here</span>
            </button>
          ) : (
            <div className="flex-1 text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/70 text-right leading-snug">
              Not mapped in building floor plans yet. Verify on-site at Reception (016).
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
