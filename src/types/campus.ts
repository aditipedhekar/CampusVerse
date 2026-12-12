export type LanguageCode = 'en' | 'mr' | 'hi';

export type UserRole = 'student' | 'faculty' | 'visitor';

export type AcademicYear = 'FE' | 'SE' | 'TE' | 'BE' | 'FY' | 'SY' | 'TY' | 'Final Year' | 'N/A';

export type TextSizePreference = 'normal' | 'large' | 'xl';

export type RoutePreference = 'fastest' | 'step_free' | 'lift_accessible';

export type AppSection =
  | 'home'
  | 'explore'
  | 'navigate'
  | 'campus_3d'
  | 'campus_life'
  | 'profile'
  | 'services';

export type LocationCategory =
  | 'academic'
  | 'facility'
  | 'administrative'
  | 'technology'
  | 'safety'
  | 'transport';

export type VerificationStatus = 'verified_blueprint' | 'requires_verification' | 'demonstration';

export type WingId = 'A-Wing' | 'Central Wing' | 'B-Wing' | 'Campus Grounds';

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
  faculty: 'Engineering' | 'Visual Arts' | 'Architecture' | 'Law';
  established: string;
  logoPath: string;
  accentColor: string;
  description: string;
  primaryFloors: number[];
  hodOfficeRoomId?: string;
  verificationNote: string;
}

export interface CampusLocation {
  id: string;
  roomCode?: string;
  name: string;
  nameMr?: string;
  nameHi?: string;
  category: LocationCategory;
  subcategory: string;
  icon: string;
  floor: number | null; // 0 = Ground, 1..6 = Upper Floors, null = Outdoor/Unverified
  wing: WingId;
  areaSqm?: number;
  departmentId?: string;
  description: string;
  hours?: string;
  accessible: boolean;
  verificationStatus: VerificationStatus;
  mapNodeId?: string;
  // Architectural SVG coordinates on the 960x620 blueprint canvas
  mapRect?: {
    x: number;
    y: number;
    w: number;
    h: number;
    rotate?: number;
  };
  popular?: boolean;
  questLocation?: boolean;
}

export interface MapNode {
  id: string;
  label: string;
  floor: number;
  x: number;
  y: number;
  type: 'room' | 'corridor' | 'staircase' | 'lift' | 'entrance' | 'ramp' | 'washroom';
  accessible: boolean;
  wing: WingId;
  locationId?: string;
}

export interface RouteEdge {
  from: string;
  to: string;
  distanceMeters: number;
  type: 'corridor' | 'staircase' | 'lift' | 'ramp' | 'door';
  accessible: boolean;
  instructionHint?: string;
}

export interface RouteStep {
  index: number;
  fromNodeId: string;
  toNodeId: string;
  floor: number;
  toFloor: number;
  action: 'start' | 'walk' | 'turn' | 'stairs_up' | 'stairs_down' | 'lift' | 'ramp' | 'arrive';
  instruction: string;
  distanceMeters: number;
  signageCode: string;
  wing: WingId;
}

export interface CalculatedRoute {
  fromLocationName: string;
  toLocationName: string;
  fromNodeId: string;
  toNodeId: string;
  preference: RoutePreference;
  totalDistanceMeters: number;
  estimatedMinutes: number;
  floorsTraversed: number[];
  nodeIds: string[];
  steps: RouteStep[];
  isAccessible: boolean;
  isDemonstrationEstimate: boolean;
}

export interface CampusEvent {
  id: string;
  title: string;
  category:
    | 'Technical'
    | 'Cultural'
    | 'Sports'
    | 'Hackathon'
    | 'Workshop'
    | 'Seminar'
    | 'Guest Lecture'
    | 'Competition'
    | 'Exhibition';
  date: string;
  time: string;
  venueName: string;
  venueLocationId?: string;
  organizer: string;
  departmentId?: string;
  description: string;
  seatsAvailable: number;
  registeredCount: number;
  isSampleData: boolean;
}

export interface CampusClub {
  id: string;
  name: string;
  category: 'Technical' | 'Cultural' | 'Sports' | 'Volunteering' | 'Design & Arts';
  description: string;
  meetingVenue: string;
  meetingLocationId?: string;
  membersCount: number;
  departmentId?: string;
  icon: string;
}

export interface CampusNotice {
  id: string;
  title: string;
  category: 'Academic' | 'Examination' | 'Placement' | 'Scholarship' | 'General';
  date: string;
  summary: string;
  officeLocationId?: string;
  priority: 'high' | 'normal';
  isSampleData: boolean;
}

export interface QuestChallenge {
  id: string;
  title: string;
  description: string;
  locationId: string;
  xp: number;
  floorLabel: string;
  category: string;
}

export interface OrbiMessage {
  id: string;
  sender: 'user' | 'orbi';
  text: string;
  timestamp: string;
  mode?: 'gemini_live' | 'local_fallback' | 'error';
  suggestedLocationIds?: string[];
  suggestedRoute?: {
    fromId?: string;
    toId: string;
    preference?: RoutePreference;
  };
}

export interface ServiceTicket {
  id: string;
  type: 'Helpdesk' | 'Feedback' | 'Complaint';
  subject: string;
  department: string;
  message: string;
  createdAt: string;
  status: 'Submitted (Local Prototype)';
}

export interface RecentRouteRecord {
  id: string;
  fromName: string;
  toName: string;
  fromNodeId: string;
  toNodeId: string;
  preference: RoutePreference;
  timestamp: string;
}

export interface UserPreferences {
  onboardingCompleted: boolean;
  displayName: string;
  role: UserRole;
  departmentId: string;
  academicYear: AcademicYear;
  language: LanguageCode;
  darkMode: boolean;
  textSize: TextSizePreference;
  highContrast: boolean;
  reducedMotion: boolean;
  defaultRoutePreference: RoutePreference;
  voiceAssistance: boolean;
  notificationsEnabled: {
    events: boolean;
    academicNotices: boolean;
    campusUpdates: boolean;
  };
  simulateOffline: boolean;
}
