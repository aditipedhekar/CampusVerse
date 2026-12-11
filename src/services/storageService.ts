import {
  RecentRouteRecord,
  ServiceTicket,
  UserPreferences,
} from '../types/campus';

const STORAGE_KEYS = {
  preferences: 'campusverse_vpp_prefs_v1',
  savedLocations: 'campusverse_vpp_saved_v1',
  recentSearches: 'campusverse_vpp_searches_v1',
  recentRoutes: 'campusverse_vpp_routes_v1',
  registeredEvents: 'campusverse_vpp_events_v1',
  joinedClubs: 'campusverse_vpp_clubs_v1',
  exploredQuests: 'campusverse_vpp_quests_v1',
  tickets: 'campusverse_vpp_tickets_v1',
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  onboardingCompleted: false,
  displayName: 'Campus Explorer',
  role: 'student',
  departmentId: 'ce',
  academicYear: 'FE',
  language: 'en',
  darkMode: false,
  textSize: 'normal',
  highContrast: false,
  reducedMotion: false,
  defaultRoutePreference: 'fastest',
  voiceAssistance: false,
  notificationsEnabled: {
    events: true,
    academicNotices: true,
    campusUpdates: true,
  },
  simulateOffline: false,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

/**
 * Local offline-first persistence adapter.
 * Structured as a clean repository interface ready for future SQLite / Supabase migration.
 */
export const localCampusStore = {
  getPreferences(): UserPreferences {
    const stored = safeRead<Partial<UserPreferences>>(STORAGE_KEYS.preferences, {});
    return {
      ...DEFAULT_PREFERENCES,
      ...stored,
      notificationsEnabled: {
        ...DEFAULT_PREFERENCES.notificationsEnabled,
        ...(stored.notificationsEnabled ?? {}),
      },
    };
  },
  savePreferences(prefs: UserPreferences) {
    safeWrite(STORAGE_KEYS.preferences, prefs);
  },

  getSavedLocations(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.savedLocations, [
      'room-113',
      'room-215',
      'room-006b',
    ]);
  },
  saveSavedLocations(ids: string[]) {
    safeWrite(STORAGE_KEYS.savedLocations, ids);
  },

  getRecentSearches(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.recentSearches, [
      'Central Library 113',
      'Placement Cell',
      'Exam Section 003',
    ]);
  },
  saveRecentSearches(items: string[]) {
    safeWrite(STORAGE_KEYS.recentSearches, items.slice(0, 8));
  },

  getRecentRoutes(): RecentRouteRecord[] {
    return safeRead<RecentRouteRecord[]>(STORAGE_KEYS.recentRoutes, [
      {
        id: 'rr-default-1',
        fromName: 'Main Entrance & Reception Forecourt',
        toName: 'Central Library, Reading Room & Reference Section',
        fromNodeId: 'n-f0-entrance',
        toNodeId: 'n-f1-113',
        preference: 'fastest',
        timestamp: 'Today',
      },
    ]);
  },
  saveRecentRoutes(routes: RecentRouteRecord[]) {
    safeWrite(STORAGE_KEYS.recentRoutes, routes.slice(0, 6));
  },

  getRegisteredEvents(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.registeredEvents, ['evt-applied-art-exhibition']);
  },
  saveRegisteredEvents(ids: string[]) {
    safeWrite(STORAGE_KEYS.registeredEvents, ids);
  },

  getJoinedClubs(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.joinedClubs, ['club-acm-tech']);
  },
  saveJoinedClubs(ids: string[]) {
    safeWrite(STORAGE_KEYS.joinedClubs, ids);
  },

  getExploredQuests(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.exploredQuests, ['q-library', 'q-canteen']);
  },
  saveExploredQuests(ids: string[]) {
    safeWrite(STORAGE_KEYS.exploredQuests, ids);
  },

  getTickets(): ServiceTicket[] {
    return safeRead<ServiceTicket[]>(STORAGE_KEYS.tickets, []);
  },
  saveTickets(tickets: ServiceTicket[]) {
    safeWrite(STORAGE_KEYS.tickets, tickets);
  },

  clearAll() {
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  },
};
