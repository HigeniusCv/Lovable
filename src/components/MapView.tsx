import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import type { LatLng } from '../types';

interface MapViewProps {
  center?: LatLng;
  zoom?: number;
  polygons?: Array<{
    id: string;
    path: LatLng[];
    color: string;
    name: string;
  }>;
  onPolygonComplete?: (path: LatLng[]) => void;
  currentLocation?: LatLng | null;
  drawingMode?: boolean;
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY';

export function MapView({
  center = { lat: 37.7749, lng: -122.4194 }, // San Francisco default
  zoom = 13,
  polygons = [],
  onPolygonComplete,
  currentLocation,
  drawingMode = false,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [drawingManager, setDrawingManager] = useState<google.maps.drawing.DrawingManager | null>(null);
  const polygonRefs = useRef<Map<string, google.maps.Polygon>>(new Map());
  const currentLocationMarker = useRef<google.maps.Marker | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;

    const loader = new Loader({
      apiKey: GOOGLE_MAPS_API_KEY,
      version: 'weekly',
      libraries: ['drawing', 'geometry'],
    });

    loader.load().then(() => {
      const mapInstance = new google.maps.Map(mapRef.current!, {
        center,
        zoom,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
      });

      setMap(mapInstance);

      // Initialize drawing manager
      const drawingMgr = new google.maps.drawing.DrawingManager({
        drawingMode: null,
        drawingControl: false,
        polygonOptions: {
          fillColor: '#2196F3',
          fillOpacity: 0.3,
          strokeWeight: 2,
          strokeColor: '#2196F3',
          editable: true,
          draggable: true,
        },
      });

      drawingMgr.setMap(mapInstance);
      setDrawingManager(drawingMgr);

      // Handle polygon complete
      google.maps.event.addListener(
        drawingMgr,
        'polygoncomplete',
        (polygon: google.maps.Polygon) => {
          const path = polygon.getPath();
          const coordinates: LatLng[] = [];

          for (let i = 0; i < path.getLength(); i++) {
            const point = path.getAt(i);
            coordinates.push({
              lat: point.lat(),
              lng: point.lng(),
            });
          }

          onPolygonComplete?.(coordinates);
          polygon.setMap(null); // Remove the drawn polygon
          drawingMgr.setDrawingMode(null);
        }
      );
    });
  }, []);

  // Update drawing mode
  useEffect(() => {
    if (!drawingManager) return;

    if (drawingMode) {
      drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
    } else {
      drawingManager.setDrawingMode(null);
    }
  }, [drawingMode, drawingManager]);

  // Render polygons
  useEffect(() => {
    if (!map) return;

    // Remove polygons that no longer exist
    const currentIds = new Set(polygons.map((p) => p.id));
    for (const [id, polygon] of polygonRefs.current) {
      if (!currentIds.has(id)) {
        polygon.setMap(null);
        polygonRefs.current.delete(id);
      }
    }

    // Add or update polygons
    polygons.forEach((polygonData) => {
      let polygon = polygonRefs.current.get(polygonData.id);

      if (!polygon) {
        polygon = new google.maps.Polygon({
          paths: polygonData.path,
          fillColor: polygonData.color,
          fillOpacity: 0.3,
          strokeColor: polygonData.color,
          strokeWeight: 2,
          editable: false,
          draggable: false,
        });

        polygon.setMap(map);
        polygonRefs.current.set(polygonData.id, polygon);

        // Add click listener to show info
        polygon.addListener('click', () => {
          const infoWindow = new google.maps.InfoWindow({
            content: `<div style="padding: 8px;"><strong>${polygonData.name}</strong></div>`,
            position: polygonData.path[0],
          });
          infoWindow.open(map);
        });
      } else {
        polygon.setPaths(polygonData.path);
        polygon.setOptions({
          fillColor: polygonData.color,
          strokeColor: polygonData.color,
        });
      }
    });
  }, [map, polygons]);

  // Update current location marker
  useEffect(() => {
    if (!map) return;

    if (currentLocation) {
      if (!currentLocationMarker.current) {
        currentLocationMarker.current = new google.maps.Marker({
          position: currentLocation,
          map,
          title: 'Current Location',
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#4285F4',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          },
        });
      } else {
        currentLocationMarker.current.setPosition(currentLocation);
      }
    } else {
      if (currentLocationMarker.current) {
        currentLocationMarker.current.setMap(null);
        currentLocationMarker.current = null;
      }
    }
  }, [map, currentLocation]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-lg border border-border overflow-hidden"
    />
  );
}
