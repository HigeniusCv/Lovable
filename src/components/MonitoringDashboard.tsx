import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useStore } from '../store/useStore';
import { formatSpeed, formatLatency, getQualityRating } from '../utils/connectivity';
import type { GeofenceAnalysis, LinkComparison } from '../types';
import { Download } from 'lucide-react';
import { Button } from './ui/button';

export function MonitoringDashboard() {
  const { geofences, links, sessions, exportData } = useStore();

  const analysis = useMemo<GeofenceAnalysis[]>(() => {
    return geofences.map((geofence) => {
      const geofenceSessions = sessions.filter(
        (s) => s.geofenceId === geofence.id
      );

      const allMetrics = geofenceSessions.flatMap((s) => s.metrics);

      const linkComparisons: LinkComparison[] = geofence.activeLinks.map(
        (linkId) => {
          const link = links.find((l) => l.id === linkId);
          const linkMetrics = allMetrics.filter((m) => m.linkId === linkId);

          if (linkMetrics.length === 0) {
            return {
              linkId,
              linkName: link?.name || 'Unknown',
              avgDownloadSpeed: 0,
              avgUploadSpeed: 0,
              avgLatency: 0,
              avgPacketLoss: 0,
              avgSignalStrength: 0,
              minDownloadSpeed: 0,
              maxDownloadSpeed: 0,
              minLatency: 0,
              maxLatency: 0,
              sampleCount: 0,
              dataPoints: [],
            };
          }

          const avg = (arr: number[]) =>
            arr.reduce((a, b) => a + b, 0) / arr.length;

          return {
            linkId,
            linkName: link?.name || 'Unknown',
            avgDownloadSpeed: avg(linkMetrics.map((m) => m.downloadSpeed)),
            avgUploadSpeed: avg(linkMetrics.map((m) => m.uploadSpeed)),
            avgLatency: avg(linkMetrics.map((m) => m.latency)),
            avgPacketLoss: avg(linkMetrics.map((m) => m.packetLoss)),
            avgSignalStrength: avg(linkMetrics.map((m) => m.signalStrength)),
            minDownloadSpeed: Math.min(
              ...linkMetrics.map((m) => m.downloadSpeed)
            ),
            maxDownloadSpeed: Math.max(
              ...linkMetrics.map((m) => m.downloadSpeed)
            ),
            minLatency: Math.min(...linkMetrics.map((m) => m.latency)),
            maxLatency: Math.max(...linkMetrics.map((m) => m.latency)),
            sampleCount: linkMetrics.length,
            dataPoints: linkMetrics,
          };
        }
      );

      const timestamps = allMetrics.map((m) => m.timestamp.getTime());
      const timeRange = {
        start: timestamps.length > 0 ? new Date(Math.min(...timestamps)) : new Date(),
        end: timestamps.length > 0 ? new Date(Math.max(...timestamps)) : new Date(),
      };

      return {
        geofenceId: geofence.id,
        geofenceName: geofence.name,
        timeRange,
        linkComparisons,
        totalSamples: allMetrics.length,
      };
    });
  }, [geofences, links, sessions]);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `connectivity-data-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (analysis.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Monitoring Dashboard</CardTitle>
          <CardDescription>No data available yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Create geofences and start monitoring to see analytics here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
        <Button onClick={handleExport} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Data
        </Button>
      </div>

      <Tabs defaultValue={analysis[0]?.geofenceId || ''}>
        <TabsList>
          {analysis.map((a) => (
            <TabsTrigger key={a.geofenceId} value={a.geofenceId}>
              {a.geofenceName}
            </TabsTrigger>
          ))}
        </TabsList>

        {analysis.map((geoAnalysis) => (
          <TabsContent key={geoAnalysis.geofenceId} value={geoAnalysis.geofenceId}>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Samples</CardDescription>
                  <CardTitle className="text-3xl">
                    {geoAnalysis.totalSamples}
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Active Links</CardDescription>
                  <CardTitle className="text-3xl">
                    {geoAnalysis.linkComparisons.length}
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Avg Download Speed</CardDescription>
                  <CardTitle className="text-2xl">
                    {formatSpeed(
                      geoAnalysis.linkComparisons.reduce(
                        (sum, l) => sum + l.avgDownloadSpeed,
                        0
                      ) / geoAnalysis.linkComparisons.length
                    )}
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Avg Latency</CardDescription>
                  <CardTitle className="text-2xl">
                    {formatLatency(
                      Math.round(
                        geoAnalysis.linkComparisons.reduce(
                          (sum, l) => sum + l.avgLatency,
                          0
                        ) / geoAnalysis.linkComparisons.length
                      )
                    )}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle>Download Speed Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={geoAnalysis.linkComparisons}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="linkName" />
                      <YAxis label={{ value: 'Mbps', angle: -90, position: 'insideLeft' }} />
                      <Tooltip />
                      <Bar dataKey="avgDownloadSpeed" fill="#3B82F6" name="Avg Download" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Latency Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={geoAnalysis.linkComparisons}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="linkName" />
                      <YAxis label={{ value: 'ms', angle: -90, position: 'insideLeft' }} />
                      <Tooltip />
                      <Bar dataKey="avgLatency" fill="#EF4444" name="Avg Latency" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Link Performance Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {geoAnalysis.linkComparisons.map((link) => {
                    const linkData = links.find((l) => l.id === link.linkId);
                    return (
                      <div key={link.linkId} className="border rounded-md p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: linkData?.color }}
                          />
                          <h4 className="font-semibold">{link.linkName}</h4>
                          <span className="text-sm text-muted-foreground">
                            ({link.sampleCount} samples)
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Avg Download</p>
                            <p className="font-medium">
                              {formatSpeed(link.avgDownloadSpeed)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Avg Upload</p>
                            <p className="font-medium">
                              {formatSpeed(link.avgUploadSpeed)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Avg Latency</p>
                            <p className="font-medium">
                              {formatLatency(Math.round(link.avgLatency))}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Avg Signal</p>
                            <p className="font-medium">
                              {link.avgSignalStrength.toFixed(0)} dBm
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
