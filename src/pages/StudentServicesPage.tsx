import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Navigation,
  Phone,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { CampusLocation, ServiceTicket, UserPreferences } from '../types/campus';
import { CAMPUS_LOCATIONS, getFloorLabel } from '../data/campusLocations';
import { CAMPUS_NOTICES } from '../data/campusLife';
import { DEPARTMENTS, MASTER_INSTITUTION } from '../data/departments';
import { InstitutionalLogo } from '../components/common/InstitutionalLogo';
import { CampusIcon } from '../components/icons/CampusIcon';

interface StudentServicesPageProps {
  prefs: UserPreferences;
  tickets: ServiceTicket[];
  onSubmitTicket: (ticket: Omit<ServiceTicket, 'id' | 'createdAt' | 'status'>) => void;
  onNavigateToLocation: (loc: CampusLocation) => void;
}

export const StudentServicesPage: React.FC<StudentServicesPageProps> = ({
  prefs,
  tickets,
  onSubmitTicket,
  onNavigateToLocation,
}) => {
  const [noticeFilter, setNoticeFilter] = useState<string>('All');
  const [ticketType, setTicketType] = useState<ServiceTicket['type']>('Helpdesk');
  const [subject, setSubject] = useState('');
  const [department, setDepartment] = useState('Administration / Student Section');
  const [message, setMessage] = useState('');
  const [submittedBanner, setSubmittedBanner] = useState(false);

  const userDept = DEPARTMENTS.find((d) => d.id === prefs.departmentId) ?? DEPARTMENTS[0];

  const keyServiceOfficeIds = [
    'room-011-012',
    'room-003',
    'room-014',
    'room-215',
    'room-018',
    'room-020',
  ];

  const serviceOffices = keyServiceOfficeIds
    .map((id) => CAMPUS_LOCATIONS.find((l) => l.id === id))
    .filter((l): l is CampusLocation => Boolean(l));

  const filteredNotices =
    noticeFilter === 'All'
      ? CAMPUS_NOTICES
      : CAMPUS_NOTICES.filter((n) => n.category === noticeFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    onSubmitTicket({
      type: ticketType,
      subject: subject.trim(),
      department,
      message: message.trim(),
    });
    setSubject('');
    setMessage('');
    setSubmittedBanner(true);
    setTimeout(() => setSubmittedBanner(false), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-[#9A6B32] dark:text-[#C5A059]">
          Sample Prototype Services · Integration-Ready for Official Institutional ERP
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Student Services
        </h1>
        <p className="text-sm text-[#2B303A]/80 dark:text-[#EAE2D3]/75 max-w-2xl">
          Quick access to institutional offices, sample academic notices, examination and placement
          guidance, and local helpdesk requests.
        </p>
      </div>

      {/* Digital Student ID Card (Sample Prototype) + Campus Contact Card */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-[#0B192C] text-[#FAF7F2] p-6 border border-[#C5A059]/45 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <InstitutionalLogo
                src={MASTER_INSTITUTION.logoPath}
                alt={MASTER_INSTITUTION.shortName}
                size="md"
              />
              <div>
                <p className="text-[11px] font-medium text-[#C5A059] uppercase tracking-wider">
                  Digital Campus Pass · Sample Preview
                </p>
                <h2 className="font-display font-semibold text-base sm:text-lg leading-snug">
                  {MASTER_INSTITUTION.fullName}
                </h2>
              </div>
            </div>
            <InstitutionalLogo src={userDept.logoPath} alt={userDept.code} size="sm" />
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-white/15">
            <div>
              <p className="text-[11px] text-[#EAE2D3]/65">Name</p>
              <p className="font-display font-semibold text-base mt-0.5">{prefs.displayName}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#EAE2D3]/65">Role & Department</p>
              <p className="text-sm font-medium mt-0.5 capitalize">
                {prefs.role} · {userDept.code}
                {prefs.role === 'student' && prefs.academicYear !== 'N/A'
                  ? ` (${prefs.academicYear})`
                  : ''}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#EAE2D3]/65">Prototype ID</p>
              <p className="text-sm font-semibold text-[#C5A059] tabular-nums mt-0.5">
                VPP-DEMO-2026
              </p>
            </div>
          </div>

          <p className="text-[11px] text-[#EAE2D3]/65 flex items-center gap-1.5">
            <ShieldAlert size={13} className="text-[#C5A059] shrink-0" />
            <span>
              Prototype display only — does not access live university or college student records.
            </span>
          </p>
        </div>

        {/* Institutional Contact & Emergency Information */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="font-display font-semibold text-lg">Campus Address & Contacts</h2>
            <p className="text-xs text-[#2B303A]/80 dark:text-[#EAE2D3]/80 leading-relaxed flex items-start gap-2">
              <MapPin size={15} className="text-[#183A6D] dark:text-[#C5A059] shrink-0 mt-0.5" />
              <span>{MASTER_INSTITUTION.address}</span>
            </p>
          </div>

          <dl className="space-y-2.5 pt-3 border-t border-[#EAE2D3] dark:border-white/10 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[#2B303A]/70 dark:text-[#EAE2D3]/70">Reception & Waiting</dt>
              <dd className="font-semibold tabular-nums">Room 016 · Ground A-Wing</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#2B303A]/70 dark:text-[#EAE2D3]/70">First Aid / Medical</dt>
              <dd className="font-semibold tabular-nums">Room 018 · Ground A-Wing</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#2B303A]/70 dark:text-[#EAE2D3]/70">Security Desk (24×7)</dt>
              <dd className="font-semibold tabular-nums">Room 020 · Main Entrance</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#2B303A]/70 dark:text-[#EAE2D3]/70">National Emergency</dt>
              <dd className="font-semibold text-[#7A1C24] dark:text-[#FCA5A5] tabular-nums flex items-center gap-1">
                <Phone size={12} /> 112 / 108
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Verified Administrative & Student Service Offices */}
      <section className="space-y-3.5">
        <h2 className="font-display text-xl font-semibold">
          Verified Service Offices on Campus
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviceOffices.map((office) => (
            <div
              key={office.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-white/8 text-[#183A6D] dark:text-[#C5A059] flex items-center justify-center shrink-0">
                  <CampusIcon name={office.icon} size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65 tabular-nums">
                    Room {office.roomCode} · {getFloorLabel(office.floor)}
                  </p>
                  <h3 className="font-display font-semibold text-sm leading-snug mt-0.5">
                    {office.name}
                  </h3>
                  <p className="text-xs text-[#2B303A]/75 dark:text-[#EAE2D3]/75 mt-1 line-clamp-2">
                    {office.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-[#EAE2D3]/80 dark:border-white/10">
                <span className="text-[11px] text-[#2B303A]/65 dark:text-[#EAE2D3]/60 tabular-nums">
                  {office.hours}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateToLocation(office)}
                  className="text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline flex items-center gap-1"
                >
                  <Navigation size={12} /> Route
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Split: Notices + Helpdesk/Complaint Desk */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Important Notices */}
        <section className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">Important Notices</h2>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Academic', 'Examination', 'Scholarship', 'Placement'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNoticeFilter(cat)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    noticeFilter === cat
                      ? 'bg-[#0B192C] text-[#FAF7F2] dark:bg-[#C5A059] dark:text-[#0B192C]'
                      : 'bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#EAE2D3] dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 overflow-hidden">
            {filteredNotices.map((n) => {
              const loc = n.officeLocationId
                ? CAMPUS_LOCATIONS.find((l) => l.id === n.officeLocationId)
                : undefined;
              return (
                <article key={n.id} className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                    <span className="font-semibold text-[#183A6D] dark:text-[#C5A059]">
                      {n.category} · Sample Notice
                    </span>
                    <span className="tabular-nums">{n.date}</span>
                  </div>
                  <h3 className="font-display font-semibold text-base">{n.title}</h3>
                  <p className="text-xs text-[#2B303A]/85 dark:text-[#EAE2D3]/80 leading-relaxed">
                    {n.summary}
                  </p>
                  {loc && (
                    <button
                      type="button"
                      onClick={() => onNavigateToLocation(loc)}
                      className="pt-1 text-xs font-semibold text-[#183A6D] dark:text-[#C5A059] hover:underline flex items-center gap-1"
                    >
                      <Navigation size={12} /> Navigate to {loc.name}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Student Helpdesk, Feedback & Complaint Desk */}
        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0F2138] border border-[#EAE2D3] dark:border-white/12 p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold">
              Student Helpdesk, Feedback & Complaint Desk
            </h2>
            <p className="text-xs text-[#2B303A]/70 dark:text-[#EAE2D3]/70 mt-1">
              Submissions are saved locally in this prototype. Connect institutional backend APIs to route directly to college offices.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(['Helpdesk', 'Feedback', 'Complaint'] as ServiceTicket['type'][]).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTicketType(tp)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    ticketType === tp
                      ? 'bg-[#183A6D] text-[#FAF7F2] border-[#183A6D]'
                      : 'border-[#EAE2D3] dark:border-white/15 hover:bg-[#FAF7F2] dark:hover:bg-white/5'
                  }`}
                >
                  {tp}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="service-dept" className="block text-xs font-medium mb-1">
                Target Office
              </label>
              <select
                id="service-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
              >
                <option>Administration / Student Section (011–013)</option>
                <option>Examination Section (003)</option>
                <option>Training & Placement Cell (215)</option>
                <option>Central Library (113)</option>
                <option>Campus Facilities & Maintenance</option>
              </select>
            </div>

            <div>
              <label htmlFor="service-subject" className="block text-xs font-medium mb-1">
                Subject
              </label>
              <input
                id="service-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your request or feedback"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
              />
            </div>

            <div>
              <label htmlFor="service-msg" className="block text-xs font-medium mb-1">
                Details
              </label>
              <textarea
                id="service-msg"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Include room numbers, dates, or specific details..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#081220] border border-[#EAE2D3] dark:border-white/15 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#183A6D] dark:bg-[#C5A059] dark:text-[#0B192C] text-[#FAF7F2] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Send size={15} />
              <span>Submit {ticketType} Request</span>
            </button>

            {submittedBanner && (
              <p className="text-xs text-[#164A41] dark:text-emerald-400 flex items-center gap-1.5 font-medium">
                <CheckCircle2 size={15} /> Saved to your local CampusVerse request log.
              </p>
            )}
          </form>

          {tickets.length > 0 && (
            <div className="pt-4 border-t border-[#EAE2D3] dark:border-white/10 space-y-2.5">
              <h3 className="text-xs font-semibold text-[#2B303A]/70 dark:text-[#EAE2D3]/70">
                Your Recent Local Submissions ({tickets.length})
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {tickets.map((tk) => (
                  <div
                    key={tk.id}
                    className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-white/5 border border-[#EAE2D3]/80 dark:border-white/10"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#2B303A]/70 dark:text-[#EAE2D3]/65">
                      <span className="font-semibold text-[#183A6D] dark:text-[#C5A059]">
                        {tk.type} · {tk.department}
                      </span>
                      <span>{tk.createdAt}</span>
                    </div>
                    <p className="text-xs font-semibold mt-0.5">{tk.subject}</p>
                    <p className="text-[11px] text-[#2B303A]/75 dark:text-[#EAE2D3]/70 mt-0.5">
                      {tk.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
