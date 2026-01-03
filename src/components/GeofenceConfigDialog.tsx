import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { Geofence, TimeWindow, LatLng } from '../types';
import { useStore } from '../store/useStore';

interface GeofenceConfigDialogProps {
  polygon: LatLng[];
  onCancel: () => void;
  onSave: () => void;
}

export function GeofenceConfigDialog({
  polygon,
  onCancel,
  onSave,
}: GeofenceConfigDialogProps) {
  const { links, addGeofence } = useStore();
  const [name, setName] = useState('');
  const [minDwell, setMinDwell] = useState(30);
  const [samplingFreq, setSamplingFreq] = useState(60);
  const [selectedLinks, setSelectedLinks] = useState<string[]>([]);
  const [timeWindows, setTimeWindows] = useState<TimeWindow[]>([]);

  const handleSave = () => {
    if (!name.trim()) {
      alert('Please enter a name for the geofence');
      return;
    }

    const geofence: Geofence = {
      id: `geofence-${Date.now()}`,
      name,
      polygon,
      timeWindows,
      minDwellDuration: minDwell,
      samplingFrequency: samplingFreq,
      activeLinks: selectedLinks,
      createdAt: new Date(),
    };

    addGeofence(geofence);
    onSave();
  };

  const toggleLink = (linkId: string) => {
    setSelectedLinks((prev) =>
      prev.includes(linkId)
        ? prev.filter((id) => id !== linkId)
        : [...prev, linkId]
    );
  };

  const addTimeWindow = () => {
    const newWindow: TimeWindow = {
      id: `tw-${Date.now()}`,
      dayOfWeek: [1, 2, 3, 4, 5], // Mon-Fri
      startTime: '09:00',
      endTime: '17:00',
    };
    setTimeWindows([...timeWindows, newWindow]);
  };

  const removeTimeWindow = (id: string) => {
    setTimeWindows(timeWindows.filter((tw) => tw.id !== id));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold">Configure Geofence</h2>
            <p className="text-sm text-muted-foreground">
              Set up monitoring parameters for this area
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="geofence-name">Geofence Name</Label>
              <Input
                id="geofence-name"
                placeholder="e.g., Downtown Office Area"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="min-dwell">Min Dwell Duration (seconds)</Label>
                <Input
                  id="min-dwell"
                  type="number"
                  min="0"
                  value={minDwell}
                  onChange={(e) => setMinDwell(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Minimum time to stay in area before monitoring
                </p>
              </div>

              <div>
                <Label htmlFor="sampling-freq">Sampling Frequency (seconds)</Label>
                <Input
                  id="sampling-freq"
                  type="number"
                  min="1"
                  value={samplingFreq}
                  onChange={(e) => setSamplingFreq(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How often to collect metrics
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Active Network Links</Label>
                <span className="text-xs text-muted-foreground">
                  {selectedLinks.length} selected
                </span>
              </div>
              {links.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No links configured. Add links first in the Network Links section.
                </p>
              ) : (
                <div className="space-y-2 border rounded-md p-3">
                  {links.map((link) => (
                    <label
                      key={link.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedLinks.includes(link.id)}
                        onChange={() => toggleLink(link.id)}
                        className="rounded"
                      />
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: link.color }}
                      />
                      <span className="text-sm">{link.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Time Windows (Optional)</Label>
                <Button onClick={addTimeWindow} size="sm" variant="outline">
                  Add Window
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                Leave empty to monitor 24/7
              </p>
              {timeWindows.length > 0 && (
                <div className="space-y-2">
                  {timeWindows.map((tw, idx) => (
                    <div key={tw.id} className="border rounded-md p-3 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Window {idx + 1}</span>
                        <Button
                          onClick={() => removeTimeWindow(tw.id)}
                          size="sm"
                          variant="ghost"
                        >
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">Start Time</Label>
                          <Input
                            type="time"
                            value={tw.startTime}
                            onChange={(e) => {
                              setTimeWindows(
                                timeWindows.map((w) =>
                                  w.id === tw.id
                                    ? { ...w, startTime: e.target.value }
                                    : w
                                )
                              );
                            }}
                          />
                        </div>
                        <div>
                          <Label className="text-xs">End Time</Label>
                          <Input
                            type="time"
                            value={tw.endTime}
                            onChange={(e) => {
                              setTimeWindows(
                                timeWindows.map((w) =>
                                  w.id === tw.id
                                    ? { ...w, endTime: e.target.value }
                                    : w
                                )
                              );
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button onClick={onCancel} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Geofence</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
