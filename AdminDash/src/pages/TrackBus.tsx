import React from 'react';
import { FiNavigation } from 'react-icons/fi';
import { useTrackBusController } from '../controller/trackBus/useTrackBusController';
import RouteCard from '../components/trackBus/RouteCard';
import RouteMapView from '../components/trackBus/RouteMapView';

const TrackBus: React.FC = () => {
  const {
    // State
    busRoutes,
    loading,
    error,
    selectedRoute,
    showMap,
    optimizedRoute,
    loadingRoute,

    // Actions
    handleViewRoute,
    handleCloseMap,
    handleRetryConnection,

    // Helper methods
    getStudentCount,
    getRouteCode,
    getStatusColor,
  } = useTrackBusController();

  // Show map view if route is selected
  if (showMap && selectedRoute) {
    return (
      <RouteMapView
        route={selectedRoute}
        onClose={handleCloseMap}
        optimizedRoute={optimizedRoute}
        loadingRoute={loadingRoute}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Bus Route Tracking</h1>
        <p className="text-gray-600 dark:text-gray-400">
          View and track all registered bus routes with interactive maps
        </p>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center justify-between">
            <p className="text-red-800 dark:text-red-200">{error}</p>
            <button
              onClick={handleRetryConnection}
              className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading bus routes...</p>
          </div>
        </div>
      ) : !Array.isArray(busRoutes) || busRoutes.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <FiNavigation className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">No Routes Found</h3>
            <p className="text-gray-500 dark:text-gray-500">No active bus routes are currently available.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">
          {busRoutes.map((route) => (
            <RouteCard
              key={route.id}
              route={route}
              onViewRoute={handleViewRoute}
              getStatusColor={getStatusColor}
              getStudentCount={getStudentCount}
              getRouteCode={getRouteCode}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TrackBus; 