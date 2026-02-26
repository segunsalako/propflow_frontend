// Toast Container Component
// src/components/common/ToastContainer.tsx

import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

const colors = {
  success: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon: 'text-emerald-500',
    text: 'text-emerald-800',
    progress: 'bg-emerald-500'
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: 'text-red-500',
    text: 'text-red-800',
    progress: 'bg-red-500'
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: 'text-amber-500',
    text: 'text-amber-800',
    progress: 'bg-amber-500'
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: 'text-blue-500',
    text: 'text-blue-800',
    progress: 'bg-blue-500'
  }
};

interface ToastItemProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  title?: string;
  duration: number;
  onDismiss: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const ToastItem: React.FC<ToastItemProps> = ({
  id,
  type,
  message,
  title,
  duration,
  onDismiss,
  action
}) => {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);
  const Icon = icons[type];
  const color = colors[type];

  useEffect(() => {
    if (duration <= 0) return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        handleDismiss();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(onDismiss, 300);
  };

  return (
    <div
      className={`
        max-w-sm w-full pointer-events-auto rounded-lg border shadow-lg overflow-hidden
        transform transition-all duration-300
        ${color.bg} ${color.border}
        ${isExiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'}
      `}
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Icon className={color.icon} size={20} />
          </div>
          <div className="ml-3 flex-1">
            {title && (
              <p className={`text-sm font-medium ${color.text}`}>{title}</p>
            )}
            <p className={`${title ? 'mt-1' : ''} text-sm ${color.text}`}>
              {message}
            </p>
            {action && (
              <button
                onClick={() => {
                  action.onClick();
                  handleDismiss();
                }}
                className={`mt-2 text-sm font-medium ${color.text} hover:underline`}
              >
                {action.label}
              </button>
            )}
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              onClick={handleDismiss}
              className={`rounded-md inline-flex ${color.text} hover:opacity-75 focus:outline-none`}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </div>
      {duration > 0 && (
        <div className="h-1 bg-white/50">
          <div
            className={`h-full ${color.progress} transition-all duration-100 ease-linear`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      aria-live="assertive"
      className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-50"
    >
      <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
        {toasts.map(toast => (
          <ToastItem
            key={toast.id}
            id={toast.id}
            type={toast.type}
            message={toast.message}
            title={toast.title}
            duration={toast.duration}
            onDismiss={() => dismissToast(toast.id)}
            action={toast.action}
          />
        ))}
      </div>
    </div>
  );
};

export default ToastContainer;
