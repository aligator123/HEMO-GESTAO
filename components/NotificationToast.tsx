import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertTriangle, AlertOctagon } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationToastProps {
  notification: AppNotification;
  onClose: (id: string) => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Auto dismiss after 5 seconds
    const timer = setTimeout(() => {
      handleClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    // Wait for animation to finish before removing from state
    setTimeout(() => {
      onClose(notification.id);
    }, 300);
  };

  const getStyles = () => {
    switch (notification.type) {
      case 'critical':
        return {
          bg: 'bg-white',
          border: 'border-l-4 border-red-500',
          icon: <AlertOctagon className="w-5 h-5 text-red-500" />,
          title: 'text-red-700',
        };
      case 'warning':
        return {
          bg: 'bg-white',
          border: 'border-l-4 border-amber-500',
          icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
          title: 'text-amber-700',
        };
      case 'success':
      default:
        return {
          bg: 'bg-white',
          border: 'border-l-4 border-emerald-500',
          icon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
          title: 'text-emerald-700',
        };
    }
  };

  const styles = getStyles();

  return (
    <div 
      className={`${styles.bg} ${styles.border} shadow-lg rounded-r-lg p-4 mb-3 flex items-start gap-3 w-80 transform transition-all duration-300 ease-in-out ${
        isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'
      }`}
      role="alert"
    >
      <div className="flex-shrink-0 mt-0.5">
        {styles.icon}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className={`text-sm font-bold ${styles.title} mb-0.5`}>{notification.title}</h4>
        <p className="text-sm text-slate-600 leading-snug">{notification.message}</p>
      </div>
      <button 
        onClick={handleClose}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default NotificationToast;