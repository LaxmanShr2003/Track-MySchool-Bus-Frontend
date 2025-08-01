import React, { useState } from 'react';
import { FiPlus, FiEdit, FiTrash2, FiCheckCircle, FiXCircle, FiEye } from 'react-icons/fi';
import Button from '../components/Button';
import Overlay from '../components/Overlay';
import ConfirmationModal from '../components/ConfirmationModal';
import MessageModal from '../components/MessageModal';
import { useStudentController, type Student, emptyStudent } from '../controller/student/useStudentController';
import { useToast } from '../contexts/ToastContext';

// Helper to get absolute image URL
const apiHostURL = import.meta.env.VITE_API_HOST_URL || 'http://192.168.1.7:3000';
const getImageUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${apiHostURL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const StudentCRUD: React.FC = () => {
  // Toast context for showing messages
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  // Unified message handler for both modal and toast
  const showMessageModal = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    switch (type) {
      case 'success':
        showSuccess(title, message);
        break;
      case 'error':
        showError(title, message);
        break;
      case 'warning':
        showWarning(title, message);
        break;
      case 'info':
        showInfo(title, message);
        break;
    }
  };

  // Controller hook
  const {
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
  } = useStudentController();

  // Modal and selection state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [messageModalData, setMessageModalData] = useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }>({ type: 'info', title: '', message: '' });

  // Helper function to show message modal when main modal is open
  const showMessageModalWithModal = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    if (isModalOpen) {
      setMessageModalData({ type, title, message });
      setIsMessageModalOpen(true);
    } else {
      showMessageModal(type, title, message);
    }
  };

  // Modal handlers
  const handleAddClick = () => {
    showMessageModalWithModal('info', 'Adding New Student', 'Opening form to add a new student...');
    setModalMode('add');
    setSelectedStudent(null);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleEditClick = (student: Student) => {
    showMessageModalWithModal('info', 'Editing Student', `Opening edit form for ${student.firstName} ${student.lastName}...`);
    setModalMode('edit');
    setSelectedStudent(student);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleViewClick = (student: Student) => {
    showMessageModalWithModal('info', 'Viewing Student Details', `Opening details for ${student.firstName} ${student.lastName}...`);
    setModalMode('view');
    setSelectedStudent(student);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleDeleteClick = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      setStudentToDelete(student);
      setIsConfirmModalOpen(true);
    }
  };
  const handleConfirmDelete = async () => {
    if (studentToDelete) {
      await handleDeleteStudent(studentToDelete.id);
      fetchStudents();
    }
    setIsConfirmModalOpen(false);
    setStudentToDelete(null);
  };
  const handleCancelDelete = () => {
    showMessageModalWithModal('info', 'Delete Cancelled', 'Student deletion was cancelled.');
    setIsConfirmModalOpen(false);
    setStudentToDelete(null);
  };
  const handleModalClose = () => {
    if (modalMode === 'add') {
      showMessageModalWithModal('info', 'Add Cancelled', 'Adding new student was cancelled.');
    } else if (modalMode === 'edit') {
      showMessageModalWithModal('info', 'Edit Cancelled', 'Student editing was cancelled.');
    }
    setIsModalOpen(false);
    setSelectedStudent(null);
    setValidationErrors({});
  };

  // Silent close (no cancel message)
  const handleModalCloseSilent = () => {
    setIsModalOpen(false);
    setSelectedStudent(null);
    setValidationErrors({});
  };

  const handleFormSubmit = async (formData: any, studentId?: string) => {
    if (modalMode === 'add') {
      await handleAddStudent(formData);
    } else if (modalMode === 'edit' && studentId) {
      await handleEditStudent(studentId, formData);
    }
    fetchStudents();
    handleModalCloseSilent();
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://dummyimage.com/40x40/cccccc/000000&text=N/A';
  };

  // Search and filter event handlers for input fields
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleSearchChange(e.target.value);
  };
  const handleAssignedFilterInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleAssignedFilterChange(e.target.checked);
  };

  // UI rendering (same as before, but using controller state/handlers)
  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Student Management</h1>
        <Button onClick={handleAddClick} className="flex items-center gap-2">
          <FiPlus /> Add Student
        </Button>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4 mb-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Search Students
            </label>
            <div className="relative">
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={handleSearchInputChange}
                placeholder="Search by name, email, username, mobile, or guardian..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex items-center gap-4">
            {/* Assigned Filter */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="assignedFilter"
                checked={showAssignedOnly}
                onChange={handleAssignedFilterInputChange}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label htmlFor="assignedFilter" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Show Assigned Only
              </label>
            </div>

            {/* Clear Filters Button */}
            {(searchTerm || showAssignedOnly) && (
              <button
                onClick={clearFilters}
                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Summary */}
        {filteredStudents.length !== students.length && (
          <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredStudents.length} of {students.length} students
            {searchTerm && ` matching "${searchTerm}"`}
            {showAssignedOnly && ' (assigned only)'}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800/50 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading students...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-8 flex flex-col items-center justify-center text-center">
            <div className="text-6xl mb-4">🧑‍🎓</div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">No Students Registered</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              It looks like there are currently no students in the system.<br />
              Click below to add your first student!
            </p>
            <Button onClick={handleAddClick} className="px-4 py-2">
              <span className="mr-2">+</span> Add Student
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">Assigned</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentStudents.map((student) => (
                <tr key={student.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white flex items-center gap-3">
                    <img className="w-8 h-8 rounded-full object-cover" src={getImageUrl(student.profileImageUrl || '')} alt={`${student.firstName} ${student.lastName}`} onError={handleImageError} />
                    {student.firstName} {student.lastName}
                  </td>
                  <td className="px-6 py-4">{student.email}</td>
                  <td className="px-6 py-4">
                    {student.isAssigned 
                      ? <FiCheckCircle title="Assigned" className="text-green-500" /> 
                      : <FiXCircle title="Not Assigned" className="text-red-500" />}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEditClick(student)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full mr-2"><FiEdit /></button>
                    <button onClick={() => handleViewClick(student)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full mr-2"><FiEye /></button>
                    <button onClick={() => handleDeleteClick(student.id)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Controls */}
      {!loading && filteredStudents.length > 0 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing {currentPage * itemsPerPage - itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredStudents.length)} of {filteredStudents.length} students
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Previous Button */}
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                currentPage === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
              }`}
            >
              Previous
            </button>

            {/* Page Numbers */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => {
                // Show first page, last page, current page, and pages around current page
                const shouldShow = 
                  pageNumber === 1 ||
                  pageNumber === totalPages ||
                  (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1);

                if (!shouldShow) {
                  // Show ellipsis
                  if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                    return (
                      <span key={`ellipsis-${pageNumber}`} className="px-2 py-1 text-gray-500">
                        ...
                      </span>
                    );
                  }
                  return null;
                }

                return (
                  <button
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                      pageNumber === currentPage
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            {/* Next Button */}
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                currentPage === totalPages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <StudentModal
          mode={modalMode}
          student={selectedStudent}
          onClose={handleModalClose}
          onSubmit={handleFormSubmit}
          showWarning={(title: string, message?: string) => showMessageModalWithModal('warning', title, message || '')}
          validationErrors={validationErrors}
          setValidationErrors={setValidationErrors}
        />
      )}

      {/* Confirmation Modal for Delete */}
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        title="Delete Student"
        message={`Are you sure you want to delete ${studentToDelete?.firstName} ${studentToDelete?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      {/* Message Modal for when main modal is open */}
      <MessageModal
        isOpen={isMessageModalOpen}
        type={messageModalData.type}
        title={messageModalData.title}
        message={messageModalData.message}
        onClose={() => setIsMessageModalOpen(false)}
      />
    </div>
  );
};

// --- Modal and Form Component ---
interface StudentModalProps {
  mode: 'add' | 'edit' | 'view';
  student: Student | null;
  onClose: () => void;
  onSubmit: (data: any, id?: string) => void;
  showWarning: (title: string, message?: string) => void;
  validationErrors: {[key: string]: string};
  setValidationErrors: (errors: {[key: string]: string}) => void;
}

const StudentModal: React.FC<StudentModalProps> = ({ mode, student, onClose, onSubmit, showWarning, validationErrors, setValidationErrors }) => {
  const [formData, setFormData] = useState<any>(student ? { 
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    mobileNumber: student.mobileNumber,
    address: student.address,
    guardianName: student.guardianName,
    studentProfileImg: null,
    isAssigned: student.isAssigned,
    gender: student.gender,
    level: student.level,
    age: student.age ? String(student.age) : '',
  } : emptyStudent);

  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  // Debug log when modal opens
  // useEffect(() => {
  //   console.log('Modal opened with form data:', formData);
  //   console.log('Mode:', mode, 'Student:', student);
  // }, []);

  // Debug log when form data changes
  // useEffect(() => {
  //   console.log('Form data updated:', formData);
  // }, [formData]);

  // Helper function to render form field with error
  const renderField = (name: string, label: string, type: string = 'text', required: boolean = true) => {
    const hasError = validationErrors[name];
    return (
      <div>
        <label className={`block text-xs font-medium mb-1 ${hasError ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
          {label} {required && '*'}
        </label>
        <input
          type={type}
          name={name}
          value={formData[name as keyof Student] as string}
          onChange={handleChange}
          required={required}
          className={`w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white ${
            hasError 
              ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
              : 'border-gray-300 dark:border-gray-600'
          }`}
        />
        {hasError && (
          <p className="text-xs text-red-600 dark:text-red-400 mt-1">{hasError}</p>
        )}
      </div>
    );
  };

  // Cleanup object URL on unmount or when image changes
  // useEffect(() => {
  //   return () => {
  //     if (imagePreviewUrl) {
  //       URL.revokeObjectURL(imagePreviewUrl);
  //     }
  //   };
  // }, [imagePreviewUrl]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    // console.log('Field change:', name, 'Value:', value, 'Type:', type); // Debug log
    // console.log('Previous form data:', formData); // Debug log
    
    const newFormData = { 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    };
    
    // console.log('New form data:', newFormData); // Debug log
    
    setFormData(newFormData);
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      const newErrors = { ...validationErrors };
      delete newErrors[name];
      setValidationErrors(newErrors);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData({ ...formData, studentProfileImg: file });
      
      // Create new object URL and cleanup old one
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      const newPreviewUrl = URL.createObjectURL(file);
      setImagePreviewUrl(newPreviewUrl);
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // console.log('Form data being submitted:', formData); // Debug log
    
    // Basic frontend validation to prevent empty submissions
    const requiredFields = ['firstName', 'lastName', 'email', 'mobileNumber', 'guardianName', 'address', 'gender', 'age', 'level'];
    const emptyFields = requiredFields.filter(field => {
      const value = formData[field as keyof Student] as string;
      return !value || value.trim() === '';
    });
    
    if (emptyFields.length > 0) {
      // console.log('Empty fields found:', emptyFields);
      showWarning('Required Fields Missing', `Please fill in all required fields: ${emptyFields.join(', ')}`);
      return;
    }
    
    // Clear any existing validation errors
    setValidationErrors({});
    
    // Submit the form - let backend handle validation
    onSubmit(formData, student?.id);
  };

  return (
    <Overlay onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-5xl m-auto mt-8 p-4 pb-6 transform transition-all duration-300 scale-100" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">{mode === 'add' ? 'Add New Student' : mode === 'edit' ? 'Update Student' : 'Student Details'}</h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <FiXCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        
        {mode === 'view' ? (
          // View Details Layout
          <div className="flex gap-6">
            {/* Left Column - Student Info */}
            <div className="flex-1">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-4 mb-4">
                  <img 
                    src={getImageUrl(student?.profileImageUrl || 'https://dummyimage.com/80x80/cccccc/000000&text=N/A')} 
                    alt={`${student?.firstName} ${student?.lastName}`} 
                    className="w-20 h-20 rounded-full object-cover border-4 border-white dark:border-gray-600 shadow-lg"
                    onError={(e) => {
                      e.currentTarget.src = 'https://dummyimage.com/80x80/cccccc/000000&text=N/A';
                    }}
                  />
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                      {student?.firstName} {student?.lastName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{student?.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        student?.isAssigned 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400'
                      }`}>
                        {student?.isAssigned ? 'Assigned' : 'Not Assigned'}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-400 rounded-full text-xs font-medium">
                        {student?.role}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Personal Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Username</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.userName}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Age</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.age} years</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Gender</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white capitalize">{student?.gender}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Level</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.level}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Contact Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Email</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.email}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Mobile Number</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.mobileNumber}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Address</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.address}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Guardian Name</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{student?.guardianName}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 md:col-span-2">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Account Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Created</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {student?.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Last Updated</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {student?.updatedAt ? new Date(student.updatedAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Student ID</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white font-mono">{student?.id}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Profile Image */}
            <div className="w-48 flex-shrink-0">
              <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Profile Image</h4>
                <div className="bg-gray-100 dark:bg-gray-600 rounded-lg p-3 border-2 border-dashed border-gray-300 dark:border-gray-500 min-h-[200px] flex items-center justify-center">
                  {student?.profileImageUrl ? (
                    <img 
                      src={getImageUrl(student.profileImageUrl || '')} 
                      alt="Profile" 
                      className="max-w-full max-h-48 object-contain rounded"
                      onError={(e) => {
                        e.currentTarget.src = 'https://dummyimage.com/200x200/cccccc/000000&text=No+Image';
                      }}
                    />
                  ) : (
                    <div className="text-center text-gray-500 dark:text-gray-400">
                      <div className="text-3xl mb-2">📷</div>
                      <p className="text-xs">No profile image</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Add/Edit Form Layout
          <div className="flex gap-4">
            {/* Left Column - Form Fields */}
            <div className="flex-1">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {renderField('firstName', 'First Name')}
                  {renderField('lastName', 'Last Name')}
                  {renderField('email', 'Email', 'email')}
                  {renderField('mobileNumber', 'Mobile Number')}
                  {renderField('guardianName', 'Guardian Name')}
                  {renderField('address', 'Address')}
                  
                  {/* Gender Field with Error */}
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${validationErrors.gender ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
                      Gender *
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                      className={`w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white ${
                        validationErrors.gender 
                          ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                    </select>
                    {validationErrors.gender && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">{validationErrors.gender}</p>
                    )}
                  </div>
                  
                  {renderField('age', 'Age', 'number')}
                  {renderField('level', 'Level')}
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Profile Image
                    </label>
                    <input
                      name="studentProfileImg"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="block w-full text-xs text-gray-900 border border-gray-300 rounded cursor-pointer bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  {mode === 'edit' && (
                    <div className="md:col-span-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="isAssigned"
                          name="isAssigned"
                          checked={formData.isAssigned || false}
                          onChange={handleChange}
                          className="w-3.5 h-3.5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <label htmlFor="isAssigned" className="text-xs font-medium text-gray-700 dark:text-gray-300">
                          Is Assigned to Route
                        </label>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-3 pb-2 border-t border-gray-200 dark:border-gray-700">
                  <Button type="button" variant="secondary" onClick={onClose} className="px-3 py-1.5 text-xs">Cancel</Button>
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => {
                      // console.log('Current form data:', formData);
                      // console.log('Form data keys:', Object.keys(formData));
                      // console.log('Form data values:', Object.values(formData));
                    }} 
                    className="px-3 py-1.5 text-xs"
                  >
                    Debug Form
                  </Button>
                  <Button type="submit" className="px-3 py-1.5 text-xs">Save</Button>
                </div>
              </form>
            </div>

            {/* Right Column - Image Preview */}
            <div className="w-48 flex-shrink-0">
              <div>
                <h3 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Image Preview</h3>
                <div className="bg-gray-100 dark:bg-gray-700 rounded p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 min-h-[150px] flex items-center justify-center">
                  {imagePreviewUrl ? (
                    <img 
                      src={imagePreviewUrl} 
                      alt="Profile Preview" 
                      className="max-w-full max-h-36 object-contain rounded"
                    />
                  ) : (
                    <div className="text-center text-gray-500 dark:text-gray-400">
                      <div className="text-2xl mb-1">📷</div>
                      <p className="text-xs">No image selected</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Overlay>
  );
};


export default StudentCRUD; 