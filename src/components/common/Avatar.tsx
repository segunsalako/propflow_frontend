// Avatar Component
// src/components/common/Avatar.tsx

import React, { useState } from 'react';
import { User } from 'lucide-react';

// Generate consistent color from string
const stringToColor = (str: string): string => {
  const colors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-yellow-500',
    'bg-lime-500',
    'bg-green-500',
    'bg-emerald-500',
    'bg-teal-500',
    'bg-cyan-500',
    'bg-sky-500',
    'bg-blue-500',
    'bg-indigo-500',
    'bg-violet-500',
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-pink-500',
    'bg-rose-500'
  ];
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
};

// Get initials from name
const getInitials = (name: string, maxLength: number = 2): string => {
  if (!name) return '';
  
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, maxLength).toUpperCase();
  }
  
  return parts
    .slice(0, maxLength)
    .map(part => part[0])
    .join('')
    .toUpperCase();
};

interface AvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  shape?: 'circle' | 'rounded';
  status?: 'online' | 'offline' | 'away' | 'busy';
  showStatus?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-24 h-24 text-3xl'
};

const statusSizeClasses = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
  '2xl': 'w-5 h-5'
};

const statusColors = {
  online: 'bg-emerald-500',
  offline: 'bg-gray-400',
  away: 'bg-amber-500',
  busy: 'bg-red-500'
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name,
  size = 'md',
  shape = 'circle',
  status,
  showStatus = false,
  className = '',
  onClick
}) => {
  const [imageError, setImageError] = useState(false);
  
  const initials = name ? getInitials(name) : '';
  const bgColor = name ? stringToColor(name) : 'bg-gray-400';
  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';
  
  const handleImageError = () => {
    setImageError(true);
  };

  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      className={`
        relative inline-flex items-center justify-center
        ${sizeClasses[size]} ${shapeClass}
        ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {src && !imageError ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          onError={handleImageError}
          className={`w-full h-full object-cover ${shapeClass}`}
        />
      ) : initials ? (
        <div className={`w-full h-full flex items-center justify-center text-white font-medium ${bgColor} ${shapeClass}`}>
          {initials}
        </div>
      ) : (
        <div className={`w-full h-full flex items-center justify-center bg-gray-200 text-gray-500 ${shapeClass}`}>
          <User className="w-1/2 h-1/2" />
        </div>
      )}
      
      {showStatus && status && (
        <span
          className={`
            absolute bottom-0 right-0 block border-2 border-white rounded-full
            ${statusSizeClasses[size]} ${statusColors[status]}
          `}
        />
      )}
    </Component>
  );
};

// Avatar Group Component
interface AvatarGroupProps {
  avatars: Array<{
    src?: string;
    name?: string;
    alt?: string;
  }>;
  max?: number;
  size?: AvatarProps['size'];
  shape?: AvatarProps['shape'];
  className?: string;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  max = 4,
  size = 'md',
  shape = 'circle',
  className = ''
}) => {
  const displayed = avatars.slice(0, max);
  const remaining = avatars.length - max;

  const overlapClasses = {
    xs: '-ml-1.5',
    sm: '-ml-2',
    md: '-ml-2.5',
    lg: '-ml-3',
    xl: '-ml-4',
    '2xl': '-ml-6'
  };

  return (
    <div className={`flex items-center ${className}`}>
      {displayed.map((avatar, index) => (
        <div
          key={index}
          className={`relative ${index > 0 ? overlapClasses[size] : ''}`}
          style={{ zIndex: displayed.length - index }}
        >
          <Avatar
            src={avatar.src}
            name={avatar.name}
            alt={avatar.alt}
            size={size}
            shape={shape}
            className="ring-2 ring-white"
          />
        </div>
      ))}
      
      {remaining > 0 && (
        <div
          className={`
            ${overlapClasses[size]}
            ${sizeClasses[size]}
            ${shape === 'circle' ? 'rounded-full' : 'rounded-lg'}
            flex items-center justify-center
            bg-gray-100 text-gray-600 font-medium
            ring-2 ring-white
          `}
          style={{ zIndex: 0 }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
};

// Avatar with Details Component
interface AvatarWithDetailsProps extends AvatarProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const AvatarWithDetails: React.FC<AvatarWithDetailsProps> = ({
  title,
  subtitle,
  action,
  size = 'md',
  ...avatarProps
}) => {
  return (
    <div className="flex items-center gap-3">
      <Avatar size={size} {...avatarProps} />
      <div className="flex-1 min-w-0">
        {title && (
          <p className="font-medium text-gray-900 truncate">{title}</p>
        )}
        {subtitle && (
          <p className="text-sm text-gray-500 truncate">{subtitle}</p>
        )}
      </div>
      {action && (
        <div className="flex-shrink-0">
          {action}
        </div>
      )}
    </div>
  );
};

export default Avatar;
