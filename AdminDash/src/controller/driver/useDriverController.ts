import { useState, useEffect } from 'react';
import { getDrivers, createDriver, updateDriver, deleteDriver } from '../../services/driverService';

export interface Driver {
  id: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  address: string;
  profileImageUrl: string;
  isAssigned: boolean;
  role: string;
  password: string;
  createdAt: string;
  updatedAt?: string;
  updateAt?: string;
  gender: string;
  licenseNumber: string;
}

export type DriverFormData = {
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

export function useDriverController(showMessageModal: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void) {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  // Modal and selection state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null);

  // Pagination and filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAssignedOnly, setShowAssignedOnly] = useState(false);

  useEffect(() => {
    fetchDrivers();
    // eslint-disable-next-line
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const driversData = await getDrivers();
      setDrivers(driversData);
      resetPagination();
      showMessageModal('success', 'Data Loaded', `Successfully loaded ${driversData.length} drivers.`);
    } catch (error: any) {
      showMessageModal('error', 'Error', error.message || 'Could not fetch driver data.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData: DriverFormData, driverId?: string) => {
    try {
      if (modalMode === 'add') {
        await createDriver(formData);
        showMessageModal('success', 'Driver Added', 'New driver has been successfully added.');
      } else if (modalMode === 'edit' && driverId) {
        await updateDriver(driverId, formData);
        showMessageModal('success', 'Driver Updated', 'Driver information has been successfully updated.');
      }
      fetchDrivers();
      handleModalClose();
    } catch (error: any) {
      if (error.data?.errors && Array.isArray(error.data.errors)) {
        const errors: {[key: string]: string} = {};
        error.data.errors.forEach((validationError: any) => {
          const fieldName = validationError.path?.[0] || 'field';
          const errorMessage = validationError.message || 'Validation error';
          errors[fieldName] = errorMessage;
        });
        setValidationErrors(errors);
        return;
      }
      showMessageModal('error', `${modalMode === 'add' ? 'Add' : 'Update'} Failed`, error.message || 'Please try again.');
      setValidationErrors({});
    }
  };

  const handleDelete = async (driverId: string) => {
    const driver = drivers.find(s => s.id === driverId);
    if (driver) {
      setDriverToDelete(driver);
      setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (driverToDelete) {
      try {
        await deleteDriver(driverToDelete.id);
        showMessageModal('success', 'Driver Deleted', 'Driver has been successfully deleted.');
        fetchDrivers();
      } catch (error: any) {
        showMessageModal('error', 'Delete Failed', error.message || 'Failed to delete driver. Please try again.');
      }
    }
    setIsConfirmModalOpen(false);
    setDriverToDelete(null);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedDriver(null);
    setValidationErrors({});
  };

  // Filtering, searching, and pagination logic
  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch = searchTerm === '' || 
      driver.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.mobileNumber.includes(searchTerm) ||
      driver.licenseNumber.includes(searchTerm);
    const matchesAssignedFilter = !showAssignedOnly || driver.isAssigned;
    return matchesSearch && matchesAssignedFilter;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDrivers = filteredDrivers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredDrivers.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => setCurrentPage(pageNumber);
  const handlePreviousPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
  const handleNextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const resetPagination = () => setCurrentPage(1);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);
    resetPagination();
  };

  const handleAssignedFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShowAssignedOnly(e.target.checked);
    resetPagination();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setShowAssignedOnly(false);
    resetPagination();
  };

  // Modal openers
  const handleAddClick = () => {
    setModalMode('add');
    setSelectedDriver(null);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleEditClick = (driver: Driver) => {
    setModalMode('edit');
    setSelectedDriver(driver);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleViewClick = (driver: Driver) => {
    setModalMode('view');
    setSelectedDriver(driver);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  return {
    drivers,
    loading,
    validationErrors,
    isModalOpen,
    modalMode,
    selectedDriver,
    isConfirmModalOpen,
    driverToDelete,
    currentPage,
    itemsPerPage,
    searchTerm,
    showAssignedOnly,
    filteredDrivers,
    currentDrivers,
    totalPages,
    setCurrentPage,
    handlePageChange,
    handlePreviousPage,
    handleNextPage,
    handleSearchChange,
    handleAssignedFilterChange,
    clearFilters,
    handleAddClick,
    handleEditClick,
    handleViewClick,
    handleModalClose,
    handleFormSubmit,
    handleDelete,
    handleConfirmDelete,
    setValidationErrors,
    setIsModalOpen,
    setIsConfirmModalOpen,
    setDriverToDelete,
    fetchDrivers,
    resetPagination,
    indexOfFirstItem,
    indexOfLastItem,
    emptyDriver,
  };
} 