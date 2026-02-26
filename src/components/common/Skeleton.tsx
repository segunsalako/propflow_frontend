// Skeleton Loading Components
// src/components/common/Skeleton.tsx

import React from 'react';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean | 'full' | 'sm' | 'md' | 'lg' | 'xl' | 'none';
  animate?: boolean;
}

// Base Skeleton Component
export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width,
  height,
  rounded = 'md',
  animate = true
}) => {
  const roundedClasses = {
    true: 'rounded',
    false: 'rounded-none',
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full'
  };

  const roundedClass = typeof rounded === 'boolean' 
    ? roundedClasses[rounded.toString() as 'true' | 'false']
    : roundedClasses[rounded];

  return (
    <div
      className={`
        bg-gray-200
        ${animate ? 'animate-pulse' : ''}
        ${roundedClass}
        ${className}
      `}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height
      }}
    />
  );
};

// Text Line Skeleton
interface SkeletonTextProps {
  lines?: number;
  lastLineWidth?: string;
  lineHeight?: number;
  spacing?: number;
  className?: string;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 3,
  lastLineWidth = '75%',
  lineHeight = 16,
  spacing = 8,
  className = ''
}) => {
  return (
    <div className={className}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height={lineHeight}
          width={index === lines - 1 ? lastLineWidth : '100%'}
          className={index > 0 ? `mt-${spacing / 4}` : ''}
          style={{ marginTop: index > 0 ? spacing : 0 } as any}
        />
      ))}
    </div>
  );
};

// Avatar Skeleton
interface SkeletonAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const SkeletonAvatar: React.FC<SkeletonAvatarProps> = ({
  size = 'md',
  className = ''
}) => {
  const sizes = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  return (
    <Skeleton
      className={`${sizes[size]} ${className}`}
      rounded="full"
    />
  );
};

// Button Skeleton
interface SkeletonButtonProps {
  size?: 'sm' | 'md' | 'lg';
  width?: string | number;
  className?: string;
}

export const SkeletonButton: React.FC<SkeletonButtonProps> = ({
  size = 'md',
  width = 80,
  className = ''
}) => {
  const heights = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12'
  };

  return (
    <Skeleton
      width={width}
      className={`${heights[size]} ${className}`}
      rounded="lg"
    />
  );
};

// Card Skeleton
interface SkeletonCardProps {
  hasImage?: boolean;
  imageHeight?: number;
  lines?: number;
  hasFooter?: boolean;
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  hasImage = true,
  imageHeight = 160,
  lines = 2,
  hasFooter = false,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm overflow-hidden ${className}`}>
      {hasImage && (
        <Skeleton height={imageHeight} rounded="none" />
      )}
      <div className="p-4">
        <Skeleton height={20} width="60%" className="mb-3" />
        <SkeletonText lines={lines} lineHeight={14} />
        {hasFooter && (
          <div className="flex justify-between mt-4 pt-4 border-t">
            <Skeleton height={32} width={80} rounded="lg" />
            <Skeleton height={32} width={32} rounded="full" />
          </div>
        )}
      </div>
    </div>
  );
};

// Table Row Skeleton
interface SkeletonTableRowProps {
  columns: number;
  className?: string;
}

export const SkeletonTableRow: React.FC<SkeletonTableRowProps> = ({
  columns,
  className = ''
}) => {
  return (
    <tr className={className}>
      {Array.from({ length: columns }).map((_, index) => (
        <td key={index} className="px-4 py-3">
          <Skeleton height={16} width={index === 0 ? '80%' : '60%'} />
        </td>
      ))}
    </tr>
  );
};

// Table Skeleton
interface SkeletonTableProps {
  columns: number;
  rows?: number;
  hasHeader?: boolean;
  className?: string;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  columns,
  rows = 5,
  hasHeader = true,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm overflow-hidden ${className}`}>
      <table className="w-full">
        {hasHeader && (
          <thead className="bg-gray-50 border-b">
            <tr>
              {Array.from({ length: columns }).map((_, index) => (
                <th key={index} className="px-4 py-3 text-left">
                  <Skeleton height={12} width={80} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-gray-100">
          {Array.from({ length: rows }).map((_, index) => (
            <SkeletonTableRow key={index} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

// List Item Skeleton
interface SkeletonListItemProps {
  hasAvatar?: boolean;
  hasAction?: boolean;
  lines?: number;
  className?: string;
}

export const SkeletonListItem: React.FC<SkeletonListItemProps> = ({
  hasAvatar = true,
  hasAction = false,
  lines = 2,
  className = ''
}) => {
  return (
    <div className={`flex items-center gap-3 p-3 ${className}`}>
      {hasAvatar && <SkeletonAvatar size="md" />}
      <div className="flex-1">
        <Skeleton height={16} width="60%" className="mb-2" />
        {lines > 1 && <Skeleton height={12} width="40%" />}
      </div>
      {hasAction && <SkeletonButton size="sm" width={60} />}
    </div>
  );
};

// List Skeleton
interface SkeletonListProps {
  items?: number;
  hasAvatar?: boolean;
  hasAction?: boolean;
  className?: string;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  items = 5,
  hasAvatar = true,
  hasAction = false,
  className = ''
}) => {
  return (
    <div className={`divide-y divide-gray-100 ${className}`}>
      {Array.from({ length: items }).map((_, index) => (
        <SkeletonListItem key={index} hasAvatar={hasAvatar} hasAction={hasAction} />
      ))}
    </div>
  );
};

// Form Field Skeleton
interface SkeletonFormFieldProps {
  hasLabel?: boolean;
  className?: string;
}

export const SkeletonFormField: React.FC<SkeletonFormFieldProps> = ({
  hasLabel = true,
  className = ''
}) => {
  return (
    <div className={className}>
      {hasLabel && <Skeleton height={14} width={100} className="mb-2" />}
      <Skeleton height={40} rounded="lg" />
    </div>
  );
};

// Form Skeleton
interface SkeletonFormProps {
  fields?: number;
  hasSubmitButton?: boolean;
  className?: string;
}

export const SkeletonForm: React.FC<SkeletonFormProps> = ({
  fields = 4,
  hasSubmitButton = true,
  className = ''
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: fields }).map((_, index) => (
        <SkeletonFormField key={index} />
      ))}
      {hasSubmitButton && (
        <div className="flex justify-end pt-4">
          <SkeletonButton size="md" width={120} />
        </div>
      )}
    </div>
  );
};

// Stats Card Skeleton
export const SkeletonStatCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <Skeleton height={14} width={80} />
        <Skeleton height={36} width={36} rounded="lg" />
      </div>
      <Skeleton height={32} width={100} className="mb-2" />
      <Skeleton height={14} width={60} />
    </div>
  );
};

// Dashboard Skeleton
export const SkeletonDashboard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={className}>
      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonStatCard key={i} />
        ))}
      </div>
      
      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <Skeleton height={20} width={120} className="mb-4" />
          <Skeleton height={200} rounded="lg" />
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <Skeleton height={20} width={120} className="mb-4" />
          <Skeleton height={200} rounded="lg" />
        </div>
      </div>

      {/* Table */}
      <SkeletonTable columns={5} rows={5} />
    </div>
  );
};

// Page Header Skeleton
export const SkeletonPageHeader: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`flex justify-between items-center mb-6 ${className}`}>
      <div>
        <Skeleton height={28} width={200} className="mb-2" />
        <Skeleton height={16} width={300} />
      </div>
      <SkeletonButton size="md" width={120} />
    </div>
  );
};

export default Skeleton;
