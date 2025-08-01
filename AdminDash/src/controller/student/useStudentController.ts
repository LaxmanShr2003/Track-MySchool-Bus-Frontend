import { useState, useEffect } from 'react';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../../services/studentService';
import { useToast } from '../../contexts/ToastContext';

// --- Types ---
export interface Student {
  id: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  guardianName: string;
  profileImageUrl: string;
  isAssigned: boolean;
  role: string;
  password: string;
  createdAt: string;
  updatedAt: string;
  updateAt: string;
  gender: string;
  level: string;
  age: number;
}

export type StudentFormData = {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  guardianName: string;
  studentProfileImg?: File | null;
  isAssigned?: boolean;
  gender: string;
  level: string;
  age: string;
};

export const emptyStudent: StudentFormData = {
  firstName: '',
  lastName: '',
  email: '',
  mobileNumber: '',
  address: '',
  guardianName: '',
  studentProfileImg: null,
  isAssigned: false,
  gender: '',
  level: '',
  age: '',
};

export function useStudentController() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAssignedOnly, setShowAssignedOnly] = useState(false);

  const { showSuccess, showError } = useToast();

  // Fetch students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await getStudents();
      // If API returns { success, message }, extract message
      const studentsList = Array.isArray(data) ? data : (data as any).message;
      setStudents(studentsList);
      setCurrentPage(1);
    } catch (error: any) {
      if (error.code === 'ERR_NETWORK') {
        showError('Connection Error', 'Cannot connect to API server. Please ensure the server is running.');
      } else if (error.response) {
        showError('API Error', `${error.response.status} - ${error.response.data?.message || 'Unknown error'}`);
      } else {
        showError('Error', 'Could not fetch student data. Please check the API connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    // eslint-disable-next-line
  }, []);

  // Filtering and pagination
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      searchTerm === '' ||
      student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.mobileNumber.includes(searchTerm) ||
      student.guardianName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAssignedFilter = !showAssignedOnly || student.isAssigned;
    return matchesSearch && matchesAssignedFilter;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  // Pagination handlers
  const handlePageChange = (pageNumber: number) => setCurrentPage(pageNumber);
  const handlePreviousPage = () => setCurrentPage((prev) => Math.max(1, prev - 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  const resetPagination = () => setCurrentPage(1);

  // Search and filter handlers
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    resetPagination();
  };
  const handleAssignedFilterChange = (checked: boolean) => {
    setShowAssignedOnly(checked);
    resetPagination();
  };
  const clearFilters = () => {
    setSearchTerm('');
    setShowAssignedOnly(false);
    resetPagination();
  };

  // CRUD Handlers
  const handleAddStudent = async (formData: StudentFormData) => {
    try {
      await createStudent(formData);
      showSuccess('Student Added', 'Student has been added successfully.');
      fetchStudents();
    } catch (error: any) {
      if (error.response && error.response.data?.errors) {
        // Validation errors
        const errors: { [key: string]: string } = {};
        error.response.data.errors.forEach((validationError: any) => {
          const fieldName = validationError.path?.[0] || 'field';
          const errorMessage = validationError.message || 'Validation error';
          errors[fieldName] = errorMessage;
        });
        setValidationErrors(errors);
      } else {
        showError('Add Failed', error.response?.data?.message || 'Failed to add student.');
      }
    }
  };

  const handleEditStudent = async (id: string, formData: StudentFormData) => {
    try {
      await updateStudent(id, formData);
      showSuccess('Student Updated', 'Student has been updated successfully.');
      fetchStudents();
    } catch (error: any) {
      if (error.response && error.response.data?.errors) {
        // Validation errors
        const errors: { [key: string]: string } = {};
        error.response.data.errors.forEach((validationError: any) => {
          const fieldName = validationError.path?.[0] || 'field';
          const errorMessage = validationError.message || 'Validation error';
          errors[fieldName] = errorMessage;
        });
        setValidationErrors(errors);
      } else {
        showError('Update Failed', error.response?.data?.message || 'Failed to update student.');
      }
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      await deleteStudent(id);
      showSuccess('Student Deleted', 'Student has been deleted successfully.');
      fetchStudents();
    } catch (error: any) {
      showError('Delete Failed', error.response?.data?.message || 'Failed to delete student.');
    }
  };

  return {
    students,
    loading,
    validationErrors,
    setValidationErrors,
    currentPage,
    itemsPerPage,
    searchTerm,
    showAssignedOnly,
    filteredStudents,
    currentStudents,
    totalPages,
    handlePageChange,
    handlePreviousPage,
    handleNextPage,
    handleSearchChange,
    handleAssignedFilterChange,
    clearFilters,
    handleAddStudent,
    handleEditStudent,
    handleDeleteStudent,
    fetchStudents,
    emptyStudent,
  };
} 