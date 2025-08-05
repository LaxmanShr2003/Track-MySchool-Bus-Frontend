import { useState, useEffect } from 'react';
import { 
  getBusRoutes, 
  createBusRoute, 
  updateBusRoute, 
  deleteBusRoute,
  type BusRoute,
  type BusRouteFormData,
 
} from '../../services/busRouteService';

// Additional types for other entities (these should eventually come from their respective services)
interface Driver {
  id: number;
  name: string;
  licenseNumber: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE';
  isAssigned?: boolean;
}

interface Bus {
  id: number;
  busName: string;
  plateNumber: string;
  capacity: number;
  status: 'ACTIVE' | 'INACTIVE';
  isAssigned?: boolean;
}

interface Student {
  id: number;
  name: string;
  studentId: string;
  phone: string;
  address: string;
  status: 'ACTIVE' | 'INACTIVE';
  isAssigned?: boolean;
}

const emptyBusRoute: BusRouteFormData = {
  routeName: '',
  startLat: '',
  endLng: '',
  startingPointName: '',
  status: 'DRAFT',
  checkpoints: [],
  busId: '',
  driverId: '',
  studentIds: [],
  assignedDate: '',
  endDate: '',
  assignmentStatus: 'ACTIVE',
};

export function useBusRouteController(
  showMessageModal: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void
) {
  // Main state
  const [busRoutes, setBusRoutes] = useState<BusRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  // Modal and selection state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedBusRoute, setSelectedBusRoute] = useState<BusRoute | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [busRouteToDelete, setBusRouteToDelete] = useState<BusRoute | null>(null);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [messageModalData, setMessageModalData] = useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }>({ type: 'info', title: '', message: '' });

  // Pagination and filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showActiveOnly, setShowActiveOnly] = useState(false);

  // Unassigned entities state
  const [unassignedDrivers, setUnassignedDrivers] = useState<Driver[]>([]);
  const [unassignedBuses, setUnassignedBuses] = useState<Bus[]>([]);
  const [unassignedStudents, setUnassignedStudents] = useState<Student[]>([]);
  const [loadingEntities, setLoadingEntities] = useState(false);

  // Entity lookup data for displaying names instead of IDs
  const [allDrivers, setAllDrivers] = useState<{[key: string]: Driver}>({});
  const [allBuses, setAllBuses] = useState<{[key: string]: Bus}>({});
  const [allStudents, setAllStudents] = useState<{[key: string]: Student}>({});

  useEffect(() => {
    fetchBusRoutes();
    fetchUnassignedEntities();
    // eslint-disable-next-line
  }, []);

  // Main data fetching functions
  const fetchBusRoutes = async () => {
    try {
      setLoading(true);
      const response = await getBusRoutes();
      if (response && response.success) {
        const routes = Array.isArray(response.data) ? response.data : [];
        setBusRoutes(routes);
        resetPagination();
        showMessageModal('success', 'Data Loaded', `Successfully loaded ${routes.length} routes.`);
      } else {
        setBusRoutes([]);
        showMessageModal('warning', 'No Data', 'No routes found or invalid response format.');
      }
    } catch (error: any) {
      setBusRoutes([]);
      if (error.type === 'network') {
        showMessageModal('error', 'Connection Error', 'Cannot connect to API server. Please ensure the server is running.');
      } else if (error.type === 'api') {
        showMessageModal('error', 'API Error', `${error.status} - ${error.message}`);
      } else {
        showMessageModal('error', 'Error', 'Could not fetch route data. Please check the API connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUnassignedEntities = async () => {
    try {
      setLoadingEntities(true);
      
      // Note: These should eventually use their respective service layers
      // For now, we'll keep the direct API calls for other entities
      const apiBaseURL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.1.7:3000/api';
      const apiClient = (await import('axios')).default.create({
        baseURL: apiBaseURL,
        timeout: 10000,
      });
      
      // Fetch all drivers and filter for unassigned ones
      const driversResponse = await apiClient.get<{ success: boolean; message: Driver[] }>('/drivers');
      if (driversResponse.data && driversResponse.data.success) {
        const allDriversData = driversResponse.data.message;
        const unassignedDrivers = allDriversData.filter((driver: any) => !driver.isAssigned);
        setUnassignedDrivers(unassignedDrivers);
        
        // Create lookup object for drivers
        const driversLookup: {[key: string]: Driver} = {};
        allDriversData.forEach((driver: Driver) => {
          driversLookup[driver.id.toString()] = driver;
        });
        setAllDrivers(driversLookup);
      }
      
      // Fetch all buses and filter for unassigned ones
      const busesResponse = await apiClient.get<{ success: boolean; message: Bus[] }>('/buses');
      if (busesResponse.data && busesResponse.data.success) {
        const allBusesData = busesResponse.data.message;
        const unassignedBuses = allBusesData.filter((bus: any) => !bus.isAssigned);
        setUnassignedBuses(unassignedBuses);
        
        // Create lookup object for buses
        const busesLookup: {[key: string]: Bus} = {};
        allBusesData.forEach((bus: Bus) => {
          busesLookup[bus.id.toString()] = bus;
        });
        setAllBuses(busesLookup);
      }
      
      // Fetch all students and filter for unassigned ones
      const studentsResponse = await apiClient.get<{ success: boolean; message: Student[] }>('/students');
      if (studentsResponse.data && studentsResponse.data.success) {
        const allStudentsData = studentsResponse.data.message;
        const unassignedStudents = allStudentsData.filter((student: any) => !student.isAssigned);
        setUnassignedStudents(unassignedStudents);
        
        // Create lookup object for students
        const studentsLookup: {[key: string]: Student} = {};
        allStudentsData.forEach((student: Student) => {
          studentsLookup[student.id.toString()] = student;
        });
        setAllStudents(studentsLookup);
      }
      
    } catch (error: any) {
      console.error('Error fetching entities:', error);
      showMessageModal('warning', 'Assignment Data', 'Could not load assignment options. You can still create the route.');
    } finally {
      setLoadingEntities(false);
    }
  };

  // Form submission and CRUD operations
  const handleFormSubmit = async (formData: BusRouteFormData, busRouteId?: number) => {
    try {
      if (modalMode === 'add') {
        await createBusRoute(formData);
        showMessageModal('success', 'Route Added', 'New bus route has been successfully added.');
      } else if (busRouteId) {
        await updateBusRoute(busRouteId, formData);
        showMessageModal('success', 'Route Updated', 'Bus route information has been successfully updated.');
      }
      fetchBusRoutes();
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
      } else {
        const errorMessage = error.message || error.data?.message || error.data?.error || 'Unknown error occurred';
        showMessageModal('error', `${modalMode === 'add' ? 'Add' : 'Update'} Failed`, errorMessage);
      }
      setValidationErrors({});
    }
  };

  const handleDelete = async (busRouteId: number) => {
    const busRoute = busRoutes.find(s => s.id === busRouteId);
    if (busRoute) {
      setBusRouteToDelete(busRoute);
      setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (busRouteToDelete) {
      try {
        await deleteBusRoute(busRouteToDelete.id);
        showMessageModal('success', 'Route Deleted', 'Bus route has been successfully deleted.');
        fetchBusRoutes();
      } catch (error: any) {
        showMessageModal('error', 'Delete Failed', error.message || 'Failed to delete bus route. Please try again.');
      }
    }
    setIsConfirmModalOpen(false);
    setBusRouteToDelete(null);
  };

  const handleCancelDelete = () => {
    showMessageModal('info', 'Delete Cancelled', 'Route deletion was cancelled.');
    setIsConfirmModalOpen(false);
    setBusRouteToDelete(null);
  };

  // Modal management
  const handleModalClose = () => {
    if (modalMode === 'add') {
      showMessageModal('info', 'Add Cancelled', 'Adding new route was cancelled.');
    } else if (modalMode === 'edit') {
      showMessageModal('info', 'Edit Cancelled', 'Route editing was cancelled.');
    }
    setIsModalOpen(false);
    setSelectedBusRoute(null);
    setValidationErrors({});
  };

  const handleAddClick = () => {
    showMessageModal('info', 'Adding New Route', 'Opening form to add a new bus route...');
    setModalMode('add');
    setSelectedBusRoute(null);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const handleEditClick = (busRoute: BusRoute) => {
    showMessageModal('info', 'Editing Route', `Opening edit form for ${busRoute.routeName}...`);
    setModalMode('edit');
    setSelectedBusRoute(busRoute);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const handleViewClick = (busRoute: BusRoute) => {
    showMessageModal('info', 'Viewing Route Details', `Opening details for ${busRoute.routeName}...`);
    setModalMode('view');
    setSelectedBusRoute(busRoute);
    setValidationErrors({});
    setIsModalOpen(true);
  };

  // Message modal wrapper
  const showMessageModalWithType = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    if (isModalOpen) {
      setMessageModalData({ type, title, message });
      setIsMessageModalOpen(true);
    } else {
      showMessageModal(type, title, message);
    }
  };

  // Filtering, searching, and pagination logic
  const filteredBusRoutes = busRoutes.filter((route) => {
    const matchesSearch = searchTerm === '' || 
      route.routeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      route.startingPointName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatusFilter = !showActiveOnly || route.status === 'ACTIVE';
    return matchesSearch && matchesStatusFilter;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBusRoutes = filteredBusRoutes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBusRoutes.length / itemsPerPage);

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
      showMessageModal('info', 'Searching', `Searching for routes matching "${newSearchTerm}"...`);
    }
    if (newSearchTerm && newSearchTerm.length >= 3) {
      setTimeout(() => {
        const filtered = busRoutes.filter((route) => 
          route.routeName.toLowerCase().includes(newSearchTerm.toLowerCase()) ||
          route.startingPointName.toLowerCase().includes(newSearchTerm.toLowerCase())
        );
        if (filtered.length === 0) {
          showMessageModal('warning', 'No Results', `No routes found matching "${newSearchTerm}".`);
        }
      }, 500);
    }
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setShowActiveOnly(isChecked);
    resetPagination();
    if (isChecked) {
      showMessageModal('info', 'Filter Applied', 'Showing only active routes.');
      setTimeout(() => {
        const activeRoutes = busRoutes.filter(route => route.status === 'ACTIVE');
        if (activeRoutes.length === 0) {
          showMessageModal('warning', 'No Active Routes', 'No routes are currently active.');
        }
      }, 500);
    } else {
      showMessageModal('info', 'Filter Removed', 'Showing all routes.');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setShowActiveOnly(false);
    resetPagination();
  };

  const handleRetryConnection = () => {
    showMessageModal('info', 'Retrying Connection', 'Attempting to reconnect to the server...');
    fetchBusRoutes();
  };

  return {
    // State
    busRoutes,
    loading,
    validationErrors,
    isModalOpen,
    modalMode,
    selectedBusRoute,
    isConfirmModalOpen,
    busRouteToDelete,
    isMessageModalOpen,
    messageModalData,
    currentPage,
    itemsPerPage,
    searchTerm,
    showActiveOnly,
    filteredBusRoutes,
    currentBusRoutes,
    totalPages,
    unassignedDrivers,
    unassignedBuses,
    unassignedStudents,
    loadingEntities,
    indexOfFirstItem,
    indexOfLastItem,

    // Entity lookup data
    allDrivers,
    allBuses,
    allStudents,

    // Actions
    handlePageChange,
    handlePreviousPage,
    handleNextPage,
    handleSearchChange,
    handleStatusFilterChange,
    clearFilters,
    handleAddClick,
    handleEditClick,
    handleViewClick,
    handleModalClose,
    handleFormSubmit,
    handleDelete,
    handleConfirmDelete,
    handleCancelDelete,
    handleRetryConnection,
    showMessageModalWithType,

    // Setters
    setValidationErrors,
    setIsModalOpen,
    setIsConfirmModalOpen,
    setBusRouteToDelete,
    setIsMessageModalOpen,
    setMessageModalData,
  };
}
