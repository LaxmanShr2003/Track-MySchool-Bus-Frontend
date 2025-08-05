import { useState, useEffect, useCallback } from 'react';
import { trackBusService } from '../../services/trackBusService';
import type { BusRoute, OptimizedRoute } from '../../services/trackBusService';

interface UseTrackBusControllerReturn {
  // State
  busRoutes: BusRoute[];
  loading: boolean;
  error: string | null;
  selectedRoute: BusRoute | null;
  showMap: boolean;
  optimizedRoute: OptimizedRoute | null;
  loadingRoute: boolean;

  // Actions
  handleViewRoute: (route: BusRoute) => void;
  handleCloseMap: () => void;
  handleRetryConnection: () => void;
  
  // Helper methods
  getStudentCount: (route: BusRoute) => number;
  getRouteCode: (routeId: number) => string;
  getStatusColor: (status: string) => string;
}

export const useTrackBusController = (): UseTrackBusControllerReturn => {
  const [busRoutes, setBusRoutes] = useState<BusRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<BusRoute | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRoute | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  // Fetch all bus routes
  const fetchBusRoutes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const routes = await trackBusService.fetchAllBusRoutes();
      console.log('Fetched routes:', routes); // Debug log
      
      // Ensure routes is an array
      if (Array.isArray(routes)) {
        setBusRoutes(routes);
      } else if (routes && typeof routes === 'object' && 'data' in routes && Array.isArray((routes as any).data)) {
        // Handle case where API returns { data: [...] }
        setBusRoutes((routes as any).data);
      } else {
        console.error('Invalid routes data structure:', routes);
        setBusRoutes([]);
        setError('Invalid data format received from server.');
      }
    } catch (err) {
      setError('Failed to load bus routes. Please try again.');
      console.error('Error fetching bus routes:', err);
      setBusRoutes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load routes on component mount
  useEffect(() => {
    fetchBusRoutes();
  }, [fetchBusRoutes]);

  // Fetch optimized route when a route is selected
  useEffect(() => {
    if (selectedRoute && showMap) {
      const fetchOptimizedRoute = async () => {
        try {
          setLoadingRoute(true);
          const routePoints = trackBusService.prepareRoutePoints(selectedRoute);
          const optimized = await trackBusService.getOptimizedRoute(routePoints);
          setOptimizedRoute(optimized);
        } catch (err) {
          console.error('Error fetching optimized route:', err);
          // Fallback to straight line route
          const routePoints = trackBusService.prepareRoutePoints(selectedRoute);
          setOptimizedRoute({
            coordinates: routePoints.map(p => [p.lat, p.lng]),
            distance: 0,
            duration: 0
          });
        } finally {
          setLoadingRoute(false);
        }
      };

      fetchOptimizedRoute();
    }
  }, [selectedRoute, showMap]);

  // Actions
  const handleViewRoute = useCallback((route: BusRoute) => {
    setSelectedRoute(route);
    setShowMap(true);
  }, []);

  const handleCloseMap = useCallback(() => {
    setShowMap(false);
    setSelectedRoute(null);
    setOptimizedRoute(null);
  }, []);

  const handleRetryConnection = useCallback(() => {
    fetchBusRoutes();
  }, [fetchBusRoutes]);

  // Helper methods
  const getStudentCount = useCallback((route: BusRoute) => {
    return trackBusService.getStudentCount(route);
  }, []);

  const getRouteCode = useCallback((routeId: number) => {
    return trackBusService.getRouteCode(routeId);
  }, []);

  const getStatusColor = useCallback((status: string) => {
    return trackBusService.getStatusColor(status);
  }, []);

  return {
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
  };
}; 