import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { isGeofenceActive } from '../utils/geofence';
import { collectConnectivityMetrics } from '../utils/connectivity';
import type { MonitoringSession, ConnectivityMetrics } from '../types';

export function useMonitoring() {
  const {
    geofences,
    links,
    currentLocation,
    setCurrentLocation,
    isMonitoring,
    setIsMonitoring,
    activeGeofenceId,
    setActiveGeofenceId,
    sessions,
    addSession,
    updateSession,
  } = useStore();

  const locationWatchId = useRef<number | null>(null);
  const monitoringIntervals = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const dwellTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Get current location
  useEffect(() => {
    if (isMonitoring) {
      if ('geolocation' in navigator) {
        locationWatchId.current = navigator.geolocation.watchPosition(
          (position) => {
            setCurrentLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            console.error('Geolocation error:', error);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          }
        );
      }
    } else {
      if (locationWatchId.current !== null) {
        navigator.geolocation.clearWatch(locationWatchId.current);
        locationWatchId.current = null;
      }
    }

    return () => {
      if (locationWatchId.current !== null) {
        navigator.geolocation.clearWatch(locationWatchId.current);
      }
    };
  }, [isMonitoring, setCurrentLocation]);

  // Monitor geofence entry/exit
  useEffect(() => {
    if (!isMonitoring || !currentLocation) return;

    // Check which geofences are active
    const activeGeofences = geofences.filter((geofence) =>
      isGeofenceActive(geofence, currentLocation)
    );

    // Handle entering a geofence
    activeGeofences.forEach((geofence) => {
      if (activeGeofenceId === geofence.id) return; // Already monitoring this one

      // Clear any existing dwell timer for this geofence
      const existingTimer = dwellTimers.current.get(geofence.id);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      // Set dwell timer
      const timer = setTimeout(() => {
        startMonitoringSession(geofence.id);
      }, geofence.minDwellDuration * 1000);

      dwellTimers.current.set(geofence.id, timer);
    });

    // Handle exiting geofences
    if (activeGeofenceId && !activeGeofences.find((g) => g.id === activeGeofenceId)) {
      stopMonitoringSession(activeGeofenceId);
    }

    // Clear dwell timers for geofences we're no longer in
    dwellTimers.current.forEach((timer, geofenceId) => {
      if (!activeGeofences.find((g) => g.id === geofenceId)) {
        clearTimeout(timer);
        dwellTimers.current.delete(geofenceId);
      }
    });
  }, [currentLocation, isMonitoring, geofences, activeGeofenceId]);

  const startMonitoringSession = (geofenceId: string) => {
    const geofence = geofences.find((g) => g.id === geofenceId);
    if (!geofence) return;

    // Create new session
    const session: MonitoringSession = {
      id: `session-${Date.now()}`,
      geofenceId,
      startTime: new Date(),
      isActive: true,
      metrics: [],
    };

    addSession(session);
    setActiveGeofenceId(geofenceId);

    // Start collecting metrics for each active link
    geofence.activeLinks.forEach((linkId) => {
      const link = links.find((l) => l.id === linkId && l.enabled);
      if (!link) return;

      const intervalId = setInterval(async () => {
        if (!currentLocation) return;

        try {
          const metrics = await collectConnectivityMetrics(
            linkId,
            geofenceId,
            currentLocation,
            10 // Assume 10m accuracy
          );

          // Add metrics to session
          const currentSession = sessions.find((s) => s.id === session.id);
          if (currentSession) {
            updateSession(session.id, {
              metrics: [...currentSession.metrics, metrics],
            });
          }
        } catch (error) {
          console.error('Error collecting metrics:', error);
        }
      }, geofence.samplingFrequency * 1000);

      monitoringIntervals.current.set(`${geofenceId}-${linkId}`, intervalId);
    });
  };

  const stopMonitoringSession = (geofenceId: string) => {
    // Clear all intervals for this geofence
    monitoringIntervals.current.forEach((interval, key) => {
      if (key.startsWith(geofenceId)) {
        clearInterval(interval);
        monitoringIntervals.current.delete(key);
      }
    });

    // End the active session
    const activeSession = sessions.find(
      (s) => s.geofenceId === geofenceId && s.isActive
    );
    if (activeSession) {
      updateSession(activeSession.id, {
        isActive: false,
        endTime: new Date(),
      });
    }

    setActiveGeofenceId(null);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      monitoringIntervals.current.forEach((interval) => clearInterval(interval));
      dwellTimers.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const startMonitoring = () => {
    setIsMonitoring(true);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    monitoringIntervals.current.forEach((interval) => clearInterval(interval));
    dwellTimers.current.forEach((timer) => clearTimeout(timer));
    monitoringIntervals.current.clear();
    dwellTimers.current.clear();
    if (activeGeofenceId) {
      stopMonitoringSession(activeGeofenceId);
    }
  };

  return {
    startMonitoring,
    stopMonitoring,
    isMonitoring,
    currentLocation,
    activeGeofenceId,
  };
}
