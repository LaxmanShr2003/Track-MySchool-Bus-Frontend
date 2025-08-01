import { useState, useEffect } from 'react';
import { getBuses, createBus, updateBus, deleteBus, setBusActiveStatus as setBusActiveStatusService } from '../../services/busService';

export interface Bus {
  id: string;
  busName: string;
  plateNumber: string;
  isAssigned: boolean;
  isActive: boolean;
}

export type BusFormData = {
  busName: string;
  plateNumber: string;
  isAssigned?: boolean;
  isActive?: boolean;
};

const emptyBus: BusFormData = {
  busName: '',
  plateNumber: '',
  isAssigned: false,
  isActive: true,
};

export function useBusController(showMessageModal: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void) {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  // Modal and selection state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [busToDelete, setBusToDelete] = useState<Bus | null>(null);

  // Pagination and filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAssignedOnly, setShowAssignedOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('active');

  useEffect(() => {
    fetchBuses();
    // eslint-disable-next-line
  }, []);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const busesData = await getBuses();
      setBuses(busesData);
      resetPagination();
      showMessageModal('success', 'Data Loaded', `Successfully loaded ${busesData.length} buses.`);
    } catch (error: any) {
      showMessageModal('error', 'Error', error.message || 'Could not fetch bus data.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData: BusFormData, busId?: string) => {
    try {
      if (modalMode === 'add') {
        await createBus(formData);
        showMessageModal('success', 'Bus Added', 'New bus has been successfully added.');
      } else if (busId) {
        await updateBus(busId, formData);
        showMessageModal('success', 'Bus Updated', 'Bus information has been successfully updated.');
      }
      fetchBuses();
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

  const handleDelete = async (busId: string) => {
    const bus = buses.find(s => s.id === busId);
    if (bus) {
      setBusToDelete(bus);
      setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (busToDelete) {
      try {
        await deleteBus(busToDelete.id);
        showMessageModal('success', 'Bus Deleted', 'Bus has been successfully deleted.');
        fetchBuses();
      } catch (error: any) {
        showMessageModal('error', 'Delete Failed', error.message || 'Failed to delete bus. Please try again.');
      }
    }
    setIsConfirmModalOpen(false);
    setBusToDelete(null);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedBus(null);
    setValidationErrors({});
  };

  // Filtering, searching, and pagination logic
  const filteredBuses = buses.filter((bus) => {
    const matchesSearch = searchTerm === '' || 
      bus.busName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.plateNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAssignedFilter = !showAssignedOnly || bus.isAssigned;
    const matchesStatus =
      statusFilter === 'all' ? true : statusFilter === 'active' ? bus.isActive : !bus.isActive;
    return matchesSearch && matchesAssignedFilter && matchesStatus;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBuses = filteredBuses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBuses.length / itemsPerPage);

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

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
    resetPagination();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setShowAssignedOnly(false);
    setStatusFilter('active');
    resetPagination();
  };

  // Modal openers
  const handleAddClick = () => {
    setModalMode('add');
    setSelectedBus(null);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleEditClick = (bus: Bus) => {
    setModalMode('edit');
    setSelectedBus(bus);
    setValidationErrors({});
    setIsModalOpen(true);
  };
  const handleViewClick = (bus: Bus) => {
    setModalMode('view');
    setSelectedBus(bus);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const setBusActiveStatus = async (busId: string, status: boolean) => {
    await setBusActiveStatusService(busId, status);
    await fetchBuses();
  };

  return {
    buses,
    loading,
    validationErrors,
    isModalOpen,
    modalMode,
    selectedBus,
    isConfirmModalOpen,
    busToDelete,
    currentPage,
    itemsPerPage,
    searchTerm,
    showAssignedOnly,
    statusFilter,
    filteredBuses,
    currentBuses,
    totalPages,
    setCurrentPage,
    handlePageChange,
    handlePreviousPage,
    handleNextPage,
    handleSearchChange,
    handleAssignedFilterChange,
    handleStatusFilterChange,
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
    setBusToDelete,
    fetchBuses,
    resetPagination,
    indexOfFirstItem,
    indexOfLastItem,
    setBusActiveStatus,
  };
} 