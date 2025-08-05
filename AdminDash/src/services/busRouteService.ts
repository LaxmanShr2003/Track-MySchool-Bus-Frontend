import apiClient from './apiClient';

export interface Checkpoint {
  id?: number;
  lat: number;
  lng: number;
  label: string;
  order: number;
}

export interface RouteAssignment {
  id?: number;
  busId: string;
  driverId: string;
  students: string[]; // Changed from studentId to students array
  assignedDate: string;
  endDate?: string;
  assignmentStatus: 'ACTIVE' | 'INACTIVE' | 'COMPLETED';
}

export interface BusRoute {
  id: number;
  routeName: string;
  startLat?: number;
  endLng?: number;
  startingPointName: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  createdAt: string;
  updatedAt: string;
  checkpoints?: Checkpoint[];
  routeAssignment?: RouteAssignment[];
}

export interface BusRouteFormData {
  routeName: string;
  startLat: string;
  endLng: string;
  startingPointName: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  checkpoints: Checkpoint[];
  busId: string;
  driverId: string;
  studentIds: string[];
  assignedDate: string;
  endDate: string;
  assignmentStatus: 'ACTIVE' | 'INACTIVE' | 'COMPLETED';
}

// API Response interface
export interface BusRouteApiResponse {
  success: boolean;
  data: BusRoute[];
  statusCode: number;
}

export const getBusRoutes = async () => {
  try {
    const response = await apiClient.get<BusRouteApiResponse>('/bus-routes');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createBusRoute = async (routeData: BusRouteFormData) => {
  try {
    const payload = {
      ...routeData,
      startLat: parseFloat(routeData.startLat),
      endLng: parseFloat(routeData.endLng),
    };
    const response = await apiClient.post('/bus-route', payload);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateBusRoute = async (id: number, routeData: BusRouteFormData) => {
  try {
    const payload = {
      ...routeData,
      startLat: parseFloat(routeData.startLat),
      endLng: parseFloat(routeData.endLng),
    };
    const response = await apiClient.patch(`/bus-route/update/${id}`, payload);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteBusRoute = async (id: number) => {
  try {
    const response = await apiClient.delete(`/bus-route/delete/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}; 