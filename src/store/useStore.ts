import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Geofence, NetworkLink, MonitoringSession, LatLng } from '../types';

interface AppStore {
  // State
  geofences: Geofence[];
  links: NetworkLink[];
  sessions: MonitoringSession[];
  currentLocation: LatLng | null;
  isMonitoring: boolean;
  activeGeofenceId: string | null;

  // Geofence actions
  addGeofence: (geofence: Geofence) => void;
  updateGeofence: (id: string, updates: Partial<Geofence>) => void;
  deleteGeofence: (id: string) => void;

  // Link actions
  addLink: (link: NetworkLink) => void;
  updateLink: (id: string, updates: Partial<NetworkLink>) => void;
  deleteLink: (id: string) => void;
  toggleLink: (id: string) => void;

  // Session actions
  addSession: (session: MonitoringSession) => void;
  updateSession: (id: string, updates: Partial<MonitoringSession>) => void;
  endSession: (id: string) => void;

  // Monitoring actions
  setIsMonitoring: (isMonitoring: boolean) => void;
  setCurrentLocation: (location: LatLng | null) => void;
  setActiveGeofenceId: (id: string | null) => void;

  // Data export
  exportData: () => string;
  clearAllData: () => void;
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      geofences: [],
      links: [],
      sessions: [],
      currentLocation: null,
      isMonitoring: false,
      activeGeofenceId: null,

      // Geofence actions
      addGeofence: (geofence) =>
        set((state) => ({ geofences: [...state.geofences, geofence] })),

      updateGeofence: (id, updates) =>
        set((state) => ({
          geofences: state.geofences.map((g) =>
            g.id === id ? { ...g, ...updates } : g
          ),
        })),

      deleteGeofence: (id) =>
        set((state) => ({
          geofences: state.geofences.filter((g) => g.id !== id),
          sessions: state.sessions.filter((s) => s.geofenceId !== id),
        })),

      // Link actions
      addLink: (link) =>
        set((state) => ({ links: [...state.links, link] })),

      updateLink: (id, updates) =>
        set((state) => ({
          links: state.links.map((l) =>
            l.id === id ? { ...l, ...updates } : l
          ),
        })),

      deleteLink: (id) =>
        set((state) => ({
          links: state.links.filter((l) => l.id !== id),
        })),

      toggleLink: (id) =>
        set((state) => ({
          links: state.links.map((l) =>
            l.id === id ? { ...l, enabled: !l.enabled } : l
          ),
        })),

      // Session actions
      addSession: (session) =>
        set((state) => ({ sessions: [...state.sessions, session] })),

      updateSession: (id, updates) =>
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        })),

      endSession: (id) =>
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === id
              ? { ...s, isActive: false, endTime: new Date() }
              : s
          ),
        })),

      // Monitoring actions
      setIsMonitoring: (isMonitoring) => set({ isMonitoring }),
      setCurrentLocation: (location) => set({ currentLocation: location }),
      setActiveGeofenceId: (id) => set({ activeGeofenceId: id }),

      // Data export
      exportData: () => {
        const state = get();
        return JSON.stringify(
          {
            geofences: state.geofences,
            links: state.links,
            sessions: state.sessions,
            exportedAt: new Date().toISOString(),
          },
          null,
          2
        );
      },

      clearAllData: () =>
        set({
          geofences: [],
          links: [],
          sessions: [],
          isMonitoring: false,
          activeGeofenceId: null,
        }),
    }),
    {
      name: 'connectivity-auditor-storage',
    }
  )
);
