import type { ConnectivityMetrics, LatLng } from '../types';

/**
 * Measure network latency using ping-like HTTP request
 */
export async function measureLatency(url: string = 'https://www.google.com'): Promise<number> {
  const start = performance.now();
  try {
    await fetch(url, { method: 'HEAD', cache: 'no-cache' });
    const end = performance.now();
    return Math.round(end - start);
  } catch {
    return -1; // Error
  }
}

/**
 * Estimate download speed using a test file
 */
export async function measureDownloadSpeed(): Promise<number> {
  try {
    // Using a small image for speed test (in production, use dedicated speed test server)
    const testUrl = 'https://via.placeholder.com/1000x1000.png';
    const fileSizeInBytes = 1000 * 1000; // Approximate

    const start = performance.now();
    const response = await fetch(testUrl + '?t=' + Date.now(), { cache: 'no-cache' });
    await response.blob();
    const end = performance.now();

    const durationInSeconds = (end - start) / 1000;
    const bitsLoaded = fileSizeInBytes * 8;
    const speedBps = bitsLoaded / durationInSeconds;
    const speedMbps = speedBps / (1024 * 1024);

    return Math.round(speedMbps * 100) / 100;
  } catch {
    return -1;
  }
}

/**
 * Get network information from browser API
 */
export function getNetworkInfo(): {
  type: string;
  downlink: number;
  rtt: number;
  effectiveType: string;
} {
  // @ts-ignore - NetworkInformation API might not be in types
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

  if (connection) {
    return {
      type: connection.type || 'unknown',
      downlink: connection.downlink || 0,
      rtt: connection.rtt || 0,
      effectiveType: connection.effectiveType || 'unknown',
    };
  }

  return {
    type: 'unknown',
    downlink: 0,
    rtt: 0,
    effectiveType: 'unknown',
  };
}

/**
 * Simulate radio metrics (in production, these would come from native APIs)
 */
export function getRadioMetrics(): {
  signalStrength: number;
  signalQuality: number;
  networkType: string;
} {
  const networkInfo = getNetworkInfo();

  // Simulate signal strength based on effective type
  let signalStrength = -80; // dBm
  let signalQuality = 50;

  switch (networkInfo.effectiveType) {
    case '4g':
      signalStrength = -60 + Math.random() * 20;
      signalQuality = 80 + Math.random() * 20;
      break;
    case '3g':
      signalStrength = -80 + Math.random() * 20;
      signalQuality = 50 + Math.random() * 30;
      break;
    case '2g':
      signalStrength = -100 + Math.random() * 20;
      signalQuality = 20 + Math.random() * 30;
      break;
    case 'slow-2g':
      signalStrength = -110 + Math.random() * 10;
      signalQuality = 10 + Math.random() * 20;
      break;
  }

  return {
    signalStrength: Math.round(signalStrength),
    signalQuality: Math.round(signalQuality),
    networkType: networkInfo.effectiveType.toUpperCase(),
  };
}

/**
 * Collect comprehensive connectivity metrics
 */
export async function collectConnectivityMetrics(
  linkId: string,
  geofenceId: string,
  location: LatLng,
  accuracy: number
): Promise<ConnectivityMetrics> {
  const [latency, downloadSpeed] = await Promise.all([
    measureLatency(),
    measureDownloadSpeed(),
  ]);

  const radioMetrics = getRadioMetrics();
  const networkInfo = getNetworkInfo();

  // Simulate upload speed (typically lower than download)
  const uploadSpeed = downloadSpeed > 0 ? downloadSpeed * 0.3 : -1;

  // Simulate packet loss (in production, would need actual measurement)
  const packetLoss = latency > 200 ? Math.random() * 5 : Math.random() * 1;

  // Simulate jitter
  const jitter = latency > 0 ? latency * (0.1 + Math.random() * 0.2) : 0;

  return {
    timestamp: new Date(),
    linkId,
    geofenceId,
    downloadSpeed: Math.round(downloadSpeed * 100) / 100,
    uploadSpeed: Math.round(uploadSpeed * 100) / 100,
    latency,
    jitter: Math.round(jitter),
    packetLoss: Math.round(packetLoss * 100) / 100,
    signalStrength: radioMetrics.signalStrength,
    signalQuality: radioMetrics.signalQuality,
    networkType: radioMetrics.networkType,
    location,
    accuracy,
  };
}

/**
 * Format speed for display
 */
export function formatSpeed(mbps: number): string {
  if (mbps < 0) return 'N/A';
  if (mbps < 1) return `${Math.round(mbps * 1000)} Kbps`;
  return `${mbps.toFixed(2)} Mbps`;
}

/**
 * Format latency for display
 */
export function formatLatency(ms: number): string {
  if (ms < 0) return 'N/A';
  return `${ms} ms`;
}

/**
 * Get quality rating based on metrics
 */
export function getQualityRating(metrics: ConnectivityMetrics): {
  rating: 'excellent' | 'good' | 'fair' | 'poor';
  score: number;
} {
  let score = 100;

  // Penalize for high latency
  if (metrics.latency > 100) score -= 20;
  if (metrics.latency > 200) score -= 20;

  // Penalize for low speed
  if (metrics.downloadSpeed < 5) score -= 20;
  if (metrics.downloadSpeed < 1) score -= 20;

  // Penalize for packet loss
  score -= metrics.packetLoss * 5;

  // Penalize for weak signal
  if (metrics.signalStrength < -90) score -= 10;
  if (metrics.signalStrength < -100) score -= 10;

  score = Math.max(0, Math.min(100, score));

  let rating: 'excellent' | 'good' | 'fair' | 'poor';
  if (score >= 80) rating = 'excellent';
  else if (score >= 60) rating = 'good';
  else if (score >= 40) rating = 'fair';
  else rating = 'poor';

  return { rating, score };
}
