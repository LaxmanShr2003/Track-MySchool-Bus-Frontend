import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiEdit, FiTrash2, FiCheckCircle, FiXCircle, FiEye } from 'react-icons/fi';
import Button from '../components/Button';
import Overlay from '../components/Overlay';
import ConfirmationModal from '../components/ConfirmationModal';
import MessageModal from '../components/MessageModal';
import { useToast } from '../contexts/ToastContext';

// --- API Client ---
const apiBaseURL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.1.7:3000/api';
const apiHostURL = import.meta.env.VITE_API_HOST_URL || 'http://192.168.1.7:3000';

const apiClient = axios.create({
  baseURL: apiBaseURL,
  timeout: 10000,
});

// Helper to get absolute image URL
const getImageUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${apiHostURL}${url.startsWith('/') ? '' : '/'}${url}`;
};

// --- Types ---
interface Driver {
  id: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  profileImageUrl: string;
  isAssigned: boolean;
  isActive: boolean;
  role: string;
  password: string;
  createdAt: string;
  updatedAt?: string;
  updateAt?: string;
  gender: string;
  licenseNumber: string;
}

type DriverFormData = {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  driverProfileImg?: File | null;
  isAssigned?: boolean;
  gender: string;
  licenseNumber: string;
};

const emptyDriver: DriverFormData = {
  firstName: '',
  lastName: '',
  email: '',
  mobileNumber: '',
  address: '',
  driverProfileImg: null,
  isAssigned: false,
  gender: '',
  licenseNumber: '',
};

// --- Main Component ---
const DriverCRUD: React.FC = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [messageModalData, setMessageModalData] = useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }>({ type: 'info', title: '', message: '' });
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAssignedOnly, setShowAssignedOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  const showMessageModal = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    if (isModalOpen) {
      setMessageModalData({ type, title, message });
      setIsMessageModalOpen(true);
    } else {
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
    }
  };

  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch = searchTerm === '' || 
      driver.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.mobileNumber.includes(searchTerm) ||
      driver.licenseNumber.includes(searchTerm);
    const matchesAssignedFilter = !showAssignedOnly || driver.isAssigned;
    const matchesStatus =
      statusFilter === 'all' ? true : statusFilter === 'active' ? driver.isActive : !driver.isActive;
    return matchesSearch && matchesAssignedFilter && matchesStatus;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDrivers = filteredDrivers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredDrivers.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    } else {
      showMessageModal('info', 'Already at First Page', 'You are already viewing the first page of results.');
    }
  };
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    } else {
      showMessageModal('info', 'Already at Last Page', 'You are already viewing the last page of results.');
    }
  };
  const resetPagination = () => {
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);
    resetPagination();
    if (newSearchTerm && newSearchTerm.length >= 3) {
      showMessageModal('info', 'Searching', `Searching for drivers matching "${newSearchTerm}"...`);
    }
    if (newSearchTerm && newSearchTerm.length >= 3) {
      setTimeout(() => {
        const filtered = drivers.filter((driver) => 
          driver.firstName.toLowerCase().includes(newSearchTerm.toLowerCase()) ||
          driver.lastName.toLowerCase().includes(newSearchTerm.toLowerCase()) ||
          driver.email.toLowerCase().includes(newSearchTerm.toLowerCase()) ||
          driver.userName.toLowerCase().includes(newSearchTerm.toLowerCase()) ||
          driver.mobileNumber.includes(newSearchTerm) ||
          driver.licenseNumber.includes(newSearchTerm)
        );
        if (filtered.length === 0) {
          showMessageModal('warning', 'No Results', `No drivers found matching "${newSearchTerm}".`);
        }
      }, 500);
    }
  };

  const handleAssignedFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setShowAssignedOnly(isChecked);
    resetPagination();
    if (isChecked) {
      showMessageModal('info', 'Filter Applied', 'Showing only assigned drivers.');
      setTimeout(() => {
        const assignedDrivers = drivers.filter(driver => driver.isAssigned);
        if (assignedDrivers.length === 0) {
          showMessageModal('warning', 'No Assigned Drivers', 'No drivers are currently assigned to routes.');
        }
      }, 500);
    } else {
      showMessageModal('info', 'Filter Removed', 'Showing all drivers.');
    }
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
    resetPagination();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setShowAssignedOnly(false);
    setStatusFilter('active'); // Reset status filter to active
    resetPagination();
    showMessageModal('info', 'Filters Cleared', 'All search and filter options have been reset.');
  };

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<{ success: boolean; message: Driver[] }>('/drivers');
      if (response.data && response.data.success) {
        setDrivers(response.data.message);
        resetPagination();
        showMessageModal('success', 'Data Loaded', `Successfully loaded ${response.data.message.length} drivers.`);
      }
    } catch (error: any) {
      if (error.code === 'ERR_NETWORK') {
        showMessageModal('error', 'Connection Error', 'Cannot connect to API server. Please ensure the server is running.');
      } else if (error.response) {
        showMessageModal('error', 'API Error', `${error.response.status} - ${error.response.data?.message || 'Unknown error'}`);
      } else {
        showMessageModal('error', 'Error', 'Could not fetch driver data. Please check the API connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleAddClick = () => {
    showMessageModal('info', 'Adding New Driver', 'Opening form to add a new driver...');
    setModalMode('add');
    setSelectedDriver(null);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const handleEditClick = (driver: Driver) => {
    showMessageModal('info', 'Editing Driver', `Opening edit form for ${driver.firstName} ${driver.lastName}...`);
    setModalMode('edit');
    setSelectedDriver(driver);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const handleViewClick = (driver: Driver) => {
    showMessageModal('info', 'Viewing Driver Details', `Opening details for ${driver.firstName} ${driver.lastName}...`);
    setModalMode('view');
    setSelectedDriver(driver);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (driverId: string) => {
    const driver = drivers.find(s => s.id === driverId);
    if (driver) {
      setDriverToDelete(driver);
      setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (driverToDelete) {
      try {
        await apiClient.delete(`/driver/delete/${driverToDelete.id}`);
        showMessageModal('success', 'Driver Deleted', 'Driver has been successfully deleted.');
        // Remove from local state
        setDrivers((prev) => prev.filter((d) => d.id !== driverToDelete.id));
        // Adjust pagination if needed
        if ((currentPage - 1) * itemsPerPage >= filteredDrivers.length - 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        showMessageModal('error', 'Delete Failed', 'Failed to delete driver. Please try again.');
      }
    }
    setIsConfirmModalOpen(false);
    setDriverToDelete(null);
  };

  const handleCancelDelete = () => {
    showMessageModal('info', 'Delete Cancelled', 'Driver deletion was cancelled.');
    setIsConfirmModalOpen(false);
    setDriverToDelete(null);
  };

  const handleModalClose = () => {
    if (modalMode === 'add') {
      showMessageModal('info', 'Add Cancelled', 'Adding new driver was cancelled.');
    } else if (modalMode === 'edit') {
      showMessageModal('info', 'Edit Cancelled', 'Driver editing was cancelled.');
    }
    setIsModalOpen(false);
    setSelectedDriver(null);
    setValidationErrors({});
  };

  const handleFormSubmit = async (formData: DriverFormData, driverId?: string) => {
    const data = new FormData();
    let hasFile = false;
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'driverProfileImg' && value instanceof File) {
        data.append('driverProfileImg', value);
        hasFile = true;
      } else if (key === 'isAssigned' && value !== null && value !== undefined) {
        const assignedValue = value === true || value === 'true' ? 1 : 0;
        data.append('isAssigned', assignedValue.toString());
      } else if (value !== null && value !== undefined && typeof value !== 'object') {
        data.append(key, value as string);
      }
    });
    try {
      let response: any;
      if (modalMode === 'add') {
        if (hasFile) {
          response = await apiClient.post('/driver', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        } else {
          response = await apiClient.post('/driver', formData);
        }
        showMessageModal('success', 'Driver Added', 'New driver has been successfully added.');
        // Add to local state
        if (response && response.data && response.data.driver) {
          setDrivers((prev) => [response.data.driver, ...prev]);
        } else {
          // fallback: refetch current page if response does not return driver
          // fetchDrivers();
        }
        handleModalClose();
      } else if (modalMode === 'edit' && driverId) {
        if (hasFile) {
          response = await apiClient.patch(`/driver/update/${driverId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        } else {
          response = await apiClient.patch(`/driver/update/${driverId}`, formData);
        }
        showMessageModal('success', 'Driver Updated', 'Driver information has been successfully updated.');
        // Update local state
        if (response && response.data && response.data.driver) {
          setDrivers((prev) => prev.map((d) => d.id === driverId ? response.data.driver : d));
        } else {
          // fallback: refetch current page if response does not return driver
          // fetchDrivers();
        }
        handleModalClose();
      }
    } catch (error: any) {
      if (error.response) {
        const responseData = error.response.data;
        if (responseData.errors && Array.isArray(responseData.errors)) {
          const errors: {[key: string]: string} = {};
          responseData.errors.forEach((validationError: any) => {
            const fieldName = validationError.path?.[0] || 'field';
            const errorMessage = validationError.message || 'Validation error';
            errors[fieldName] = errorMessage;
          });
          setValidationErrors(errors);
          return;
        } else {
          const errorMessage = responseData?.message || responseData?.error || 'Unknown error occurred';
          showMessageModal('error', `${modalMode === 'add' ? 'Add' : 'Update'} Failed`, errorMessage);
        }
      } else if (error.code === 'ERR_NETWORK') {
        showMessageModal('error', 'Network Error', 'Cannot connect to server. Please check your connection.');
      } else {
        showMessageModal('error', `${modalMode === 'add' ? 'Add' : 'Update'} Failed`, 'Please try again.');
      }
      setValidationErrors({});
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://dummyimage.com/40x40/cccccc/000000&text=N/A';
  };

  const handleRetryConnection = () => {
    showMessageModal('info', 'Retrying Connection', 'Attempting to reconnect to the server...');
    fetchDrivers();
  };

  const setDriverActiveStatus = async (driverId: string, status: boolean) => {
    await apiClient.patch(`/driver/${driverId}/active`, { status });
    await fetchDrivers();
  };

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Driver Management</h1>
        <Button onClick={handleAddClick} className="flex items-center gap-2">
          <FiPlus /> Add Driver
        </Button>
      </div>
      {/* Search and Filter Controls */}
      <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4 mb-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Search Drivers
            </label>
            <div className="relative">
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search by name, email, username, mobile, or license..."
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
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="assignedFilter"
                checked={showAssignedOnly}
                onChange={handleAssignedFilterChange}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label htmlFor="assignedFilter" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Show Assigned Only
              </label>
            </div>
            {/* Status Filter */}
            <div className="flex items-center space-x-2">
              <label htmlFor="statusFilter" className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={handleStatusFilterChange}
                className="px-2 py-1 rounded border border-gray-300 text-sm bg-white dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            {(searchTerm || showAssignedOnly || statusFilter !== 'active') && (
              <button
                onClick={clearFilters}
                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
        {filteredDrivers.length !== drivers.length && (
          <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredDrivers.length} of {drivers.length} drivers
            {searchTerm && ` matching "${searchTerm}"`}
            {showAssignedOnly && ' (assigned only)'}
            {statusFilter !== 'active' && ` (status: ${statusFilter})`}
          </div>
        )}
      </div>
      <div className="bg-white dark:bg-gray-800/50 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading drivers...</p>
          </div>
        ) : drivers.length === 0 ? (
          <div className="p-8 flex flex-col items-center justify-center text-center">
            <div className="text-6xl mb-4">🧑‍✈️</div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">No Drivers Registered</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              It looks like there are currently no drivers in the system.<br />
              Click below to add your first driver!
            </p>
            <Button onClick={handleAddClick} className="px-4 py-2">
              <span className="mr-2">+</span> Add Driver
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">License</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Assigned</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentDrivers.map((driver) => (
                <tr key={driver.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white flex items-center gap-3">
                    <img className="w-8 h-8 rounded-full object-cover" src={getImageUrl(driver.profileImageUrl || '')} alt={`${driver.firstName} ${driver.lastName}`} onError={handleImageError} />
                    {driver.firstName} {driver.lastName}
                  </td>
                  <td className="px-6 py-4">{driver.email}</td>
                  <td className="px-6 py-4">{driver.licenseNumber}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${driver.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400'}`}>{driver.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-6 py-4">
                    {driver.isAssigned
                      ? <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400">Assigned</span>
                      : <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400">Not Assigned</span>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEditClick(driver)} className="p-2 rounded-full mr-2 transition-colors duration-200 hover:bg-yellow-300/60 hover:text-black focus:ring-2 focus:ring-yellow-400" title="Edit"><FiEdit /></button>
                    <button onClick={() => handleViewClick(driver)} className="p-2 rounded-full mr-2 transition-colors duration-200 hover:bg-yellow-200/60 hover:text-black focus:ring-2 focus:ring-yellow-400" title="View"><FiEye /></button>
                    <select
                      value={driver.isActive ? 'active' : 'inactive'}
                      onChange={async (e) => {
                        const newStatus = e.target.value === 'active';
                        await setDriverActiveStatus(driver.id, newStatus);
                        showSuccess('Status Updated', `Driver is now ${newStatus ? 'Active' : 'Inactive'}.`);
                      }}
                      className={`px-2 py-1 rounded border border-gray-300 text-xs transition-colors duration-200 focus:ring-2 focus:ring-yellow-400
                        ${driver.isActive ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-700 border-red-300'}
                        hover:border-yellow-400 dark:bg-gray-700 dark:text-white`}
                      style={{ minWidth: 90 }}
                      title="Change Status"
                    >
                      <option value="active" className="text-green-800 bg-green-100">Active</option>
                      <option value="inactive" className="text-red-700 bg-red-100">Inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {!loading && filteredDrivers.length > 0 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredDrivers.length)} of {filteredDrivers.length} drivers
          </div>
          <div className="flex items-center space-x-2">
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
            <div className="flex items-center space-x-1">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => {
                const shouldShow = 
                  pageNumber === 1 ||
                  pageNumber === totalPages ||
                  (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1);
                if (!shouldShow) {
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
        <DriverModal
          mode={modalMode}
          driver={selectedDriver}
          onClose={handleModalClose}
          onSubmit={handleFormSubmit}
          showWarning={(title: string, message?: string) => showMessageModal('warning', title, message || '')}
          validationErrors={validationErrors}
          setValidationErrors={setValidationErrors}
        />
      )}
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
interface DriverModalProps {
  mode: 'add' | 'edit' | 'view';
  driver: Driver | null;
  onClose: () => void;
  onSubmit: (data: DriverFormData, id?: string) => void;
  showWarning: (title: string, message?: string) => void;
  validationErrors: {[key: string]: string};
  setValidationErrors: (errors: {[key: string]: string}) => void;
}

const DriverModal: React.FC<DriverModalProps> = ({ mode, driver, onClose, onSubmit, showWarning, validationErrors, setValidationErrors }) => {
  const [formData, setFormData] = useState<DriverFormData>(driver ? { 
    firstName: driver.firstName,
    lastName: driver.lastName,
    email: driver.email,
    mobileNumber: driver.mobileNumber,
    address: driver.address,
    driverProfileImg: null,
    isAssigned: driver.isAssigned,
    gender: driver.gender,
    licenseNumber: driver.licenseNumber,
  } : emptyDriver);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    console.log('Modal opened with form data:', formData);
    console.log('Mode:', mode, 'Driver:', driver);
  }, []);
  useEffect(() => {
    console.log('Form data updated:', formData);
  }, [formData]);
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
          value={formData[name as keyof DriverFormData] as string}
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
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newFormData = { 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    };
    setFormData(newFormData);
    if (validationErrors[name]) {
      const newErrors = { ...validationErrors };
      delete newErrors[name];
      setValidationErrors(newErrors);
    }
  };
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData({ ...formData, driverProfileImg: file });
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      const newPreviewUrl = URL.createObjectURL(file);
      setImagePreviewUrl(newPreviewUrl);
    }
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredFields = ['firstName', 'lastName', 'email', 'mobileNumber', 'address', 'gender', 'licenseNumber'];
    const emptyFields = requiredFields.filter(field => {
      const value = formData[field as keyof DriverFormData] as string;
      return !value || value.trim() === '';
    });
    if (emptyFields.length > 0) {
      showWarning('Required Fields Missing', `Please fill in all required fields: ${emptyFields.join(', ')}`);
      return;
    }
    setValidationErrors({});
    onSubmit(formData, driver?.id);
  };
  return (
    <Overlay onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-5xl m-auto mt-8 p-4 pb-6 transform transition-all duration-300 scale-100" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">{mode === 'add' ? 'Add New Driver' : mode === 'edit' ? 'Update Driver' : 'Driver Details'}</h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <FiXCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        {mode === 'view' ? (
          <div className="flex gap-6">
            <div className="flex-1">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-4 mb-4">
                  <img 
                    src={getImageUrl(driver?.profileImageUrl || 'https://dummyimage.com/80x80/cccccc/000000&text=N/A')} 
                    alt={`${driver?.firstName} ${driver?.lastName}`} 
                    className="w-20 h-20 rounded-full object-cover border-4 border-white dark:border-gray-600 shadow-lg"
                    onError={(e) => {
                      e.currentTarget.src = 'https://dummyimage.com/80x80/cccccc/000000&text=N/A';
                    }}
                  />
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                      {driver?.firstName} {driver?.lastName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{driver?.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        driver?.isAssigned 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400'
                      }`}>
                        {driver?.isAssigned ? 'Assigned' : 'Not Assigned'}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-400 rounded-full text-xs font-medium">
                        {driver?.role}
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
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{driver?.userName}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Gender</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white capitalize">{driver?.gender}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">License Number</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{driver?.licenseNumber}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Contact Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Email</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{driver?.email}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Mobile Number</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{driver?.mobileNumber}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Address</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{driver?.address}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 md:col-span-2">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Account Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Created</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {driver?.createdAt ? new Date(driver.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Last Updated</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {driver?.updatedAt ? new Date(driver.updatedAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Driver ID</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white font-mono">{driver?.id}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-48 flex-shrink-0">
              <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Profile Image</h4>
                <div className="bg-gray-100 dark:bg-gray-600 rounded-lg p-3 border-2 border-dashed border-gray-300 dark:border-gray-500 min-h-[200px] flex items-center justify-center">
                  {driver?.profileImageUrl ? (
                    <img 
                      src={getImageUrl(driver.profileImageUrl || '')} 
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
          <div className="flex gap-4">
            <div className="flex-1">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {renderField('firstName', 'First Name')}
                  {renderField('lastName', 'Last Name')}
                  {renderField('email', 'Email', 'email')}
                  {renderField('mobileNumber', 'Mobile Number')}
                  {renderField('address', 'Address')}
                  {renderField('gender', 'Gender')}
                  {renderField('licenseNumber', 'License Number')}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Profile Image
                    </label>
                    <input
                      name="driverProfileImg"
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
                      console.log('Current form data:', formData);
                      console.log('Form data keys:', Object.keys(formData));
                      console.log('Form data values:', Object.values(formData));
                    }} 
                    className="px-3 py-1.5 text-xs"
                  >
                    Debug Form
                  </Button>
                  <Button type="submit" className="px-3 py-1.5 text-xs">Save</Button>
                </div>
              </form>
            </div>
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

export default DriverCRUD; 