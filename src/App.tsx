import { useState } from 'react';
import { MapView } from './components/MapView';
import { GeofencePanel } from './components/GeofencePanel';
import { LinkManagement } from './components/LinkManagement';
import { MonitoringDashboard } from './components/MonitoringDashboard';
import { GeofenceConfigDialog } from './components/GeofenceConfigDialog';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { useMonitoring } from './hooks/useMonitoring';
import { useStore } from './store/useStore';
import { Activity, Map, Link, BarChart3 } from 'lucide-react';
import type { LatLng } from './types';

function App() {
  const { geofences, links } = useStore();
  const { startMonitoring, stopMonitoring, isMonitoring, currentLocation, activeGeofenceId } =
    useMonitoring();

  const [isDrawing, setIsDrawing] = useState(false);
  const [pendingPolygon, setPendingPolygon] = useState<LatLng[] | null>(null);
  const [activeTab, setActiveTab] = useState('map');

  const handlePolygonComplete = (path: LatLng[]) => {
    setPendingPolygon(path);
    setIsDrawing(false);
  };

  const handleCancelConfig = () => {
    setPendingPolygon(null);
  };

  const handleSaveConfig = () => {
    setPendingPolygon(null);
  };

  const handleStartDrawing = () => {
    setIsDrawing(true);
  };

  const handleStopDrawing = () => {
    setIsDrawing(false);
  };

  const mapPolygons = geofences.map((geofence) => {
    const link = links.find((l) => geofence.activeLinks.includes(l.id));
    return {
      id: geofence.id,
      path: geofence.polygon,
      color: link?.color || '#3B82F6',
      name: geofence.name,
    };
  });

  const activeGeofence = geofences.find((g) => g.id === activeGeofenceId);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Connectivity Auditor</h1>
              <p className="text-sm text-muted-foreground">
                Geofence-based network performance monitoring
              </p>
            </div>
            <div className="flex items-center gap-4">
              {isMonitoring && activeGeofence && (
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="font-medium">Monitoring: {activeGeofence.name}</span>
                </div>
              )}
              <Button
                onClick={isMonitoring ? stopMonitoring : startMonitoring}
                variant={isMonitoring ? 'destructive' : 'default'}
                size="lg"
              >
                {isMonitoring ? (
                  <>
                    <Activity className="mr-2 h-5 w-5" />
                    Stop Monitoring
                  </>
                ) : (
                  <>
                    <Activity className="mr-2 h-5 w-5" />
                    Start Monitoring
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="map">
              <Map className="mr-2 h-4 w-4" />
              Map
            </TabsTrigger>
            <TabsTrigger value="links">
              <Link className="mr-2 h-4 w-4" />
              Links
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart3 className="mr-2 h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="flex-1 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
              <div className="lg:col-span-2 h-[600px] lg:h-full">
                <MapView
                  polygons={mapPolygons}
                  onPolygonComplete={handlePolygonComplete}
                  currentLocation={currentLocation}
                  drawingMode={isDrawing}
                />
              </div>
              <div className="h-[600px] lg:h-full overflow-auto">
                <GeofencePanel
                  onStartDrawing={handleStartDrawing}
                  onStopDrawing={handleStopDrawing}
                  isDrawing={isDrawing}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="links" className="flex-1 mt-4">
            <div className="max-w-2xl mx-auto">
              <LinkManagement />
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="flex-1 mt-4 overflow-auto">
            <MonitoringDashboard />
          </TabsContent>
        </Tabs>
      </main>

      {/* Geofence Configuration Dialog */}
      {pendingPolygon && (
        <GeofenceConfigDialog
          polygon={pendingPolygon}
          onCancel={handleCancelConfig}
          onSave={handleSaveConfig}
        />
      )}

      {/* Footer */}
      <footer className="border-t bg-card py-3">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div>
              {geofences.length} geofence{geofences.length !== 1 ? 's' : ''} · {links.length} link
              {links.length !== 1 ? 's' : ''}
            </div>
            {currentLocation && (
              <div>
                Location: {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
