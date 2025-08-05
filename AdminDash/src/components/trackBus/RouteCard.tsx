import React from 'react';
import { FiMapPin, FiUsers, FiNavigation, FiArrowRight, FiTruck } from 'react-icons/fi';
import type { BusRoute } from '../../services/trackBusService';

interface RouteCardProps {
  route: BusRoute;
  onViewRoute: (route: BusRoute) => void;
  getStatusColor: (status: string) => string;
  getStudentCount: (route: BusRoute) => number;
  getRouteCode: (routeId: number) => string;
}

const RouteCard: React.FC<RouteCardProps> = ({
  route,
  onViewRoute,
  getStatusColor,
  getStudentCount,
  getRouteCode
}) => {
  const studentCount = getStudentCount(route);
  const routeCode = getRouteCode(route.id);

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transform hover:-translate-y-1 w-full">
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50 via-purple-50 to-cyan-50 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      <div className="relative flex flex-col">
        {/* Top Section - Route Image with Overlay */}
        <div className="relative h-32 overflow-hidden">
          {/* Static Bus Route Background */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='160' viewBox='0 0 200 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3ClinearGradient id='busGrad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23667eea;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23764ba2;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='200' height='160' fill='url(%23busGrad)'/%3E%3Cg transform='translate(20,20)' fill='white' fill-opacity='0.2'%3E%3Cpath d='M0 40h160v20H0zM0 80h160v20H0z'/%3E%3Ccircle cx='40' cy='60' r='15'/%3E%3Ccircle cx='120' cy='60' r='15'/%3E%3C/g%3E%3Cg transform='translate(50,50)' fill='white' fill-opacity='0.8'%3E%3Cpath d='M20 20h60v40H20z' rx='8'/%3E%3Ccircle cx='30' cy='70' r='8'/%3E%3Ccircle cx='70' cy='70' r='8'/%3E%3Cpath d='M25 30h10v10H25zM40 30h10v10H40zM55 30h10v10H55z'/%3E%3C/g%3E%3C/svg%3E")`
            }}
          >
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/90 via-purple-600/90 to-cyan-600/90 group-hover:from-blue-500/90 group-hover:via-purple-500/90 group-hover:to-cyan-500/90 transition-all duration-500"></div>
          </div>
          
          {/* Floating Bus Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="transform group-hover:scale-110 transition-transform duration-300">
              <FiTruck className="w-12 h-12 text-white drop-shadow-lg animate-pulse" />
            </div>
          </div>
          
          {/* Route Code Badge */}
          <div className="absolute top-3 left-3">
            <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-lg border border-white/30">
              {routeCode}
            </span>
          </div>
                 </div>

                  {/* Content Section */}
         <div className="flex-1 p-6 flex flex-col">
           {/* Header */}
           <div className="mb-4">
             <div className="flex items-center justify-between mb-2">
               <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                 {route.routeName}
               </h3>
               <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(route.status)} shadow-sm flex-shrink-0`}>
                 {route.status}
               </span>
             </div>
             <div className="flex items-center gap-2">
               <FiMapPin className="w-4 h-4 text-gray-400" />
               <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                 {route.startingPointName}
               </p>
             </div>
           </div>

                                {/* Stats Row */}
           <div className="grid grid-cols-2 gap-4 mb-4">
             <div className="flex items-center gap-2">
               <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors duration-300">
                 <FiUsers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
               </div>
               <div>
                 <p className="text-lg font-bold text-gray-900 dark:text-white">{studentCount}</p>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Students</p>
               </div>
             </div>
             
             <div className="flex items-center gap-2">
               <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg group-hover:bg-purple-200 dark:group-hover:bg-purple-800/50 transition-colors duration-300">
                 <FiNavigation className="w-4 h-4 text-purple-600 dark:text-purple-400" />
               </div>
               <div>
                 <p className="text-lg font-bold text-gray-900 dark:text-white">{route.checkpoints?.length || 0}</p>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Stops</p>
               </div>
             </div>
           </div>

                     {/* Action Button */}
           <button
             onClick={() => onViewRoute(route)}
             className="group/btn relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 text-sm"
           >
            <span className="relative z-10 flex items-center gap-2">
              <FiArrowRight className="w-4 h-4 transform group-hover/btn:translate-x-1 transition-transform duration-300" />
              View Route
            </span>
            {/* Button Shine Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700"></div>
          </button>
        </div>
      </div>
      
      {/* Bottom Accent Line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
    </div>
  );
};

export default RouteCard;