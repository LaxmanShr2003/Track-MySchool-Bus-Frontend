export interface BusRoute {
  id: number;
  routeName: string;
  startingPointName: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  checkpoints: Array<{
    id: number;
    lat: number;
    lng: number;
    label: string;
    order: number;
  }>;
  routeAssignment: Array<{
    id: number;
    busId: string;
    driverId: string;
    students: Array<{ id: number; name: string; studentId: string }>;
    assignedDate: string;
    endDate?: string;
    assignmentStatus: string;
  }>;
  startLat: number;
  endLng: number;
  createdAt: string;
}

export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface OptimizedRoute {
  coordinates: Array<[number, number]>; // [lat, lng] pairs
  distance: number;
  duration: number;
}

import apiClient from './apiClient';

class TrackBusService {

  async fetchAllBusRoutes(): Promise<BusRoute[]> {
    try {
      const response = await apiClient.get('/bus-routes');
      const data = response.data;
      
      // Handle different API response formats
      if (Array.isArray(data)) {
        return data;
      } else if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) {
        return data.data;
      } else if (data && typeof data === 'object' && 'routes' in data && Array.isArray(data.routes)) {
        return data.routes;
      } else {
        console.error('Unexpected API response format:', data);
        return [];
      }
    } catch (error) {
      console.error('Error fetching bus routes:', error);
      throw error;
    }
  }

  async fetchBusRouteById(routeId: number): Promise<BusRoute> {
    try {
      const response = await apiClient.get(`/bus-routes/${routeId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching bus route:', error);
      throw error;
    }
  }

  async getOptimizedRoute(points: RoutePoint[]): Promise<OptimizedRoute> {
    try {
      const apiKey = import.meta.env.VITE_ORS_API_KEY;
      if (!apiKey) {
        throw new Error('OpenRouteService API key not found');
      }

      const coords = points.map(p => [p.lng, p.lat]); // ORS expects [lng, lat]
      const body = {
        coordinates: coords,
        format: 'geojson',
      };

      const response = await apiClient.post('https://api.openrouteservice.org/v2/directions/driving-car/geojson', body, {
        headers: {
          'Authorization': apiKey,
        },
      });

      const data = response.data;
      const geoCoords = data.features[0].geometry.coordinates;
      const coordinates = geoCoords.map(([lng, lat]: [number, number]) => [lat, lng]);
      
      return {
        coordinates,
        distance: data.features[0].properties.summary.distance,
        duration: data.features[0].properties.summary.duration
      };
    } catch (error) {
      console.error('Error fetching optimized route:', error);
      // Fallback to straight line route
      return {
        coordinates: points.map(p => [p.lat, p.lng]),
        distance: 0,
        duration: 0
      };
    }
  }

  // Helper methods
  getStudentCount(route: BusRoute): number {
    return route.routeAssignment.reduce((total, assignment) => {
      return total + (assignment.students?.length || 0);
    }, 0);
  }

  getRouteCode(routeId: number): string {
    return `RT-${routeId.toString().padStart(3, '0')}`;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400';
      case 'INACTIVE':
        return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400';
      case 'DRAFT':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-400';
    }
  }

  prepareRoutePoints(route: BusRoute): RoutePoint[] {
    const points: RoutePoint[] = [];
    
    // Add starting point
    if (route.startLat && route.endLng) {
      points.push({ lat: route.startLat, lng: route.endLng });
    }
    
    // Add checkpoints
    route.checkpoints.forEach((checkpoint) => {
      points.push({ lat: checkpoint.lat, lng: checkpoint.lng });
    });
    
    // Add starting point again to complete the loop
    if (route.startLat && route.endLng) {
      points.push({ lat: route.startLat, lng: route.endLng });
    }
    
    return points;
  }
}

export const trackBusService = new TrackBusService(); 