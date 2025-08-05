import React from 'react';
import { FiX } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import type { BusRoute, OptimizedRoute } from '../../services/trackBusService';

// Fix Leaflet marker icon import issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom marker icons
const blueIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const greenIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface RouteMapViewProps {
  route: BusRoute;
  onClose: () => void;
  optimizedRoute: OptimizedRoute | null;
  loadingRoute: boolean;
}

const RouteMapView: React.FC<RouteMapViewProps> = ({ 
  route, 
  onClose, 
  optimizedRoute, 
  loadingRoute 
}) => {
  const startPoint = { lat: route.startLat, lng: route.endLng };
  const checkpoints = route.checkpoints || [];

  return (
    <div className="fixed inset-0 bg-white dark:bg-gray-900 z-50">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">{route.routeName}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Route Code: {`RT-${route.id.toString().padStart(3, '0')}`}
              </p>
            </div>
          </div>
          
          {/* Route Info */}
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span>{checkpoints.length} checkpoints</span>
            {optimizedRoute && (
              <span>
                Distance: {(optimizedRoute.distance / 1000).toFixed(1)} km
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative h-[calc(100vh-80px)]">
        <MapContainer
          center={startPoint}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* Route Path */}
          {!loadingRoute && optimizedRoute && optimizedRoute.coordinates.length > 0 && (
            <Polyline 
              positions={optimizedRoute.coordinates} 
              color="blue" 
              weight={4} 
              opacity={0.7} 
            />
          )}

          {/* Starting Point Marker */}
          <Marker position={startPoint} icon={blueIcon}>
            <Popup>
              <div className="text-sm">
                <p><strong>Starting Point</strong></p>
                <p>{route.startingPointName}</p>
                <p className="text-xs text-gray-500">Loop Route Start/End</p>
                <p className="text-xs text-gray-500">
                  {startPoint.lat.toFixed(6)}, {startPoint.lng.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>

          {/* Checkpoint Markers */}
          {checkpoints.map((checkpoint) => (
            <Marker key={checkpoint.id} position={[checkpoint.lat, checkpoint.lng]} icon={greenIcon}>
              <Popup>
                <div className="text-sm">
                  <p><strong>Checkpoint #{checkpoint.order}</strong></p>
                  <p>{checkpoint.label}</p>
                  <p className="text-xs text-gray-500">
                    {checkpoint.lat.toFixed(6)}, {checkpoint.lng.toFixed(6)}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Loading Overlay */}
        {loadingRoute && (
          <div className="absolute inset-0 bg-white/70 dark:bg-gray-900/70 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading route...</p>
            </div>
          </div>
        )}

        {/* Route Legend */}
        <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 z-10">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Route Legend</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-400">Starting Point</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-400">Checkpoints</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-blue-500 rounded"></div>
              <span className="text-gray-600 dark:text-gray-400">Route Path</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteMapView; 