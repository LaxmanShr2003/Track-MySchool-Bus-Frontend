import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiPlus, FiEdit, FiTrash2, FiXCircle, FiEye, FiMapPin, FiNavigation, FiMap, FiCheckCircle, FiUserCheck } from 'react-icons/fi';
import Button from '../components/Button';
import Overlay from '../components/Overlay';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';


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

// --- Types ---
interface Checkpoint {
  id?: number;
  lat: number;
  lng: number;
  label: string;
  order: number;
}

interface RouteAssignment {
  id?: number;
  busId: string;
  driverId: string;
  studentId: string;
  assignedDate: string;
  endDate?: string;
  assignmentStatus: 'ACTIVE' | 'INACTIVE' | 'COMPLETED';
}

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

interface BusRoute {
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

type BusRouteFormData = {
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
};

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

// Helper function
const getStatusColor = (status: string) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400';
    case 'INACTIVE':
      return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400';
    case 'DRAFT':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-400';
  }
};

// Map Component for Location Selection
interface LocationMapProps {
  onLocationSelect: (lat: number, lng: number, label: string) => void;
  title: string;
  onClose: () => void;
}

const LocationMap: React.FC<LocationMapProps> = ({ onLocationSelect, title, onClose }) => {
  const [map, setMap] = useState<any>(null);
  const [selectedLocation, setSelectedLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapKey, setMapKey] = useState(0);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Generate a new key for the map container
    setMapKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    // Load map
    const loadMap = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Use ref instead of getElementById
        const mapContainer = mapContainerRef.current;
        if (!mapContainer) {
          setError('Map container not found');
          return;
        }

        // Check if map is already initialized and clean it up
        if (map) {
          map.remove();
          setMap(null);
        }

        // Don't clear innerHTML - let React handle the DOM
        // mapContainer.innerHTML = '';

        // Wait a bit for the container to be fully rendered
        await new Promise(resolve => setTimeout(resolve, 50));

        // Initialize map (Kathmandu coordinates as default)
        const newMap = L.map(mapContainer).setView([27.7172, 85.3240], 13);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(newMap);

        // Add click event
        newMap.on('click', (e: any) => {
          const { lat, lng } = e.latlng;
          setSelectedLocation({ lat, lng });
          
          // Clear existing markers
          newMap.eachLayer((layer: any) => {
            if (layer instanceof L.Marker) {
              newMap.removeLayer(layer);
            }
          });
          
          // Add new marker
          L.marker([lat, lng]).addTo(newMap);
        });

        setMap(newMap);
        setIsLoading(false);
        
        // Invalidate map size after a short delay to ensure proper rendering
        setTimeout(() => {
          newMap.invalidateSize();
        }, 200);
      } catch (error) {
        console.error('Failed to load map:', error);
        setError('Failed to load map. Please try again.');
        setIsLoading(false);
      }
    };

    // Small delay to ensure the modal is fully rendered
    const timer = setTimeout(loadMap, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [mapKey]);

  // Separate cleanup effect
  useEffect(() => {
    return () => {
      if (map) {
        map.remove();
        setMap(null);
      }
    };
  }, [map]);

  const handleConfirm = () => {
    if (selectedLocation) {
      // Use a default label since we only need coordinates
      const label = `Location (${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)})`;
      onLocationSelect(selectedLocation.lat, selectedLocation.lng, label);
      onClose();
    }
  };

  return (
    <Overlay onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl m-auto mt-8 p-4 transform transition-all duration-300 scale-100" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
            <FiXCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Click on the map to select a location. The coordinates will be automatically captured.
          </p>
        </div>
        
        <div 
          key={`map-${mapKey}`}
          ref={mapContainerRef} 
          className="w-full h-96 min-h-[384px] rounded-lg border border-gray-300 dark:border-gray-600 mb-4 relative bg-gray-50 dark:bg-gray-700"
        >
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Loading map...</p>
              </div>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-red-600 dark:text-red-400 mb-2">{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>
        
        {selectedLocation && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Selected Coordinates:</strong><br/>
              Latitude: {selectedLocation.lat.toFixed(6)}<br/>
              Longitude: {selectedLocation.lng.toFixed(6)}
            </p>
          </div>
        )}
        
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} className="px-4 py-2">
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={!selectedLocation}
            className="px-4 py-2"
          >
            Confirm Location
          </Button>
        </div>
      </div>
    </Overlay>
  );
};

// --- Main Component ---
const BusRouteCRUD: React.FC = () => {
  const [busRoutes, setBusRoutes] = useState<BusRoute[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedBusRoute, setSelectedBusRoute] = useState<BusRoute | null>(null);
  const [loading, setLoading] = useState(true);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [busRouteToDelete, setBusRouteToDelete] = useState<BusRoute | null>(null);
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
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  
  // Unassigned entities state
  const [unassignedDrivers, setUnassignedDrivers] = useState<Driver[]>([]);
  const [unassignedBuses, setUnassignedBuses] = useState<Bus[]>([]);
  const [unassignedStudents, setUnassignedStudents] = useState<Student[]>([]);
  const [loadingEntities, setLoadingEntities] = useState(false);
  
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

  const filteredBusRoutes = (Array.isArray(busRoutes) ? busRoutes : []).filter((route) => {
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
        const filtered = (Array.isArray(busRoutes) ? busRoutes : []).filter((route) => 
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
        const activeRoutes = (Array.isArray(busRoutes) ? busRoutes : []).filter(route => route.status === 'ACTIVE');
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

  const fetchBusRoutes = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<{ success: boolean; message: BusRoute[] }>('/bus-routes');
      if (response.data && response.data.success) {
        // Ensure we always set an array
        const routes = Array.isArray(response.data.message) ? response.data.message : [];
        setBusRoutes(routes);
        resetPagination();
        showMessageModal('success', 'Data Loaded', `Successfully loaded ${routes.length} routes.`);
      } else {
        setBusRoutes([]);
        showMessageModal('warning', 'No Data', 'No routes found or invalid response format.');
      }
    } catch (error: any) {
      setBusRoutes([]); // Set empty array on error
      if (error.code === 'ERR_NETWORK') {
        showMessageModal('error', 'Connection Error', 'Cannot connect to API server. Please ensure the server is running.');
      } else if (error.response) {
        showMessageModal('error', 'API Error', `${error.response.status} - ${error.response.data?.message || 'Unknown error'}`);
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
      
      // Fetch all drivers and filter for unassigned ones
      const driversResponse = await apiClient.get<{ success: boolean; message: Driver[] }>('/drivers');
      if (driversResponse.data && driversResponse.data.success) {
        const unassignedDrivers = driversResponse.data.message.filter((driver: any) => !driver.isAssigned);
        setUnassignedDrivers(unassignedDrivers);
      }
      
      // Fetch all buses and filter for unassigned ones
      const busesResponse = await apiClient.get<{ success: boolean; message: Bus[] }>('/buses');
      if (busesResponse.data && busesResponse.data.success) {
        const unassignedBuses = busesResponse.data.message.filter((bus: any) => !bus.isAssigned);
        setUnassignedBuses(unassignedBuses);
      }
      
      // Fetch all students and filter for unassigned ones
      const studentsResponse = await apiClient.get<{ success: boolean; message: Student[] }>('/students');
      if (studentsResponse.data && studentsResponse.data.success) {
        const unassignedStudents = studentsResponse.data.message.filter((student: any) => !student.isAssigned);
        setUnassignedStudents(unassignedStudents);
      }
      
    } catch (error: any) {
      console.error('Error fetching entities:', error);
      showMessageModal('warning', 'Assignment Data', 'Could not load assignment options. You can still create the route.');
    } finally {
      setLoadingEntities(false);
    }
  };

  useEffect(() => {
    fetchBusRoutes();
    fetchUnassignedEntities();
  }, []);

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

  const handleDeleteClick = async (busRouteId: number) => {
    const busRoute = busRoutes.find(s => s.id === busRouteId);
    if (busRoute) {
      setBusRouteToDelete(busRoute);
      setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (busRouteToDelete) {
      try {
        await apiClient.delete(`/bus-route/delete/${busRouteToDelete.id}`);
        showMessageModal('success', 'Route Deleted', 'Bus route has been successfully deleted.');
        fetchBusRoutes();
      } catch (error) {
        showMessageModal('error', 'Delete Failed', 'Failed to delete bus route. Please try again.');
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

  const handleFormSubmit = async (formData: BusRouteFormData, busRouteId?: number) => {
    try {
      const payload = {
        ...formData,
        startLat: parseFloat(formData.startLat),
        endLng: parseFloat(formData.endLng),
      };

      if (modalMode === 'add') {
        await apiClient.post('/bus-route', payload);
        showMessageModal('success', 'Route Added', 'New bus route has been successfully added.');
      } else if (busRouteId) {
        await apiClient.patch(`/bus-route/update/${busRouteId}`, payload);
        showMessageModal('success', 'Route Updated', 'Bus route information has been successfully updated.');
      }
      fetchBusRoutes();
      handleModalClose();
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

  const handleRetryConnection = () => {
    showMessageModal('info', 'Retrying Connection', 'Attempting to reconnect to the server...');
    fetchBusRoutes();
  };

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Bus Route Management</h1>
        <Button onClick={handleAddClick} className="flex items-center gap-2">
          <FiPlus /> Add Route
        </Button>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4 mb-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Search Routes
            </label>
            <div className="relative">
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search by route name or location..."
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
                id="activeFilter"
                checked={showActiveOnly}
                onChange={handleStatusFilterChange}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label htmlFor="activeFilter" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Show Active Only
              </label>
            </div>
            {(searchTerm || showActiveOnly) && (
              <button
                onClick={clearFilters}
                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {filteredBusRoutes.length !== busRoutes.length && (
          <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredBusRoutes.length} of {busRoutes.length} routes
            {searchTerm && ` matching "${searchTerm}"`}
            {showActiveOnly && ' (active only)'}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800/50 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading routes...</p>
          </div>
        ) : busRoutes.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No routes found or unable to connect to server.</p>
            <Button onClick={handleRetryConnection} className="px-4 py-2">
              Retry Connection
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Route Name</th>
                <th scope="col" className="px-6 py-3">Starting Point</th>
                <th scope="col" className="px-6 py-3">Checkpoints</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentBusRoutes.map((route) => (
                <tr key={route.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                    <div className="flex items-center gap-2">
                      <FiNavigation className="text-blue-500" />
                      {route.routeName}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <FiMapPin className="text-gray-400" />
                      {route.startingPointName}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-400 px-2 py-1 rounded-full">
                      {route.checkpoints?.length || 0} stops
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(route.status)}`}>
                      {route.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEditClick(route)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full mr-2"><FiEdit /></button>
                    <button onClick={() => handleViewClick(route)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full mr-2"><FiEye /></button>
                    <button onClick={() => handleDeleteClick(route.id)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Controls */}
      {!loading && filteredBusRoutes.length > 0 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredBusRoutes.length)} of {filteredBusRoutes.length} routes
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                currentPage === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'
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
        <BusRouteModal
          mode={modalMode}
          busRoute={selectedBusRoute}
          onClose={handleModalClose}
          onSubmit={handleFormSubmit}
          showWarning={(title: string, message?: string) => showMessageModal('warning', title, message || '')}
          validationErrors={validationErrors}
          setValidationErrors={setValidationErrors}
          unassignedDrivers={unassignedDrivers}
          unassignedBuses={unassignedBuses}
          unassignedStudents={unassignedStudents}
          loadingEntities={loadingEntities}
        />
      )}

      {/* Confirmation Modal for Delete */}
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        title="Delete Route"
        message={`Are you sure you want to delete ${busRouteToDelete?.routeName}? This action cannot be undone.`}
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
interface BusRouteModalProps {
  mode: 'add' | 'edit' | 'view';
  busRoute: BusRoute | null;
  onClose: () => void;
  onSubmit: (data: BusRouteFormData, id?: number) => void;
  showWarning: (title: string, message?: string) => void;
  validationErrors: {[key: string]: string};
  setValidationErrors: (errors: {[key: string]: string}) => void;
  unassignedDrivers: Driver[];
  unassignedBuses: Bus[];
  unassignedStudents: Student[];
  loadingEntities: boolean;
}

const BusRouteModal: React.FC<BusRouteModalProps> = ({ mode, busRoute, onClose, onSubmit, showWarning, validationErrors, setValidationErrors, unassignedDrivers, unassignedBuses, unassignedStudents, loadingEntities }) => {
  const [formData, setFormData] = useState<BusRouteFormData>(busRoute ? { 
    routeName: busRoute.routeName,
    startLat: busRoute.startLat?.toString() || '',
    endLng: busRoute.endLng?.toString() || '',
    startingPointName: busRoute.startingPointName,
    status: busRoute.status,
    checkpoints: busRoute.checkpoints || [],
    busId: '',
    driverId: '',
    studentIds: [],
    assignedDate: '',
    endDate: '',
    assignmentStatus: 'ACTIVE',
  } : emptyBusRoute);

  const [newCheckpoint, setNewCheckpoint] = useState<Omit<Checkpoint, 'order'>>({
    lat: 0,
    lng: 0,
    label: '',
  });

  // Stepper state: 0 = form, 1 = confirmation
  const [step, setStep] = useState(0);

  // For confirmation display
  const selectedDriver = unassignedDrivers.find(d => d.id.toString() === formData.driverId);
  const selectedBus = unassignedBuses.find(b => b.id.toString() === formData.busId);
  const selectedStudents = unassignedStudents.filter(s => formData.studentIds.includes(s.id.toString()));

  // Map modal states
  const [showStartMap, setShowStartMap] = useState(false);
  const [showCheckpointMap, setShowCheckpointMap] = useState(false);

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
          value={formData[name as keyof BusRouteFormData] as string}
          onChange={(e) => {
            setFormData({ ...formData, [name]: e.target.value });
            if (validationErrors[name]) {
              const newErrors = { ...validationErrors };
              delete newErrors[name];
              setValidationErrors(newErrors);
            }
          }}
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

  const handleCheckpointChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCheckpoint({
      ...newCheckpoint,
      [name]: name === 'lat' || name === 'lng' ? parseFloat(value) || 0 : value,
    });
  };

  // Location selection handlers
  const handleStartLocationSelect = (lat: number, lng: number, name: string) => {
    setFormData({
      ...formData,
      startLat: lat.toString(),
      endLng: lng.toString(),
      startingPointName: name,
    });
  };

  const handleCheckpointLocationSelect = (lat: number, lng: number, name: string) => {
    setNewCheckpoint(prev => ({
      ...prev,
      lat,
      lng
    }));
  };

  const addCheckpoint = () => {
    if (newCheckpoint.label.trim() && newCheckpoint.lat !== 0 && newCheckpoint.lng !== 0) {
      const checkpoint: Checkpoint = {
        ...newCheckpoint,
        order: formData.checkpoints.length + 1,
      };
      setFormData({
        ...formData,
        checkpoints: [...formData.checkpoints, checkpoint],
      });
      setNewCheckpoint({ lat: 0, lng: 0, label: '' });
    } else {
      showWarning('Invalid Checkpoint', 'Please fill in all checkpoint fields.');
    }
  };

  const removeCheckpoint = (index: number) => {
    const updatedCheckpoints = formData.checkpoints.filter((_, i) => i !== index);
    const reorderedCheckpoints = updatedCheckpoints.map((checkpoint, i) => ({
      ...checkpoint,
      order: i + 1,
    }));
    setFormData({
      ...formData,
      checkpoints: reorderedCheckpoints,
    });
  };

  // Step 0: Validate and go to confirmation
  const handleFormStepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredFields = ['routeName', 'startingPointName'];
    const emptyFields = requiredFields.filter(field => {
      const value = formData[field as keyof BusRouteFormData] as string;
      return !value || value.trim() === '';
    });
    if (emptyFields.length > 0) {
      showWarning('Required Fields Missing', `Please fill in all required fields: ${emptyFields.join(', ')}`);
      return;
    }
    if (formData.checkpoints.length === 0) {
      showWarning('No Checkpoints', 'Please add at least one checkpoint to the route.');
      return;
    }
    setValidationErrors({});
    setStep(1); // Go to confirmation
  };

  // Step 1: Confirm and submit
  const handleConfirm = () => {
    onSubmit(formData, busRoute?.id);
  };

  return (
    <>
      <Overlay onClick={onClose}>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-6xl m-auto mt-8 p-4 pb-6 transform transition-all duration-300 scale-100 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              {mode === 'add' ? (step === 0 ? 'Add New Route' : 'Review & Confirm') : mode === 'edit' ? (step === 0 ? 'Update Route' : 'Review & Confirm') : 'Route Details'}
            </h2>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <FiXCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Sticky, Full-Width Icon Stepper */}
          <div className="sticky top-0 z-20 bg-white dark:bg-gray-800 shadow rounded-lg mb-8 w-full py-4">
            <div className="flex justify-center">
              {/* Step 1 */}
              <div className="flex flex-col items-center">
                <div className={`rounded-full w-12 h-12 flex items-center justify-center text-2xl transition-all duration-200
                  ${step === 0 ? 'bg-blue-500 text-white shadow-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                  <FiNavigation />
                </div>
                <span className={`mt-2 text-xs font-semibold ${step === 0 ? 'text-blue-600' : 'text-gray-400 dark:text-gray-500'}`}>Route Info</span>
              </div>
              {/* Line */}
              <div className={`w-16 h-1 mx-2 self-center ${step === 1 ? 'bg-blue-500' : 'bg-gray-200 dark:bg-gray-700'}`}></div>
              {/* Step 2 */}
              <div className="flex flex-col items-center">
                <div className={`rounded-full w-12 h-12 flex items-center justify-center text-2xl transition-all duration-200
                  ${step === 1 ? 'bg-blue-500 text-white shadow-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                  <FiCheckCircle />
                </div>
                <span className={`mt-2 text-xs font-semibold ${step === 1 ? 'text-blue-600' : 'text-gray-400 dark:text-gray-500'}`}>Confirmation</span>
              </div>
            </div>
          </div>

          {mode === 'view' ? (
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                    <FiNavigation className="text-2xl text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                      {busRoute?.routeName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{busRoute?.startingPointName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(busRoute?.status || '')}`}>
                        {busRoute?.status}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {busRoute?.checkpoints?.length || 0} checkpoints
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Route Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Route Name</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{busRoute?.routeName}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Starting Point</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{busRoute?.startingPointName}</p>
                      {busRoute?.startLat && busRoute?.endLng && (
                        <p className="text-xs text-gray-400">({busRoute.startLat.toFixed(6)}, {busRoute.endLng.toFixed(6)})</p>
                      )}
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Destination</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">Same as starting point</p>
                      {busRoute?.endLng && (
                        <p className="text-xs text-gray-400">({busRoute.endLng.toFixed(6)})</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Route Details</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Status</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{busRoute?.status}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Route ID</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white font-mono">{busRoute?.id}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Created</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {busRoute?.createdAt ? new Date(busRoute.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {busRoute?.checkpoints && busRoute.checkpoints.length > 0 && (
                <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Checkpoints</h4>
                  <div className="space-y-2">
                    {busRoute.checkpoints.map((checkpoint, index) => (
                      <div key={checkpoint.id || index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-600 rounded border">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-6">#{checkpoint.order}</span>
                          <div>
                            <p className="text-sm font-medium text-gray-800 dark:text-white">{checkpoint.label}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {checkpoint.lat.toFixed(6)}, {checkpoint.lng.toFixed(6)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : step === 0 ? (
            <form onSubmit={handleFormStepSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Route Name */}
                <div>
                  <label className={`block text-xs font-medium mb-1 ${validationErrors.routeName ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>Route Custom Name *</label>
                  <input
                    type="text"
                    name="routeName"
                    value={formData.routeName}
                    onChange={(e) => {
                      setFormData({ ...formData, routeName: e.target.value });
                      if (validationErrors.routeName) {
                        const newErrors = { ...validationErrors };
                        delete newErrors.routeName;
                        setValidationErrors(newErrors);
                      }
                    }}
                    required
                    className={`w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white ${validationErrors.routeName ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                  />
                  <p className="text-xs text-gray-500 mt-1">You can enter any name for the route.</p>
                  {validationErrors.routeName && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">{validationErrors.routeName}</p>
                  )}
                </div>
                {/* Starting Point Name */}
                <div>
                  <label className={`block text-xs font-medium mb-1 ${validationErrors.startingPointName ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>Starting Point Custom Name *</label>
                  <input
                    type="text"
                    name="startingPointName"
                    value={formData.startingPointName}
                    onChange={(e) => {
                      setFormData({ ...formData, startingPointName: e.target.value });
                      if (validationErrors.startingPointName) {
                        const newErrors = { ...validationErrors };
                        delete newErrors.startingPointName;
                        setValidationErrors(newErrors);
                      }
                    }}
                    required
                    className={`w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white ${validationErrors.startingPointName ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                  />
                  <p className="text-xs text-gray-500 mt-1">You can enter any name for the starting point.</p>
                  {validationErrors.startingPointName && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">{validationErrors.startingPointName}</p>
                  )}
                </div>
                {/* Starting Location Coordinates */}
                <div>
                  <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Starting Location Coordinates *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Latitude</label>
                      <input
                        type="text"
                        name="startLat"
                        value={formData.startLat}
                        onChange={(e) => {
                          setFormData({ ...formData, startLat: e.target.value });
                        }}
                        placeholder="Click map to select"
                        readOnly
                        className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm bg-gray-50 dark:bg-gray-600 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Longitude</label>
                      <input
                        type="text"
                        name="endLng"
                        value={formData.endLng}
                        onChange={(e) => {
                          setFormData({ ...formData, endLng: e.target.value });
                        }}
                        placeholder="Click map to select"
                        readOnly
                        className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm bg-gray-50 dark:bg-gray-600 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="mt-2">
                    <Button
                      type="button"
                      onClick={() => setShowStartMap(true)}
                      className="px-3 py-1.5 text-xs flex items-center gap-1"
                    >
                      <FiMap /> Select Location on Map
                    </Button>
                  </div>
                  {formData.startLat && formData.endLng && (
                    <p className="text-xs text-gray-500 mt-1">
                      Selected: {formData.startLat}, {formData.endLng}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className={`block text-xs font-medium mb-1 ${validationErrors.status ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
                    Status *
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={(e) => {
                      setFormData({ ...formData, status: e.target.value as any });
                      if (validationErrors.status) {
                        const newErrors = { ...validationErrors };
                        delete newErrors.status;
                        setValidationErrors(newErrors);
                      }
                    }}
                    required
                    className={`w-full px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white ${
                      validationErrors.status 
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                  {validationErrors.status && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">{validationErrors.status}</p>
                  )}
                </div>
              </div>

              {/* Checkpoints Section */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Route Checkpoints</h4>
                
                {/* Add New Checkpoint */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Checkpoint custom name"
                    value={newCheckpoint.label}
                    onChange={handleCheckpointChange}
                    name="label"
                    className="px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <span className="col-span-1 md:col-span-5 text-xs text-gray-500 mt-1">You can enter any name for the checkpoint.</span>
                  <input
                    type="number"
                    step="any"
                    placeholder="Latitude"
                    value={newCheckpoint.lat || ''}
                    onChange={handleCheckpointChange}
                    name="lat"
                    className="px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <input
                    type="number"
                    step="any"
                    placeholder="Longitude"
                    value={newCheckpoint.lng || ''}
                    onChange={handleCheckpointChange}
                    name="lng"
                    className="px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <Button
                    type="button"
                    onClick={() => setShowCheckpointMap(true)}
                    className="px-3 py-1.5 text-xs flex items-center gap-1"
                  >
                    <FiMap />
                  </Button>
                  <Button type="button" onClick={addCheckpoint} className="px-3 py-1.5 text-xs">
                    Add Checkpoint
                  </Button>
                </div>

                {/* Checkpoints List */}
                {formData.checkpoints.length > 0 && (
                  <div className="space-y-2">
                    {formData.checkpoints.map((checkpoint, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded border">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-6">#{checkpoint.order}</span>
                          <div>
                            <p className="text-sm font-medium text-gray-800 dark:text-white">{checkpoint.label}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {checkpoint.lat.toFixed(6)}, {checkpoint.lng.toFixed(6)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCheckpoint(index)}
                          className="p-1 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Route Assignment Section */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Route Assignment</h4>
                
                {loadingEntities ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Loading assignment options...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Driver Selection */}
                    <div>
                      <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Assign Driver *
                      </label>
                      <select
                        name="driverId"
                        value={formData.driverId}
                        onChange={(e) => {
                          setFormData({ ...formData, driverId: e.target.value });
                        }}
                        required
                        className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select a driver</option>
                        {unassignedDrivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name} - {driver.licenseNumber}
                          </option>
                        ))}
                      </select>
                      {unassignedDrivers.length === 0 && (
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                          No unassigned drivers available
                        </p>
                      )}
                    </div>

                    {/* Bus Selection */}
                    <div>
                      <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Assign Bus *
                      </label>
                      <select
                        name="busId"
                        value={formData.busId}
                        onChange={(e) => {
                          setFormData({ ...formData, busId: e.target.value });
                        }}
                        required
                        className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select a bus</option>
                        {unassignedBuses.map((bus) => (
                          <option key={bus.id} value={bus.id}>
                            {bus.busName} - {bus.plateNumber}
                          </option>
                        ))}
                      </select>
                      {unassignedBuses.length === 0 && (
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                          No unassigned buses available
                        </p>
                      )}
                    </div>

                    {/* Students Selection */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Assign Students
                      </label>
                      <div className="max-h-32 overflow-y-auto border border-gray-300 dark:border-gray-600 rounded p-2 bg-white dark:bg-gray-700">
                        {unassignedStudents.length === 0 ? (
                          <p className="text-xs text-yellow-600 dark:text-yellow-400">
                            No unassigned students available
                          </p>
                        ) : (
                          unassignedStudents.map((student) => (
                            <label key={student.id} className="flex items-center gap-2 p-1 hover:bg-gray-50 dark:hover:bg-gray-600 rounded">
                              <input
                                type="checkbox"
                                checked={formData.studentIds.includes(student.id.toString())}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormData({
                                      ...formData,
                                      studentIds: [...formData.studentIds, student.id.toString()]
                                    });
                                  } else {
                                    setFormData({
                                      ...formData,
                                      studentIds: formData.studentIds.filter(id => id !== student.id.toString())
                                    });
                                  }
                                }}
                                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                              />
                              <span className="text-sm text-gray-800 dark:text-white">
                                {student.name} - {student.studentId}
                              </span>
                            </label>
                          ))
                        )}
                      </div>
                      {formData.studentIds.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          Selected: {formData.studentIds.length} student(s)
                        </p>
                      )}
                    </div>

                    {/* Assignment Dates */}
                    <div>
                      <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Assignment Start Date *
                      </label>
                      <input
                        type="date"
                        name="assignedDate"
                        value={formData.assignedDate}
                        onChange={(e) => {
                          setFormData({ ...formData, assignedDate: e.target.value });
                        }}
                        required
                        className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Assignment End Date
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={(e) => {
                          setFormData({ ...formData, endDate: e.target.value });
                        }}
                        className="w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 pb-2 border-t border-gray-200 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={onClose} className="px-3 py-1.5 text-xs">Cancel</Button>
                <Button type="submit" className="px-3 py-1.5 text-xs">Save</Button>
              </div>
            </form>
          ) : (
            <>
              <BusRouteConfirmation
                routeData={formData}
                driver={selectedDriver}
                bus={selectedBus}
                students={selectedStudents}
              />
              <div className="flex justify-end gap-2 pt-3 pb-2 border-t border-gray-200 dark:border-gray-700 mt-6">
                <Button type="button" variant="secondary" onClick={() => setStep(0)} className="px-3 py-1.5 text-xs">Back</Button>
                <Button type="button" onClick={handleConfirm} className="px-3 py-1.5 text-xs">Confirm & Save</Button>
              </div>
            </>
          )}
        </div>
      </Overlay>

      {/* Map Modals */}
      {showStartMap && (
        <LocationMap
          title="Select Starting Point"
          onLocationSelect={handleStartLocationSelect}
          onClose={() => setShowStartMap(false)}
        />
      )}

      {showCheckpointMap && (
        <LocationMap
          title="Select Checkpoint Location"
          onLocationSelect={handleCheckpointLocationSelect}
          onClose={() => setShowCheckpointMap(false)}
        />
      )}
    </>
  );
};

// --- Confirmation Step Component ---
const blueIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface BusRouteConfirmationProps {
  routeData: BusRouteFormData;
  driver?: Driver;
  bus?: Bus;
  students?: Student[];
}

export const BusRouteConfirmation: React.FC<BusRouteConfirmationProps> = ({ routeData, driver, bus, students }) => {
  const start = {
    lat: parseFloat(routeData.startLat),
    lng: parseFloat(routeData.endLng)
  };
  const checkpoints = routeData.checkpoints || [];
  const allPoints = [start, ...checkpoints.map(cp => ({ lat: cp.lat, lng: cp.lng }))];

  const [routeLine, setRouteLine] = useState<any[]>([]);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchORSRoute = async () => {
      setLoadingRoute(true);
      setRouteError(null);
      try {
        const apiKey = import.meta.env.VITE_ORS_API_KEY;
        const coords = allPoints.map(p => [p.lng, p.lat]); // ORS expects [lng, lat]
        const body = {
          coordinates: coords,
          format: 'geojson',
        };
        const response = await fetch('https://api.openrouteservice.org/v2/directions/driving-car/geojson', {
          method: 'POST',
          headers: {
            'Authorization': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) throw new Error('Failed to fetch route');
        const data = await response.json();
        // GeoJSON LineString: coordinates: [[lng,lat], ...]
        const geoCoords = data.features[0].geometry.coordinates;
        setRouteLine(geoCoords.map(([lng, lat]: [number, number]) => [lat, lng]));
      } catch (err) {
        setRouteError('Could not fetch road-following route. Showing straight lines.');
        setRouteLine(allPoints.map(p => [p.lat, p.lng]));
      } finally {
        setLoadingRoute(false);
      }
    };
    fetchORSRoute();
    // eslint-disable-next-line
  }, [routeData.startLat, routeData.endLng, routeData.checkpoints]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center mb-4">
        <FiNavigation className="text-blue-500 text-2xl mr-2" />
        <h3 className="text-lg font-bold">Route Info</h3>
      </div>
      <div className="ml-8 mb-2">
        <p><b>Name:</b> {routeData.routeName}</p>
        <p><b>Starting Point:</b> {routeData.startingPointName} ({routeData.startLat}, {routeData.endLng})</p>
        <p><b>Status:</b> {routeData.status}</p>
      </div>
      <hr className="my-4 border-gray-200 dark:border-gray-700" />
      <div className="flex items-center mb-4">
        <FiMapPin className="text-blue-500 text-2xl mr-2" />
        <h3 className="text-lg font-bold">Checkpoints</h3>
      </div>
      <div className="ml-8 mb-2">
        <ul className="list-disc ml-4">
          {checkpoints.map((cp, i) => (
            <li key={i}><b>#{cp.order}:</b> {cp.label} ({cp.lat}, {cp.lng})</li>
          ))}
        </ul>
      </div>
      <hr className="my-4 border-gray-200 dark:border-gray-700" />
      <div className="flex items-center mb-4">
        <FiUserCheck className="text-blue-500 text-2xl mr-2" />
        <h3 className="text-lg font-bold">Assignment</h3>
      </div>
      <div className="ml-8 mb-2">
        <p><b>Driver:</b> {driver?.name}</p>
        <p><b>Bus:</b> {bus?.busName}</p>
        <p><b>Students:</b> {students?.map(s => s.name).join(', ')}</p>
        <p><b>Start Date:</b> {routeData.assignedDate}</p>
        <p><b>End Date:</b> {routeData.endDate}</p>
      </div>
      <div className="mt-6">
        <h3 className="text-lg font-bold mb-2 flex items-center">
          <FiMap className="mr-2 text-blue-500" /> Route Map
        </h3>
        <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <MapContainer
            center={start}
            zoom={13}
            style={{ height: '350px', width: '100%' }}
            scrollWheelZoom={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {/* Start marker */}
            <Marker position={start} icon={blueIcon}>
              <Popup>Starting Point: {routeData.startingPointName}</Popup>
            </Marker>
            {/* Checkpoint markers */}
            {checkpoints.map((cp, i) => (
              <Marker key={i} position={[cp.lat, cp.lng]} icon={blueIcon}>
                <Popup>Checkpoint #{cp.order}: {cp.label}</Popup>
              </Marker>
            ))}
            {/* Polyline for route */}
            {loadingRoute ? (
              <></>
            ) : (
              <Polyline positions={routeLine} color="blue" />
            )}
          </MapContainer>
          {loadingRoute && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-gray-800/70 z-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          )}
          {routeError && (
            <div className="text-xs text-yellow-600 dark:text-yellow-400 p-2 text-center">{routeError}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusRouteCRUD; 