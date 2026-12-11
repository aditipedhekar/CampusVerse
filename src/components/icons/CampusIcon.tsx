import React from 'react';
import {
  Accessibility,
  Atom,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Calendar,
  Car,
  Code2,
  Compass,
  Cpu,
  CreditCard,
  Cross,
  DoorOpen,
  Dumbbell,
  FileCheck2,
  FlaskConical,
  Frame,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Landmark,
  Layers,
  Map as MapIcon,
  MapPin,
  Mic2,
  Monitor,
  Navigation,
  NotebookPen,
  Palette,
  Presentation,
  Printer,
  Route,
  Server,
  ShieldAlert,
  Sofa,
  Trophy,
  Users,
  Utensils,
  Wifi,
  Wrench,
} from 'lucide-react';

interface CampusIconProps {
  name: string;
  size?: number;
  className?: string;
}

/**
 * Unified CampusVerse Iconography System
 * Implements the geometric 2pt uniform-stroke language defined across Parts 1–3
 * of the CampusVerse Campus Icon Library (Sections A–I).
 */
export const CampusIcon: React.FC<CampusIconProps> = ({
  name,
  size = 20,
  className = '',
}) => {
  const strokeWidth = 1.85;

  // Custom architectural SVG icons for key wayfinding elements (Elevator, Stairs, Washroom)
  if (name === 'elevator') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M9 5l1.5-2L12 5" />
        <path d="M15 3l-1.5 2L12 3" />
        <rect x="5" y="8" width="14" height="13" rx="2" />
        <line x1="12" y1="8" x2="12" y2="21" />
        <circle cx="9" cy="12" r="1" />
        <circle cx="15" cy="12" r="1" />
      </svg>
    );
  }

  if (name === 'stairs') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M4 20h4v-4h4v-4h4V8h4" />
        <path d="M4 13l7-7" />
        <path d="M7 6h4v4" />
      </svg>
    );
  }

  if (name === 'washroom') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="7.5" cy="5.5" r="2" />
        <path d="M5 10.5h5v4.5H8.5V20h-2v-5H5z" />
        <line x1="12" y1="4" x2="12" y2="20" strokeDasharray="2 2" />
        <circle cx="16.5" cy="5.5" r="2" />
        <path d="M14.5 10.5h4l1 5.5h-2v4h-2v-4h-2z" />
      </svg>
    );
  }

  const map: Record<string, React.ReactNode> = {
    main_entrance: <DoorOpen size={size} strokeWidth={strokeWidth} className={className} />,
    map: <MapIcon size={size} strokeWidth={strokeWidth} className={className} />,
    navigation: <Compass size={size} strokeWidth={strokeWidth} className={className} />,
    route: <Route size={size} strokeWidth={strokeWidth} className={className} />,
    location: <MapPin size={size} strokeWidth={strokeWidth} className={className} />,
    building: <Building2 size={size} strokeWidth={strokeWidth} className={className} />,
    ramp: <Accessibility size={size} strokeWidth={strokeWidth} className={className} />,
    floor: <Layers size={size} strokeWidth={strokeWidth} className={className} />,
    library: <BookOpen size={size} strokeWidth={strokeWidth} className={className} />,
    digital_library: <Monitor size={size} strokeWidth={strokeWidth} className={className} />,
    classroom: <Presentation size={size} strokeWidth={strokeWidth} className={className} />,
    seminar_hall: <Mic2 size={size} strokeWidth={strokeWidth} className={className} />,
    auditorium: <Landmark size={size} strokeWidth={strokeWidth} className={className} />,
    computer_lab: <Monitor size={size} strokeWidth={strokeWidth} className={className} />,
    coding_lab: <Code2 size={size} strokeWidth={strokeWidth} className={className} />,
    software_lab: <Code2 size={size} strokeWidth={strokeWidth} className={className} />,
    electronics_lab: <Cpu size={size} strokeWidth={strokeWidth} className={className} />,
    physics_lab: <Atom size={size} strokeWidth={strokeWidth} className={className} />,
    lab: <FlaskConical size={size} strokeWidth={strokeWidth} className={className} />,
    workshop: <Wrench size={size} strokeWidth={strokeWidth} className={className} />,
    robotics_lab: <Cpu size={size} strokeWidth={strokeWidth} className={className} />,
    project_room: <Palette size={size} strokeWidth={strokeWidth} className={className} />,
    exhibition: <Frame size={size} strokeWidth={strokeWidth} className={className} />,
    canteen: <Utensils size={size} strokeWidth={strokeWidth} className={className} />,
    stationery: <NotebookPen size={size} strokeWidth={strokeWidth} className={className} />,
    student_lounge: <Sofa size={size} strokeWidth={strokeWidth} className={className} />,
    principal: <GraduationCap size={size} strokeWidth={strokeWidth} className={className} />,
    admin_office: <Building2 size={size} strokeWidth={strokeWidth} className={className} />,
    dept_office: <Landmark size={size} strokeWidth={strokeWidth} className={className} />,
    faculty_room: <Users size={size} strokeWidth={strokeWidth} className={className} />,
    exam_dept: <FileCheck2 size={size} strokeWidth={strokeWidth} className={className} />,
    placement: <Briefcase size={size} strokeWidth={strokeWidth} className={className} />,
    accounts: <CreditCard size={size} strokeWidth={strokeWidth} className={className} />,
    conference: <Users size={size} strokeWidth={strokeWidth} className={className} />,
    reception: <HelpCircle size={size} strokeWidth={strokeWidth} className={className} />,
    stores: <Building2 size={size} strokeWidth={strokeWidth} className={className} />,
    scholarship: <Award size={size} strokeWidth={strokeWidth} className={className} />,
    first_aid: <Cross size={size} strokeWidth={strokeWidth} className={className} />,
    security: <ShieldAlert size={size} strokeWidth={strokeWidth} className={className} />,
    server_room: <Server size={size} strokeWidth={strokeWidth} className={className} />,
    wifi: <Wifi size={size} strokeWidth={strokeWidth} className={className} />,
    printer: <Printer size={size} strokeWidth={strokeWidth} className={className} />,
    sports_ground: <Trophy size={size} strokeWidth={strokeWidth} className={className} />,
    sports: <Trophy size={size} strokeWidth={strokeWidth} className={className} />,
    gym: <Dumbbell size={size} strokeWidth={strokeWidth} className={className} />,
    parking: <Car size={size} strokeWidth={strokeWidth} className={className} />,
    bus_stop: <Bus size={size} strokeWidth={strokeWidth} className={className} />,
    atm: <CreditCard size={size} strokeWidth={strokeWidth} className={className} />,
    hackathon: <Code2 size={size} strokeWidth={strokeWidth} className={className} />,
    cultural: <Palette size={size} strokeWidth={strokeWidth} className={className} />,
    volunteer: <HeartHandshake size={size} strokeWidth={strokeWidth} className={className} />,
    events: <Calendar size={size} strokeWidth={strokeWidth} className={className} />,
  };

  return (
    <span className="inline-flex items-center justify-center shrink-0" aria-hidden="true">
      {map[name] ?? <Navigation size={size} strokeWidth={strokeWidth} className={className} />}
    </span>
  );
};

/**
 * Custom geometric emblem for ORBI — the CampusVerse AI Assistant.
 */
export const OrbiMark: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2" />
    <ellipse
      cx="16"
      cy="16"
      rx="13"
      ry="5.5"
      transform="rotate(-28 16 16)"
      stroke="#C5A059"
      strokeWidth="1.8"
    />
    <circle cx="16" cy="16" r="3.2" fill="currentColor" />
    <circle cx="24.5" cy="11.5" r="2" fill="#C5A059" />
  </svg>
);

export function getCategoryAccentClass(category: string): string {
  switch (category) {
    case 'academic':
      return 'bg-[#183A6D]/10 text-[#183A6D] dark:bg-[#183A6D]/30 dark:text-[#93B8F0]';
    case 'facility':
      return 'bg-[#164A41]/10 text-[#164A41] dark:bg-[#164A41]/30 dark:text-[#6EE7B7]';
    case 'administrative':
      return 'bg-[#0B192C]/10 text-[#0B192C] dark:bg-white/10 dark:text-[#EAE2D3]';
    case 'technology':
      return 'bg-[#262254]/10 text-[#262254] dark:bg-[#262254]/40 dark:text-[#C4B5FD]';
    case 'safety':
      return 'bg-[#7A1C24]/10 text-[#7A1C24] dark:bg-[#7A1C24]/30 dark:text-[#FCA5A5]';
    case 'transport':
      return 'bg-[#9A6B32]/12 text-[#9A6B32] dark:bg-[#C5A059]/20 dark:text-[#E5C687]';
    default:
      return 'bg-[#0B192C]/8 text-[#0B192C] dark:bg-white/10 dark:text-[#FAF7F2]';
  }
}
