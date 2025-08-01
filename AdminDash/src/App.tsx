import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminDashboard from "./pages/AdminDashboard";
import { ToastProvider } from "./contexts/ToastContext";
import ToastManager from "./components/ToastManager";

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    // Try to get user's preference from localStorage or system
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <ToastProvider>
    
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminDashboard/>}></Route>
        </Routes>
      </BrowserRouter>
      <ToastManager />
    </ToastProvider>
  );
}

export default App;