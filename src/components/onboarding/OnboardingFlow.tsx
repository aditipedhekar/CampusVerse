import React, { useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  Check,
  ChevronLeft,
  Compass,
  GraduationCap,
  Globe,
  UserCheck,
  Users,
} from 'lucide-react';
import { AcademicYear, LanguageCode, UserPreferences, UserRole } from '../../types/campus';
import { DEPARTMENTS, MASTER_INSTITUTION } from '../../data/departments';
import { InstitutionalLogo } from '../common/InstitutionalLogo';

interface OnboardingFlowProps {
  initialPrefs: UserPreferences;
  onComplete: (updated: UserPreferences) => void;
  onSkip: () => void;
}

const YEARS: AcademicYear[] = ['FE', 'SE', 'TE', 'BE', 'FY', 'SY', 'TY', 'Final Year'];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialPrefs,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draft, setDraft] = useState<UserPreferences>(initialPrefs);

  const roles: Array<{
    id: UserRole;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'student',
      title: 'Student',
      desc: 'Find classrooms, labs, seminar halls, campus events, and student services.',
      icon: <GraduationCap size={22} />,
    },
    {
      id: 'faculty',
      title: 'Faculty & Staff',
      desc: 'Quick floor directories, faculty cabins, board room, and institutional updates.',
      icon: <UserCheck size={22} />,
    },
    {
      id: 'visitor',
      title: 'Visitor or Parent',
      desc: 'Navigate directly from Main Entrance to Reception, Principal Office, or departments.',
      icon: <Users size={22} />,
    },
  ];

  const finishOnboarding = () => {
    onComplete({
      ...draft,
      onboardingCompleted: true,
      displayName:
        draft.displayName.trim() ||
        (draft.role === 'faculty'
          ? 'Faculty Member'
          : draft.role === 'visitor'
          ? 'Campus Visitor'
          : 'VPPCOEVA Student'),
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#081220] text-[#0B192C] dark:text-[#FAF7F2] flex flex-col">
      {/* Top Progress Bar */}
      <header className="px-6 py-4 flex items-center justify-between max-w-4xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <span className="font-display font-bold text-lg tracking-tight">CampusVerse</span>
          <span className="text-xs text-[#2B303A]/60 dark:text-[#EAE2D3]/60 tabular-nums">
            Step {step} of 3
          </span>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[40px] px-3 text-sm font-medium text-[#183A6D] dark:text-[#C5A059] hover:underline whitespace-nowrap"
        >
          Skip for now
        </button>
      </header>

      <div className="h-0.5 bg-[#EAE2D3] dark:bg-white/10 w-full">
        <div
          className="h-full bg-[#C5A059] transition-all duration-300"
          style={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-5 py-8 sm:py-12">
        <div className="w-full max-w-3xl">
          {step === 1 && (
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-3">
                  <InstitutionalLogo
                    src={MASTER_INSTITUTION.logoPath}
                    alt={MASTER_INSTITUTION.fullName}
                    size="lg"
                  />
                  <div>
                    <p className="text-xs font-medium text-[#9A6B32] dark:text-[#C5A059]">
                      Est. {MASTER_INSTITUTION.established} · Sion, Mumbai
                    </p>
                    <p className="text-sm font-semibold leading-snug max-w-xs">
                      {MASTER_INSTITUTION.fullName}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wider uppercase text-[#183A6D] dark:text-[#C5A059] mb-2">
                    CampusVerse Smart Campus Ecosystem
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
                    Explore. Navigate. Belong.
                  </h1>
                </div>

                <p className="text-base text-[#2B303A] dark:text-[#EAE2D3]/85 leading-relaxed max-w-xl">
                  Your architectural companion for VPPCOEVA. Discover verified laboratories,
                  classrooms, studios, and administrative offices across all seven floors—with
                  step-free wayfinding, offline directory access, and ORBI guidance.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[48px] px-7 py-3 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] dark:hover:bg-[#d8b56c] text-[#FAF7F2] font-semibold text-sm flex items-center gap-2.5 transition-colors"
                  >
                    <span>Get Started</span>
                    <ArrowRight size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={onSkip}
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-[#EAE2D3] dark:border-white/15 hover:bg-[#EAE2D3]/50 dark:hover:bg-white/5 text-sm font-medium transition-colors"
                  >
                    Explore Immediately
                  </button>
                </div>
              </div>

              {/* Architectural Welcome Card */}
              <div className="lg:col-span-5 bg-[#0B192C] text-[#FAF7F2] rounded-2xl p-6 border border-[#C5A059]/35 space-y-5">
                <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                  <span className="font-display text-xs tracking-widest uppercase text-[#C5A059]">
                    Main Entrance · Directory
                  </span>
                  <Compass size={18} className="text-[#C5A059]" />
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[#EAE2D3]/75">Ground Floor</span>
                    <span className="font-medium text-right">Principal, Admin, Exam, Canteen</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[#EAE2D3]/75">First Floor</span>
                    <span className="font-medium text-right">Central Library 113 & Engg Labs</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[#EAE2D3]/75">Second Floor</span>
                    <span className="font-medium text-right">Placement 215 & Seminar Hall 216</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[#EAE2D3]/75">Floors 4–5</span>
                    <span className="font-medium text-right">Applied Art & Fine Art Studios</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[#EAE2D3]/75">Sixth Floor</span>
                    <span className="font-medium text-right">VPP Law College & Digital Library</span>
                  </div>
                </div>
                <p className="text-xs text-[#EAE2D3]/60 pt-3 border-t border-white/15 tabular-nums">
                  {MASTER_INSTITUTION.blueprintApproval}
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[#183A6D] dark:text-[#C5A059] mb-1">
                  Tailored Campus Experience
                </p>
                <h2 className="font-display text-3xl font-semibold">
                  How are you visiting VPPCOEVA today?
                </h2>
                <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75 mt-1.5">
                  Stored locally on your device. No account or personal data required.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                {roles.map((r) => {
                  const selected = draft.role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, role: r.id })}
                      className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between min-h-[168px] ${
                        selected
                          ? 'bg-[#0B192C] text-[#FAF7F2] border-[#C5A059] shadow-md'
                          : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/15 hover:border-[#183A6D]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            selected
                              ? 'bg-[#C5A059]/20 text-[#C5A059]'
                              : 'bg-[#FAF7F2] dark:bg-white/10 text-[#183A6D] dark:text-[#C5A059]'
                          }`}
                        >
                          {r.icon}
                        </span>
                        {selected && <Check size={18} className="text-[#C5A059]" />}
                      </div>
                      <div className="mt-4">
                        <h3 className="font-display font-semibold text-lg">{r.title}</h3>
                        <p
                          className={`text-xs mt-1 leading-relaxed ${
                            selected
                              ? 'text-[#EAE2D3]/80'
                              : 'text-[#2B303A]/75 dark:text-[#EAE2D3]/70'
                          }`}
                        >
                          {r.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="onboarding-name"
                  className="block text-xs font-medium text-[#2B303A] dark:text-[#EAE2D3] mb-1.5"
                >
                  Preferred Name (Optional)
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  value={draft.displayName === 'Campus Explorer' ? '' : draft.displayName}
                  onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                  placeholder="e.g., Aditi, Aarav, or leave blank"
                  className="w-full max-w-md min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#EAE2D3] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 hover:bg-[#EAE2D3]/50 dark:hover:bg-white/5"
                >
                  <ChevronLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#183A6D] hover:bg-[#0B192C] text-[#FAF7F2] text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[#183A6D] dark:text-[#C5A059] mb-1">
                  Personalisation & Accessibility
                </p>
                <h2 className="font-display text-3xl font-semibold">
                  Select your department & preferences
                </h2>
              </div>

              {/* Department Picker with Official Logos */}
              <div>
                <p className="text-xs font-medium text-[#2B303A] dark:text-[#EAE2D3] mb-2.5">
                  Department / Institution
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                  {DEPARTMENTS.map((dept) => {
                    const active = draft.departmentId === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, departmentId: dept.id })}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                          active
                            ? 'bg-[#0B192C] text-[#FAF7F2] border-[#C5A059]'
                            : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/15 hover:border-[#183A6D]'
                        }`}
                      >
                        <InstitutionalLogo src={dept.logoPath} alt={dept.shortName} size="xs" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{dept.code}</p>
                          <p
                            className={`text-[11px] truncate ${
                              active ? 'text-[#EAE2D3]/75' : 'text-[#2B303A]/70 dark:text-[#EAE2D3]/70'
                            }`}
                          >
                            {dept.shortName}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                {/* Academic Year (if student) */}
                {draft.role === 'student' && (
                  <div>
                    <p className="text-xs font-medium text-[#2B303A] dark:text-[#EAE2D3] mb-2">
                      Academic Year
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {YEARS.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setDraft({ ...draft, academicYear: yr })}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            draft.academicYear === yr
                              ? 'bg-[#183A6D] text-[#FAF7F2] border-[#183A6D]'
                              : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/15'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Language Selector */}
                <div>
                  <p className="text-xs font-medium text-[#2B303A] dark:text-[#EAE2D3] mb-2 flex items-center gap-1.5">
                    <Globe size={14} /> Language
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { code: 'en', label: 'English' },
                        { code: 'mr', label: 'मराठी' },
                        { code: 'hi', label: 'हिन्दी' },
                      ] as Array<{ code: LanguageCode; label: string }>
                    ).map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => setDraft({ ...draft, language: l.code })}
                        className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          draft.language === l.code
                            ? 'bg-[#0B192C] text-[#FAF7F2] border-[#C5A059]'
                            : 'bg-white dark:bg-[#0F2138] border-[#EAE2D3] dark:border-white/15'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Accessibility Quick Toggles */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/15 space-y-3">
                <p className="text-xs font-semibold flex items-center gap-1.5 text-[#183A6D] dark:text-[#C5A059]">
                  <Accessibility size={15} /> Accessibility Preferences
                </p>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-2 text-sm cursor-pointer min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={draft.defaultRoutePreference === 'step_free'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          defaultRoutePreference: e.target.checked ? 'step_free' : 'fastest',
                        })
                      }
                      className="w-4 h-4 accent-[#183A6D]"
                    />
                    <span>Prefer step-free & lift routes</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={draft.textSize === 'large'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          textSize: e.target.checked ? 'large' : 'normal',
                        })
                      }
                      className="w-4 h-4 accent-[#183A6D]"
                    />
                    <span>Larger interface text</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={draft.highContrast}
                      onChange={(e) => setDraft({ ...draft, highContrast: e.target.checked })}
                      className="w-4 h-4 accent-[#183A6D]"
                    />
                    <span>High contrast</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#EAE2D3] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 hover:bg-[#EAE2D3]/50 dark:hover:bg-white/5"
                >
                  <ChevronLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  onClick={finishOnboarding}
                  className="min-h-[48px] px-7 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2] text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <span>Enter CampusVerse</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
