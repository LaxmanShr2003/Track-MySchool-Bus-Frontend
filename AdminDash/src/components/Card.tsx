import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

const Card: React.FC<CardProps> = ({ children, className = "", title }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-xl shadow p-6 ${className}`}>
    {title && <h2 className="text-lg font-semibold mb-4">{title}</h2>}
    {children}
  </div>
);

export default Card; 