import React, { useState } from "react";
import { FiHome, FiMapPin } from "react-icons/fi";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import StudentCRUD from "./StudentCRUD";
import DriverCRUD from "./DriverCRUD";
import BusCRUD from "./BusCRUD";
import BusRouteCRUD from "./BusRouteCRUD";
import RouteAssignments from "./RouteAssignments";
import Overview from "./Overview";
import TrackBus from "./TrackBus";


const sidebarItems = [
  { label: "Overview", key: "overview", icon: <FiHome /> },
  { label: "Track Bus", key: "track_bus", icon: <FiMapPin /> },
  { label: "User Management", key: "user", sub: [
    { label: "Students", key: "student" },
    { label: "Drivers", key: "driver" },
  ] },
  { label: "Fleet Management", key: "fleet", sub: [
    { label: "Buses", key: "bus" },
  ] },
  { label: "Route Management", key: "route", sub: [
    { label: "Bus Routes", key: "bus_route" },
    { label: "Route Assignments", key: "route_assignments" },
  ] },
];

const dummyContent: Record<string, React.ReactNode> = {
  overview: <Overview />,
  track_bus: <TrackBus />,
  student: <StudentCRUD />,
  driver: <DriverCRUD />,
  bus: <BusCRUD />,
  bus_route: <BusRouteCRUD />,
  route_assignments: <RouteAssignments />,
};

const AdminDashboard: React.FC = () => {
  const [selected, setSelected] = useState({
    parent: sidebarItems[0].key,
    child: sidebarItems[0].key,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelect = (parentKey: string, childKey: string) => {
    setSelected({ parent: parentKey, child: childKey });
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    // Add logout logic here
    alert("Logged out!");
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar: always visible on md+, toggled on mobile */}
      <Sidebar
        items={sidebarItems}
        selected={selected}
        onSelect={handleSelect}
        userName="Admin"
        userAvatar="https://randomuser.me/api/portraits/men/75.jpg"
        userRole="Administrator"
        onLogout={handleLogout}
        className={`${sidebarOpen ? 'block' : 'hidden'} md:block`}
      />
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
      <div className="flex-1 flex flex-col">
        {/* Topbar (ml-56 for sidebar offset) */}
        <Topbar
          onLogout={handleLogout}
          mobileMenuButton={
            <button
              className="md:hidden p-2 text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          }
          className="ml-0 md:ml-80"
        />
        {/* Main Content (ml-56 for sidebar offset) */}
        <main className="flex-1 h-[calc(100vh-4rem)] overflow-y-auto bg-gray-50 dark:bg-gray-900/95 ml-0 md:ml-80">
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="p-4 sm:p-6 min-h-[calc(100vh-7rem)] w-full">
              {dummyContent[selected.child] || <div>Select a category</div>}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
