import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, Trash2, Play, Square } from 'lucide-react';
import type { Geofence, NetworkLink, TimeWindow } from '../types';
import { useStore } from '../store/useStore';
import { formatTimeWindow } from '../utils/geofence';

interface GeofencePanelProps {
  onStartDrawing: () => void;
  onStopDrawing: () => void;
  isDrawing: boolean;
}

export function GeofencePanel({ onStartDrawing, onStopDrawing, isDrawing }: GeofencePanelProps) {
  const { geofences, deleteGeofence, links } = useStore();
  const [selectedGeofence, setSelectedGeofence] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this geofence?')) {
      deleteGeofence(id);
      if (selectedGeofence === id) {
        setSelectedGeofence(null);
      }
    }
  };

  const selectedGeo = geofences.find((g) => g.id === selectedGeofence);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Geofences</CardTitle>
        <CardDescription>Define areas to monitor connectivity</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        <div className="space-y-4">
          <Button
            onClick={isDrawing ? onStopDrawing : onStartDrawing}
            className="w-full"
            variant={isDrawing ? 'destructive' : 'default'}
          >
            {isDrawing ? (
              <>
                <Square className="mr-2 h-4 w-4" />
                Cancel Drawing
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Draw New Geofence
              </>
            )}
          </Button>

          {isDrawing && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md text-sm">
              Click on the map to draw a polygon. Complete the polygon by clicking the first point again.
            </div>
          )}

          <div className="space-y-2">
            {geofences.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No geofences yet. Draw one on the map to get started.
              </p>
            ) : (
              geofences.map((geofence) => (
                <div
                  key={geofence.id}
                  className={`p-3 border rounded-md cursor-pointer transition-colors ${
                    selectedGeofence === geofence.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted'
                  }`}
                  onClick={() => setSelectedGeofence(geofence.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{geofence.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {geofence.polygon.length} points
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Sampling: every {geofence.samplingFrequency}s
                      </p>
                      {geofence.activeLinks.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Links: {geofence.activeLinks.length} active
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(geofence.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedGeo && (
            <div className="mt-4 p-4 border rounded-md space-y-3">
              <h4 className="font-semibold">Geofence Details</h4>

              <div>
                <Label className="text-xs text-muted-foreground">Name</Label>
                <p className="text-sm">{selectedGeo.name}</p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Min Dwell Duration</Label>
                <p className="text-sm">{selectedGeo.minDwellDuration}s</p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Sampling Frequency</Label>
                <p className="text-sm">Every {selectedGeo.samplingFrequency}s</p>
              </div>

              {selectedGeo.timeWindows.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Time Windows</Label>
                  <div className="text-sm space-y-1 mt-1">
                    {selectedGeo.timeWindows.map((tw) => (
                      <div key={tw.id}>{formatTimeWindow(tw)}</div>
                    ))}
                  </div>
                </div>
              )}

              {selectedGeo.activeLinks.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Active Links</Label>
                  <div className="text-sm space-y-1 mt-1">
                    {selectedGeo.activeLinks.map((linkId) => {
                      const link = links.find((l) => l.id === linkId);
                      return link ? (
                        <div key={linkId} className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: link.color }}
                          />
                          {link.name}
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
