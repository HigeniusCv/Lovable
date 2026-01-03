// Geofence and location types
export interface LatLng {
  lat: number;
  lng: number;
}

export interface Geofence {
  id: string;
  name: string;
  polygon: LatLng[];
  timeWindows: TimeWindow[];
  minDwellDuration: number; // in seconds
  samplingFrequency: number; // in seconds
  activeLinks: string[]; // IDs of active links to monitor
  createdAt: Date;
}

export interface TimeWindow {
  id: string;
  dayOfWeek: number[]; // 0-6, Sunday to Saturday
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
}

// Network provider types
export type ProviderType = 'verizon' | 'esim' | 'starlink' | 'other';

export interface NetworkLink {
  id: string;
  name: string;
  provider: ProviderType;
  providerName: string;
  simSlot?: number;
  enabled: boolean;
  color: string; // For visualization
}

// Connectivity metrics
export interface ConnectivityMetrics {
  timestamp: Date;
  linkId: string;
  geofenceId: string;

  // Speed metrics
  downloadSpeed: number; // Mbps
  uploadSpeed: number; // Mbps

  // Latency metrics
  latency: number; // ms
  jitter: number; // ms

  // Packet loss
  packetLoss: number; // percentage

  // Radio metrics (from OS APIs)
  signalStrength: number; // dBm
  signalQuality: number; // 0-100
  networkType: string; // '4G', '5G', 'LTE', 'WiFi', etc.

  // Location
  location: LatLng;
  accuracy: number; // meters
}

// Session tracking
export interface MonitoringSession {
  id: string;
  geofenceId: string;
  startTime: Date;
  endTime?: Date;
  isActive: boolean;
  metrics: ConnectivityMetrics[];
}

// Analysis results
export interface LinkComparison {
  linkId: string;
  linkName: string;

  avgDownloadSpeed: number;
  avgUploadSpeed: number;
  avgLatency: number;
  avgPacketLoss: number;
  avgSignalStrength: number;

  minDownloadSpeed: number;
  maxDownloadSpeed: number;
  minLatency: number;
  maxLatency: number;

  sampleCount: number;
  dataPoints: ConnectivityMetrics[];
}

export interface GeofenceAnalysis {
  geofenceId: string;
  geofenceName: string;
  timeRange: {
    start: Date;
    end: Date;
  };
  linkComparisons: LinkComparison[];
  totalSamples: number;
}

// UI State types
export interface AppState {
  geofences: Geofence[];
  links: NetworkLink[];
  sessions: MonitoringSession[];
  currentLocation: LatLng | null;
  isMonitoring: boolean;
}
