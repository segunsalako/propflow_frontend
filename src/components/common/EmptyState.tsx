// Empty State Component
// src/components/common/EmptyState.tsx

import React, { ReactNode } from 'react';
import { 
  FileText, 
  Search, 
  Inbox, 
  FolderOpen, 
  Users, 
  Building,
  Home,
  Calendar,
  DollarSign,
  Wrench,
  AlertCircle,
  WifiOff,
  ServerOff,
  Lock,
  Plus,
  CloudOff
} from 'lucide-react';

type EmptyStateType = 
  | 'no-data'
  | 'no-results'
  | 'no-items'
  | 'error'
  | 'offline'
  | 'no-access'
  | 'coming-soon'
  | 'custom';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  icon?: React.ElementType;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ElementType;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  image?: string;
  children?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Default content for different types
const defaultContent: Record<EmptyStateType, { icon: React.ElementType; title: string; description: string }> = {
  'no-data': {
    icon: Inbox,
    title: 'No data yet',
    description: 'Get started by adding your first item.'
  },
  'no-results': {
    icon: Search,
    title: 'No results found',
    description: 'Try adjusting your search or filter criteria.'
  },
  'no-items': {
    icon: FolderOpen,
    title: 'Nothing here',
    description: 'This section is empty.'
  },
  'error': {
    icon: AlertCircle,
    title: 'Something went wrong',
    description: 'An error occurred while loading this content.'
  },
  'offline': {
    icon: WifiOff,
    title: "You're offline",
    description: 'Please check your internet connection and try again.'
  },
  'no-access': {
    icon: Lock,
    title: 'Access restricted',
    description: "You don't have permission to view this content."
  },
  'coming-soon': {
    icon: Calendar,
    title: 'Coming soon',
    description: 'This feature is under development.'
  },
  'custom': {
    icon: FileText,
    title: '',
    description: ''
  }
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'no-data',
  title,
  description,
  icon,
  action,
  secondaryAction,
  image,
  children,
  size = 'md',
  className = ''
}) => {
  const defaults = defaultContent[type];
  const Icon = icon || defaults.icon;
  const displayTitle = title || defaults.title;
  const displayDescription = description || defaults.description;

  const sizeClasses = {
    sm: {
      container: 'py-6',
      icon: 32,
      title: 'text-sm',
      description: 'text-xs',
      button: 'px-3 py-1.5 text-sm'
    },
    md: {
      container: 'py-12',
      icon: 48,
      title: 'text-base',
      description: 'text-sm',
      button: 'px-4 py-2 text-sm'
    },
    lg: {
      container: 'py-16',
      icon: 64,
      title: 'text-lg',
      description: 'text-base',
      button: 'px-6 py-3'
    }
  };

  const sizes = sizeClasses[size];

  return (
    <div className={`flex flex-col items-center justify-center text-center ${sizes.container} ${className}`}>
      {image ? (
        <img 
          src={image} 
          alt="" 
          className="mb-4"
          style={{ maxWidth: sizes.icon * 2, maxHeight: sizes.icon * 2 }}
        />
      ) : (
        <div className="mb-4 text-gray-300">
          <Icon size={sizes.icon} strokeWidth={1.5} />
        </div>
      )}

      {displayTitle && (
        <h3 className={`font-semibold text-gray-900 mb-1 ${sizes.title}`}>
          {displayTitle}
        </h3>
      )}

      {displayDescription && (
        <p className={`text-gray-500 max-w-sm mb-4 ${sizes.description}`}>
          {displayDescription}
        </p>
      )}

      {children}

      {(action || secondaryAction) && (
        <div className="flex items-center gap-3 mt-2">
          {action && (
            <button
              onClick={action.onClick}
              className={`
                flex items-center gap-2 font-medium rounded-lg
                bg-violet-600 text-white hover:bg-violet-700
                ${sizes.button}
              `}
            >
              {action.icon && <action.icon size={16} />}
              {action.label}
            </button>
          )}
          {secondaryAction && (
            <button
              onClick={secondaryAction.onClick}
              className={`
                font-medium text-gray-600 hover:text-gray-800
                ${sizes.button}
              `}
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Preset Empty States for common use cases
interface PresetEmptyStateProps {
  action?: EmptyStateProps['action'];
  className?: string;
}

export const NoPropertiesState: React.FC<PresetEmptyStateProps> = ({ action, className }) => (
  <EmptyState
    icon={Building}
    title="No properties yet"
    description="Add your first property to start managing your portfolio."
    action={action || { label: 'Add Property', onClick: () => {}, icon: Plus }}
    className={className}
  />
);

export const NoTenantsState: React.FC<PresetEmptyStateProps> = ({ action, className }) => (
  <EmptyState
    icon={Users}
    title="No tenants"
    description="Add tenants to your properties to manage leases and payments."
    action={action || { label: 'Add Tenant', onClick: () => {}, icon: Plus }}
    className={className}
  />
);

export const NoUnitsState: React.FC<PresetEmptyStateProps> = ({ action, className }) => (
  <EmptyState
    icon={Home}
    title="No units"
    description="Add units to this property to start managing them."
    action={action || { label: 'Add Unit', onClick: () => {}, icon: Plus }}
    className={className}
  />
);

export const NoPaymentsState: React.FC<PresetEmptyStateProps> = ({ action, className }) => (
  <EmptyState
    icon={DollarSign}
    title="No payments"
    description="Payment history will appear here once payments are recorded."
    className={className}
  />
);

export const NoMaintenanceState: React.FC<PresetEmptyStateProps> = ({ action, className }) => (
  <EmptyState
    icon={Wrench}
    title="No maintenance requests"
    description="Work orders and maintenance requests will appear here."
    action={action || { label: 'Create Work Order', onClick: () => {}, icon: Plus }}
    className={className}
  />
);

export const NoDocumentsState: React.FC<PresetEmptyStateProps> = ({ action, className }) => (
  <EmptyState
    icon={FileText}
    title="No documents"
    description="Upload documents to keep everything organized in one place."
    action={action || { label: 'Upload Document', onClick: () => {}, icon: Plus }}
    className={className}
  />
);

export const SearchNoResultsState: React.FC<{ query?: string; onClear?: () => void; className?: string }> = ({ 
  query, 
  onClear,
  className 
}) => (
  <EmptyState
    type="no-results"
    title="No results found"
    description={query ? `No results for "${query}". Try different keywords.` : 'Try adjusting your search or filters.'}
    secondaryAction={onClear ? { label: 'Clear search', onClick: onClear } : undefined}
    className={className}
  />
);

export const ErrorState: React.FC<{ onRetry?: () => void; className?: string }> = ({ 
  onRetry, 
  className 
}) => (
  <EmptyState
    type="error"
    title="Something went wrong"
    description="We couldn't load this content. Please try again."
    action={onRetry ? { label: 'Try Again', onClick: onRetry } : undefined}
    className={className}
  />
);

export const OfflineState: React.FC<{ onRetry?: () => void; className?: string }> = ({ 
  onRetry, 
  className 
}) => (
  <EmptyState
    type="offline"
    action={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
    className={className}
  />
);

export const NoAccessState: React.FC<{ className?: string }> = ({ className }) => (
  <EmptyState
    type="no-access"
    className={className}
  />
);

export const ComingSoonState: React.FC<{ feature?: string; className?: string }> = ({ 
  feature,
  className 
}) => (
  <EmptyState
    type="coming-soon"
    title={feature ? `${feature} coming soon` : 'Coming soon'}
    description="We're working on this feature. Check back later!"
    className={className}
  />
);

// Table Empty State (for use inside tables)
interface TableEmptyStateProps {
  colSpan: number;
  message?: string;
  action?: EmptyStateProps['action'];
}

export const TableEmptyState: React.FC<TableEmptyStateProps> = ({
  colSpan,
  message = 'No data available',
  action
}) => (
  <tr>
    <td colSpan={colSpan}>
      <EmptyState
        type="no-data"
        title={message}
        description=""
        action={action}
        size="sm"
      />
    </td>
  </tr>
);

export default EmptyState;
