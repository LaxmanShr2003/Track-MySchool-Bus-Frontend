import apiClient from './apiClient';

export const getBusRoutes = async () => {
  try {
    const response = await apiClient.get('/bus-routes');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createBusRoute = async (routeData: any) => {
  try {
    const response = await apiClient.post('/bus-route', routeData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateBusRoute = async (id: string, routeData: any) => {
  try {
    const response = await apiClient.put(`/bus-routes/${id}`, routeData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteBusRoute = async (id: string) => {
  try {
    const response = await apiClient.delete(`/bus-routes/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}; 