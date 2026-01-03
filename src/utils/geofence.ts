import type { LatLng, Geofence, TimeWindow } from '../types';

/**
 * Check if a point is inside a polygon using ray-casting algorithm
 */
export function isPointInPolygon(point: LatLng, polygon: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    const intersect =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Calculate distance between two points using Haversine formula
 */
export function calculateDistance(point1: LatLng, point2: LatLng): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (point1.lat * Math.PI) / 180;
  const φ2 = (point2.lat * Math.PI) / 180;
  const Δφ = ((point2.lat - point1.lat) * Math.PI) / 180;
  const Δλ = ((point2.lng - point1.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Check if current time is within any of the time windows
 */
export function isInTimeWindow(timeWindows: TimeWindow[]): boolean {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return timeWindows.some((window) => {
    if (!window.dayOfWeek.includes(dayOfWeek)) return false;

    return currentTime >= window.startTime && currentTime <= window.endTime;
  });
}

/**
 * Check if a geofence is currently active
 */
export function isGeofenceActive(
  geofence: Geofence,
  currentLocation: LatLng | null
): boolean {
  if (!currentLocation) return false;

  const isInside = isPointInPolygon(currentLocation, geofence.polygon);
  const isInTime =
    geofence.timeWindows.length === 0 ||
    isInTimeWindow(geofence.timeWindows);

  return isInside && isInTime;
}

/**
 * Find all active geofences for current location and time
 */
export function findActiveGeofences(
  geofences: Geofence[],
  currentLocation: LatLng | null
): Geofence[] {
  if (!currentLocation) return [];

  return geofences.filter((geofence) =>
    isGeofenceActive(geofence, currentLocation)
  );
}

/**
 * Calculate polygon center (centroid)
 */
export function calculatePolygonCenter(polygon: LatLng[]): LatLng {
  if (polygon.length === 0) return { lat: 0, lng: 0 };

  let latSum = 0;
  let lngSum = 0;

  polygon.forEach((point) => {
    latSum += point.lat;
    lngSum += point.lng;
  });

  return {
    lat: latSum / polygon.length,
    lng: lngSum / polygon.length,
  };
}

/**
 * Format time window for display
 */
export function formatTimeWindow(window: TimeWindow): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayStr = window.dayOfWeek.map((d) => days[d]).join(', ');
  return `${dayStr} ${window.startTime} - ${window.endTime}`;
}
