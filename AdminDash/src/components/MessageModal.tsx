import React from 'react';
import { FiAlertCircle, FiCheckCircle, FiXCircle, FiInfo, FiX } from 'react-icons/fi';
import Overlay from './Overlay';
import Button from './Button';

export type MessageType = 'success' | 'error' | 'warning' | 'info';

interface MessageModalProps {
  isOpen: boolean;
  type: MessageType;
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  showConfirmButton?: boolean;
}

const MessageModal: React.FC<MessageModalProps> = ({
  isOpen,
  type,
  title,
  message,
  onClose,
  onConfirm,
  confirmText = 'OK',
  showConfirmButton = false
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          icon: 'text-green-500',
          border: 'border-green-500',
          bg: 'bg-green-50 dark:bg-green-900/20'
        };
      case 'error':
        return {
          icon: 'text-red-500',
          border: 'border-red-500',
          bg: 'bg-red-50 dark:bg-red-900/20'
        };
      case 'warning':
        return {
          icon: 'text-yellow-500',
          border: 'border-yellow-500',
          bg: 'bg-yellow-50 dark:bg-yellow-900/20'
        };
      case 'info':
        return {
          icon: 'text-blue-500',
          border: 'border-blue-500',
          bg: 'bg-blue-50 dark:bg-blue-900/20'
        };
      default:
        return {
          icon: 'text-gray-500',
          border: 'border-gray-500',
          bg: 'bg-gray-50 dark:bg-gray-900/20'
        };
    }
  };

  const getIcon = () => {
    const iconClasses = "w-6 h-6";
    switch (type) {
      case 'success':
        return <FiCheckCircle className={`${iconClasses} text-green-500`} />;
      case 'error':
        return <FiXCircle className={`${iconClasses} text-red-500`} />;
      case 'warning':
        return <FiAlertCircle className={`${iconClasses} text-yellow-500`} />;
      case 'info':
        return <FiInfo className={`${iconClasses} text-blue-500`} />;
      default:
        return <FiInfo className={`${iconClasses} text-gray-500`} />;
    }
  };

  const styles = getTypeStyles();

  return (
    <Overlay onClick={onClose}>
      <div 
        className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-auto transform transition-all duration-300 scale-100 border-l-4 ${styles.border} ${styles.bg}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            {getIcon()}
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <FiX className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
          {showConfirmButton && onConfirm ? (
            <>
              <Button
                variant="secondary"
                onClick={onClose}
                className="px-4 py-2 text-sm"
              >
                Cancel
              </Button>
              <Button
                onClick={onConfirm}
                className={`px-4 py-2 text-sm ${
                  type === 'error' ? 'bg-red-500 hover:bg-red-600 text-white' :
                  type === 'warning' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' :
                  type === 'success' ? 'bg-green-500 hover:bg-green-600 text-white' :
                  'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {confirmText}
              </Button>
            </>
          ) : (
            <Button
              onClick={onClose}
              className={`px-4 py-2 text-sm ${
                type === 'error' ? 'bg-red-500 hover:bg-red-600 text-white' :
                type === 'warning' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' :
                type === 'success' ? 'bg-green-500 hover:bg-green-600 text-white' :
                'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              {confirmText}
            </Button>
          )}
        </div>
      </div>
    </Overlay>
  );
};

export default MessageModal; 