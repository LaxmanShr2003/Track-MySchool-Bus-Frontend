import React, { useState } from "react";

interface TopbarProps {
  onLogout?: () => void;
  mobileMenuButton?: React.ReactNode;
  className?: string;
}

const Topbar: React.FC<TopbarProps> = ({ onLogout, mobileMenuButton, className }) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className={"bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30 " + (className || "") }>
      <div className="flex items-center px-4 py-2">
        {/* Logo */}
        <img src="https://img.icons8.com/color/48/000000/bus.png" alt="Logo" className="w-8 h-8 mr-2" />
        {/* Hamburger menu (mobile only) */}
        <div className="md:hidden flex items-center">{mobileMenuButton}</div>
        {/* Desktop search */}
        <div className="hidden md:flex flex-1 justify-end mr-4">
          <div className="relative flex items-center w-64">
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-0 border-b border-gray-300 focus:border-gray-400 dark:border-gray-600 dark:focus:border-gray-400 outline-none pl-2 pr-10 py-2 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 w-full"
            />
            <button className="absolute right-0 top-1/2 -translate-y-1/2 bg-white dark:bg-gray-700 shadow-md rounded-full w-10 h-10 flex items-center justify-center border border-gray-200 dark:border-gray-600">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
            </button>
          </div>
        </div>
        {/* Mobile search icon */}
        <button
          className="md:hidden ml-auto p-2"
          onClick={() => setMobileSearchOpen((v) => !v)}
        >
          <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
        </button>
        {/* Notification, user, logout icons */}
        <div className="flex items-center space-x-4 ml-2">
          {/* Notification bell with badge */}
          <button className="relative p-2 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center" style={{fontSize:'0.75rem'}}>5</span>
          </button>
          {/* User icon */}
          <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 1112 21a9 9 0 01-6.879-3.196zM15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
          {/* Logout icon */}
          <button
            onClick={onLogout}
            className="p-2 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
            title="Logout"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1" /></svg>
          </button>
        </div>
      </div>
      {/* Mobile search dropdown */}
      {mobileSearchOpen && (
        <div className="md:hidden px-4 pb-2">
          <div className="relative flex items-center w-full">
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-0 border-b border-gray-300 focus:border-gray-400 dark:border-gray-600 dark:focus:border-gray-400 outline-none pl-2 pr-10 py-2 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 w-full"
              autoFocus
            />
            <button className="absolute right-0 top-1/2 -translate-y-1/2 bg-white dark:bg-gray-700 shadow-md rounded-full w-10 h-10 flex items-center justify-center border border-gray-200 dark:border-gray-600">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" /></svg>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Topbar; 