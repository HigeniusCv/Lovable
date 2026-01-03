import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, Trash2, Power } from 'lucide-react';
import type { NetworkLink, ProviderType } from '../types';
import { useStore } from '../store/useStore';

const PROVIDER_COLORS = [
  '#EF4444', // red
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#8B5CF6', // violet
  '#EC4899', // pink
];

export function LinkManagement() {
  const { links, addLink, deleteLink, toggleLink } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newLink, setNewLink] = useState({
    name: '',
    provider: 'verizon' as ProviderType,
    providerName: '',
  });

  const handleAdd = () => {
    if (!newLink.name.trim()) return;

    const link: NetworkLink = {
      id: `link-${Date.now()}`,
      name: newLink.name,
      provider: newLink.provider,
      providerName: newLink.providerName || newLink.provider,
      enabled: true,
      color: PROVIDER_COLORS[links.length % PROVIDER_COLORS.length],
    };

    addLink(link);
    setNewLink({ name: '', provider: 'verizon', providerName: '' });
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this link?')) {
      deleteLink(id);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Network Links</CardTitle>
        <CardDescription>Configure providers to monitor</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Button
            onClick={() => setIsAdding(!isAdding)}
            variant={isAdding ? 'secondary' : 'default'}
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            {isAdding ? 'Cancel' : 'Add Network Link'}
          </Button>

          {isAdding && (
            <div className="p-4 border rounded-md space-y-3">
              <div>
                <Label htmlFor="link-name">Link Name</Label>
                <Input
                  id="link-name"
                  placeholder="e.g., Verizon Primary"
                  value={newLink.name}
                  onChange={(e) =>
                    setNewLink({ ...newLink, name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="provider-type">Provider Type</Label>
                <select
                  id="provider-type"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={newLink.provider}
                  onChange={(e) =>
                    setNewLink({
                      ...newLink,
                      provider: e.target.value as ProviderType,
                    })
                  }
                >
                  <option value="verizon">Verizon</option>
                  <option value="esim">eSIM Provider</option>
                  <option value="starlink">Starlink</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <Label htmlFor="provider-name">Provider Name (Optional)</Label>
                <Input
                  id="provider-name"
                  placeholder="e.g., AT&T, T-Mobile"
                  value={newLink.providerName}
                  onChange={(e) =>
                    setNewLink({ ...newLink, providerName: e.target.value })
                  }
                />
              </div>

              <Button onClick={handleAdd} className="w-full">
                Add Link
              </Button>
            </div>
          )}

          <div className="space-y-2">
            {links.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No links configured. Add one to start monitoring.
              </p>
            ) : (
              links.map((link) => (
                <div
                  key={link.id}
                  className="p-3 border rounded-md flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: link.color }}
                    />
                    <div>
                      <p className="font-medium">{link.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {link.providerName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleLink(link.id)}
                      title={link.enabled ? 'Disable' : 'Enable'}
                    >
                      <Power
                        className={`h-4 w-4 ${
                          link.enabled ? 'text-green-600' : 'text-gray-400'
                        }`}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(link.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
