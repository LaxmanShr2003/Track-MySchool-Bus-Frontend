import React from 'react';
import ToastContainer from './ToastContainer';
import { useToast } from '../contexts/ToastContext';

const ToastManager: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return <ToastContainer toasts={toasts} onClose={removeToast} />;
};

export default ToastManager; 