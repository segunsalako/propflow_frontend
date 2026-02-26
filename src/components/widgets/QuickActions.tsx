// Quick Actions Widget Component
// src/components/widgets/QuickActions.tsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Building,
  Users,
  FileText,
  Wrench,
  DollarSign,
  Calendar,
  ChevronRight,
  Search,
  Zap,
  MessageSquare,
  Send,
  ClipboardList,
  Receipt
} from 'lucide-react';
import { Modal } from '../common/Modal';

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  href?: string;
  action?: () => void;
  shortcut?: string;
}

const defaultActions: QuickAction[] = [
  {
    id: 'add-property',
    label: 'Add Property',
    description: 'Create a new property',
    icon: Building,
    color: 'bg-violet-100 text-violet-600',
    href: '/properties/new',
    shortcut: 'P'
  },
  {
    id: 'add-tenant',
    label: 'Add Tenant',
    description: 'Register a new tenant',
    icon: Users,
    color: 'bg-blue-100 text-blue-600',
    href: '/tenants/new',
    shortcut: 'T'
  },
  {
    id: 'create-lease',
    label: 'Create Lease',
    description: 'Draft a new lease',
    icon: FileText,
    color: 'bg-emerald-100 text-emerald-600',
    href: '/leases/new',
    shortcut: 'L'
  },
  {
    id: 'work-order',
    label: 'Work Order',
    description: 'Submit maintenance request',
    icon: Wrench,
    color: 'bg-amber-100 text-amber-600',
    href: '/maintenance/new',
    shortcut: 'W'
  },
  {
    id: 'record-payment',
    label: 'Record Payment',
    description: 'Log a payment',
    icon: DollarSign,
    color: 'bg-green-100 text-green-600',
    href: '/payments/new',
    shortcut: 'R'
  },
  {
    id: 'schedule-tour',
    label: 'Schedule Tour',
    description: 'Book a property viewing',
    icon: Calendar,
    color: 'bg-pink-100 text-pink-600',
    href: '/leads?action=tour',
    shortcut: 'S'
  },
  {
    id: 'send-message',
    label: 'Send Message',
    description: 'Contact tenants',
    icon: MessageSquare,
    color: 'bg-cyan-100 text-cyan-600',
    href: '/communications/new',
    shortcut: 'M'
  },
  {
    id: 'generate-report',
    label: 'Generate Report',
    description: 'Create custom report',
    icon: ClipboardList,
    color: 'bg-indigo-100 text-indigo-600',
    href: '/reports/new',
    shortcut: 'G'
  }
];

interface QuickActionsProps {
  variant?: 'grid' | 'list' | 'compact';
  maxItems?: number;
  className?: string;
  customActions?: QuickAction[];
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  variant = 'grid',
  maxItems = 6,
  className = '',
  customActions
}) => {
  const navigate = useNavigate();
  const actions = customActions || defaultActions.slice(0, maxItems);

  const handleAction = (action: QuickAction) => {
    if (action.action) {
      action.action();
    } else if (action.href) {
      navigate(action.href);
    }
  };

  // Grid Variant
  if (variant === 'grid') {
    return (
      <div className={`bg-white rounded-xl shadow-sm p-6 ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Quick Actions</h3>
          <Zap className="text-amber-500" size={18} />
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {actions.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleAction(action)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-gray-50 transition group"
              >
                <div className={`p-3 rounded-xl ${action.color} group-hover:scale-110 transition`}>
                  <Icon size={20} />
                </div>
                <span className="text-sm font-medium text-gray-700 text-center">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // List Variant
  if (variant === 'list') {
    return (
      <div className={`bg-white rounded-xl shadow-sm ${className}`}>
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Quick Actions</h3>
          <Zap className="text-amber-500" size={18} />
        </div>
        
        <div className="divide-y">
          {actions.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleAction(action)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <Icon size={18} />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{action.label}</p>
                    <p className="text-sm text-gray-500">{action.description}</p>
                  </div>
                </div>
                <ChevronRight className="text-gray-400" size={18} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Compact Variant
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {actions.slice(0, 4).map(action => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            onClick={() => handleAction(action)}
            title={action.label}
            className={`p-2 rounded-lg ${action.color} hover:opacity-80 transition`}
          >
            <Icon size={18} />
          </button>
        );
      })}
      {actions.length > 4 && (
        <button className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200">
          <Plus size={18} />
        </button>
      )}
    </div>
  );
};

// Quick Action Button (standalone)
interface QuickActionButtonProps {
  action: QuickAction;
  size?: 'sm' | 'md' | 'lg';
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  action,
  size = 'md'
}) => {
  const navigate = useNavigate();
  const Icon = action.icon;

  const sizeClasses = {
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4'
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  const handleClick = () => {
    if (action.action) {
      action.action();
    } else if (action.href) {
      navigate(action.href);
    }
  };

  return (
    <button
      onClick={handleClick}
      title={action.label}
      className={`${sizeClasses[size]} ${action.color} rounded-xl hover:opacity-80 transition`}
    >
      <Icon size={iconSizes[size]} />
    </button>
  );
};

// Floating Quick Actions
export const FloatingQuickActions: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const mainActions = defaultActions.slice(0, 4);

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-violet-600 text-white rounded-full shadow-lg hover:bg-violet-700 flex items-center justify-center z-40 transition hover:scale-110"
      >
        <Plus size={24} />
      </button>

      {/* Action Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-end justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          <div className="absolute inset-0 bg-black/50" />
          <div 
            className="relative bg-white rounded-2xl p-6 w-full max-w-md mb-20 animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {mainActions.map(action => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => {
                      setIsOpen(false);
                      if (action.href) navigate(action.href);
                    }}
                    className="flex items-center gap-3 p-4 rounded-xl border hover:bg-gray-50 transition"
                  >
                    <div className={`p-2 rounded-lg ${action.color}`}>
                      <Icon size={20} />
                    </div>
                    <span className="font-medium text-gray-900">{action.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Command Bar Quick Actions (for use with Command Palette)
export const CommandBarActions: QuickAction[] = [
  ...defaultActions,
  {
    id: 'search',
    label: 'Search',
    description: 'Search everything',
    icon: Search,
    color: 'bg-gray-100 text-gray-600',
    shortcut: '/'
  },
  {
    id: 'invoice',
    label: 'Create Invoice',
    description: 'Generate a new invoice',
    icon: Receipt,
    color: 'bg-purple-100 text-purple-600',
    href: '/payments/invoices/new',
    shortcut: 'I'
  },
  {
    id: 'broadcast',
    label: 'Send Broadcast',
    description: 'Message all tenants',
    icon: Send,
    color: 'bg-teal-100 text-teal-600',
    href: '/communications/broadcast',
    shortcut: 'B'
  }
];

export default QuickActions;
