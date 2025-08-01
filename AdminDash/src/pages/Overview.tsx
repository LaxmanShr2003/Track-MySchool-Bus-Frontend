import React from 'react';
import { FiActivity, FiUsers, FiTruck, FiBarChart2, FiCalendar, FiAlertCircle, FiTag, FiTwitter, FiUserCheck, FiMap } from 'react-icons/fi';
import { useToast } from '../contexts/ToastContext';
import Button from '../components/Button';

const statCards = [
  {
    icon: <FiUsers className="w-7 h-7 text-white" />, color: 'bg-blue-500',
    label: 'Students', value: '1,234',
    bottomIcon: <FiUsers className="w-4 h-4 text-blue-400" />, bottomText: 'Active Students', bottomTextColor: 'text-blue-500'
  },
  {
    icon: <FiTruck className="w-7 h-7 text-white" />, color: 'bg-orange-400',
    label: 'Buses', value: '89',
    bottomIcon: <FiTruck className="w-4 h-4 text-orange-400" />, bottomText: 'In Service', bottomTextColor: 'text-orange-500'
  },
  {
    icon: <FiUserCheck className="w-7 h-7 text-white" />, color: 'bg-purple-500',
    label: 'Drivers', value: '67',
    bottomIcon: <FiUserCheck className="w-4 h-4 text-purple-400" />, bottomText: 'Certified', bottomTextColor: 'text-purple-500'
  },
  {
    icon: <FiMap className="w-7 h-7 text-white" />, color: 'bg-green-500',
    label: 'Route Assignments', value: '45',
    bottomIcon: <FiMap className="w-4 h-4 text-green-400" />, bottomText: 'Active Routes', bottomTextColor: 'text-green-500'
  },
];

const Overview: React.FC = () => {
  return (
    <div className="p-6">
     
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl shadow p-0 flex flex-col min-w-[240px]">
            <div className="flex items-start p-6 pb-3">
              <div className={`rounded-lg shadow-md ${card.color} w-16 h-16 flex items-center justify-center -mt-8 mr-4`}>
                {card.icon}
              </div>
              <div className="flex-1 flex flex-col items-end justify-between">
                <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">{card.label}</span>
                <span className="text-3xl font-bold text-gray-700 dark:text-white mt-2">{card.value}</span>
              </div>
            </div>
            <div className="border-t border-gray-100 dark:border-gray-700 mx-6" />
            <div className="flex items-center gap-2 px-6 py-3">
              {card.bottomIcon}
              <span className={`text-xs font-medium ${card.bottomTextColor}`}>{card.bottomText}</span>
            </div>
          </div>
        ))}
      </div>
      {/* Recent Activity */}
      <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800 dark:text-white">New student registered</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">2 minutes ago</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800 dark:text-white">Route assignment updated</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">15 minutes ago</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800 dark:text-white">Driver schedule modified</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">1 hour ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview; 