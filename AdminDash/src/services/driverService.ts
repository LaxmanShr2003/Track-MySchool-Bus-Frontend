import apiClient from './apiClient';

export const getDrivers = async () => {
  try {
    const response = await apiClient.get('/drivers');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createDriver = async (driverData: any) => {
  try {
    let response;
    if (driverData.driverProfileImg instanceof File) {
      const data = new FormData();
      Object.entries(driverData).forEach(([key, value]) => {
        if (key === 'driverProfileImg' && value instanceof File) {
          data.append('driverProfileImg', value);
        } else if (key === 'isAssigned' && value !== null && value !== undefined) {
          const assignedValue = value === true || value === 'true' ? 1 : 0;
          data.append('isAssigned', assignedValue.toString());
        } else if (value !== null && value !== undefined && typeof value !== 'object') {
          data.append(key, value as string);
        }
      });
      response = await apiClient.post('/driver', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    } else {
      response = await apiClient.post('/driver', driverData);
    }
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateDriver = async (id: string, driverData: any) => {
  try {
    let response;
    if (driverData.driverProfileImg instanceof File) {
      const data = new FormData();
      Object.entries(driverData).forEach(([key, value]) => {
        if (key === 'driverProfileImg' && value instanceof File) {
          data.append('driverProfileImg', value);
        } else if (key === 'isAssigned' && value !== null && value !== undefined) {
          const assignedValue = value === true || value === 'true' ? 1 : 0;
          data.append('isAssigned', assignedValue.toString());
        } else if (value !== null && value !== undefined && typeof value !== 'object') {
          data.append(key, value as string);
        }
      });
      response = await apiClient.patch(`/driver/update/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    } else {
      response = await apiClient.patch(`/driver/update/${id}`, driverData);
    }
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteDriver = async (id: string) => {
  try {
    const response = await apiClient.delete(`/driver/delete/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}; 