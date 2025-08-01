
import apiClient from './apiClient';
import type { Student, StudentFormData } from '../controller/student/useStudentController';

export const getStudents = async (): Promise<Student[]> => {
  try {
    const response = await apiClient.get('/students');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createStudent = async (studentData: StudentFormData): Promise<Student> => {
  try {
    let dataToSend: FormData | StudentFormData;
    if (studentData.studentProfileImg) {
      dataToSend = new FormData();
      Object.entries(studentData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (dataToSend instanceof FormData) {
            if (value instanceof File) {
              dataToSend.append(key, value);
            } else if (typeof value === 'boolean') {
              dataToSend.append(key, value ? 'true' : 'false');
            } else {
              dataToSend.append(key, value.toString());
            }
          }
        }
      });
    } else {
      dataToSend = studentData;
    }
    const response = await apiClient.post('/student', dataToSend, {
      headers: dataToSend instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateStudent = async (id: string, studentData: StudentFormData): Promise<Student> => {
  try {
    let dataToSend: FormData | StudentFormData;
    if (studentData.studentProfileImg) {
      dataToSend = new FormData();
      Object.entries(studentData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (dataToSend instanceof FormData) {
            if (value instanceof File) {
              dataToSend.append(key, value);
            } else if (typeof value === 'boolean') {
              dataToSend.append(key, value ? 'true' : 'false');
            } else {
              dataToSend.append(key, value.toString());
            }
          }
        }
      });
    } else {
      dataToSend = studentData;
    }
    const response = await apiClient.patch(`/student/update/${id}`, dataToSend, {
      headers: dataToSend instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteStudent = async (id: string): Promise<{ message: string }> => {
  try {
    const response = await apiClient.delete(`/student/delete/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}; 