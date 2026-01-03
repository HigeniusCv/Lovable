# Connectivity Auditor - Geofence Network Analysis

A comprehensive web application for empirically comparing network carrier performance across user-defined geographic boundaries (geofences) over time.

## Features

### Core Capabilities

- **Geofence Management**: Draw custom polygons on Google Maps to define monitoring areas
- **Multi-Provider Support**: Monitor and compare multiple network providers simultaneously
  - Verizon
  - eSIM providers
  - Starlink
  - Custom providers
- **Real-time Monitoring**: Automatic connectivity testing when inside geofences
- **Comprehensive Metrics**: Track key network performance indicators
  - Download/Upload speed (Mbps)
  - Latency (ms)
  - Jitter
  - Packet loss (%)
  - Signal strength (dBm)
  - Signal quality
  - Network type (4G, 5G, LTE, etc.)

### Advanced Configuration

- **Time Windows**: Define specific days and times for monitoring
- **Dwell Duration**: Set minimum time to stay in area before monitoring starts
- **Sampling Frequency**: Configure how often metrics are collected
- **Link Assignment**: Choose which network links to monitor per geofence

### Analytics & Visualization

- **Comparative Analytics**: Side-by-side comparison of providers
- **Interactive Charts**: Download speed and latency visualizations
- **Performance Metrics**: Average, min, and max values for all metrics
- **Data Export**: Export collected data as JSON for further analysis

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS with custom design system
- **Maps**: Google Maps JavaScript API with Drawing Library
- **Charts**: Recharts for data visualization
- **State Management**: Zustand with persistence
- **UI Components**: Radix UI primitives

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Google Maps API key with the following APIs enabled:
  - Maps JavaScript API
  - Drawing Library
  - Geometry Library

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Lovable
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Add your Google Maps API key to `.env`:
```env
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage Guide

### 1. Configure Network Links

Before creating geofences, add the network providers you want to monitor:

1. Navigate to the **Links** tab
2. Click **Add Network Link**
3. Enter details:
   - Link name (e.g., "Verizon Primary")
   - Provider type (Verizon, eSIM, Starlink, Other)
   - Optional custom provider name
4. Click **Add Link**

Each link is assigned a unique color for visualization.

### 2. Create Geofences

Define geographic areas to monitor:

1. Go to the **Map** tab
2. Click **Draw New Geofence**
3. Click points on the map to create a polygon
4. Complete the polygon by clicking the first point again
5. Configure geofence settings:
   - **Name**: Descriptive name for the area
   - **Min Dwell Duration**: Minimum seconds to stay in area before monitoring
   - **Sampling Frequency**: How often (in seconds) to collect metrics
   - **Active Links**: Select which providers to monitor
   - **Time Windows** (optional): Restrict monitoring to specific days/times
6. Click **Save Geofence**

### 3. Start Monitoring

1. Ensure geolocation permissions are granted
2. Click **Start Monitoring** in the header
3. Enter a geofence area
4. Wait for the dwell duration to elapse
5. Metrics will be collected automatically at the configured sampling frequency

### 4. View Analytics

1. Navigate to the **Analytics** tab
2. Select a geofence to view its data
3. Review:
   - Overall statistics (total samples, average speeds, latency)
   - Comparative charts (download speed, latency by provider)
   - Detailed performance metrics per link
4. Export data using the **Export Data** button

## Data Collection

### Metrics Collected

For each sample, the following metrics are recorded:

```typescript
{
  timestamp: Date,
  linkId: string,
  geofenceId: string,
  downloadSpeed: number,    // Mbps
  uploadSpeed: number,      // Mbps
  latency: number,          // ms
  jitter: number,           // ms
  packetLoss: number,       // percentage
  signalStrength: number,   // dBm
  signalQuality: number,    // 0-100
  networkType: string,      // e.g., "4G", "5G"
  location: { lat, lng },
  accuracy: number          // meters
}
```

### Data Storage

- All data is stored locally in browser IndexedDB via Zustand persist
- No data is sent to external servers
- Export functionality generates JSON files for backup/analysis

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

**Note**: Requires browsers with support for:
- Geolocation API
- Network Information API (for enhanced metrics)
- Local Storage/IndexedDB

## Limitations

### Current Implementation

This is a **web-based prototype** with the following limitations:

1. **Simulated Radio Metrics**: Signal strength and quality are estimated based on Network Information API data. Native mobile implementations would provide actual radio metrics via platform APIs.

2. **Speed Testing**: Uses small file downloads for speed estimation. Production implementations should use dedicated speed test servers.

3. **Single Link at a Time**: Web browsers don't support selecting specific network interfaces. Native mobile apps can bind to specific SIM slots or interfaces.

4. **Background Monitoring**: Limited by browser tab lifecycle. Mobile apps can run in background.

### Recommended Production Enhancements

For production deployment, consider:

- Native mobile app (iOS/Android) for true multi-SIM support
- Integration with carrier-specific APIs for detailed radio metrics
- Dedicated speed test infrastructure
- Background service for continuous monitoring
- Cloud sync for multi-device data aggregation

## API Keys & Security

**Important**: Never commit your `.env` file with actual API keys.

For production:
- Restrict Google Maps API key to specific domains
- Enable only required Google Maps APIs
- Set up API usage quotas and monitoring
- Consider backend proxy for API key protection

## Development

### Project Structure

```
src/
├── components/        # React components
│   ├── ui/           # Reusable UI components
│   ├── MapView.tsx   # Google Maps integration
│   ├── GeofencePanel.tsx
│   ├── LinkManagement.tsx
│   ├── MonitoringDashboard.tsx
│   └── GeofenceConfigDialog.tsx
├── hooks/            # Custom React hooks
│   └── useMonitoring.ts
├── store/            # Zustand state management
│   └── useStore.ts
├── types/            # TypeScript type definitions
│   └── index.ts
├── utils/            # Utility functions
│   ├── geofence.ts   # Geofence calculations
│   └── connectivity.ts # Network metrics
├── lib/              # Third-party library configs
├── App.tsx           # Main application component
├── main.tsx          # Application entry point
└── index.css         # Global styles
```

### Adding New Features

The codebase is designed for extensibility:

- **New Metrics**: Add to `ConnectivityMetrics` type and update `collectConnectivityMetrics()`
- **New Providers**: Add to `ProviderType` and update UI accordingly
- **Custom Analysis**: Create new components using existing session data

## License

GNU General Public License v3.0 - See LICENSE file for details.

## Support

For issues, questions, or contributions, please open an issue on the repository.

## Roadmap

Future enhancements:

- [ ] Native mobile applications (iOS/Android)
- [ ] Real radio metrics integration
- [ ] Cloud data synchronization
- [ ] Advanced analytics (heatmaps, trend analysis)
- [ ] Automated reporting
- [ ] Multi-user collaboration
- [ ] API for programmatic access
- [ ] Integration with network monitoring tools

---

Built with modern web technologies for comprehensive network performance analysis.
