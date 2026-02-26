// Popover Component
// src/components/common/Popover.tsx

import React, { useState, useRef, useEffect, useCallback, ReactNode } from 'react';
import { useClickOutside } from '../../hooks/useClickOutside';

type PopoverPlacement = 
  | 'top' 
  | 'top-start' 
  | 'top-end'
  | 'bottom' 
  | 'bottom-start' 
  | 'bottom-end'
  | 'left' 
  | 'left-start' 
  | 'left-end'
  | 'right' 
  | 'right-start' 
  | 'right-end';

interface PopoverProps {
  trigger: ReactNode;
  content: ReactNode;
  placement?: PopoverPlacement;
  offset?: number;
  showArrow?: boolean;
  triggerOn?: 'click' | 'hover';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  closeOnContentClick?: boolean;
  className?: string;
  contentClassName?: string;
}

export const Popover: React.FC<PopoverProps> = ({
  trigger,
  content,
  placement = 'bottom',
  offset = 8,
  showArrow = false,
  triggerOn = 'click',
  open: controlledOpen,
  onOpenChange,
  disabled = false,
  closeOnContentClick = false,
  className = '',
  contentClassName = ''
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Controlled vs uncontrolled
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  
  const setOpen = useCallback((value: boolean) => {
    if (!isControlled) {
      setInternalOpen(value);
    }
    onOpenChange?.(value);
  }, [isControlled, onOpenChange]);

  // Close on click outside
  useClickOutside(contentRef, () => {
    if (isOpen && triggerOn === 'click') {
      setOpen(false);
    }
  }, [triggerRef]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setOpen(false);
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, setOpen]);

  // Handle click trigger
  const handleClick = () => {
    if (!disabled && triggerOn === 'click') {
      setOpen(!isOpen);
    }
  };

  // Handle hover trigger
  const handleMouseEnter = () => {
    if (!disabled && triggerOn === 'hover') {
      setOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (!disabled && triggerOn === 'hover') {
      setOpen(false);
    }
  };

  // Handle content click
  const handleContentClick = () => {
    if (closeOnContentClick) {
      setOpen(false);
    }
  };

  // Position classes
  const getPositionClasses = (): string => {
    switch (placement) {
      case 'top':
        return 'bottom-full left-1/2 -translate-x-1/2 mb-2';
      case 'top-start':
        return 'bottom-full left-0 mb-2';
      case 'top-end':
        return 'bottom-full right-0 mb-2';
      case 'bottom':
        return 'top-full left-1/2 -translate-x-1/2 mt-2';
      case 'bottom-start':
        return 'top-full left-0 mt-2';
      case 'bottom-end':
        return 'top-full right-0 mt-2';
      case 'left':
        return 'right-full top-1/2 -translate-y-1/2 mr-2';
      case 'left-start':
        return 'right-full top-0 mr-2';
      case 'left-end':
        return 'right-full bottom-0 mr-2';
      case 'right':
        return 'left-full top-1/2 -translate-y-1/2 ml-2';
      case 'right-start':
        return 'left-full top-0 ml-2';
      case 'right-end':
        return 'left-full bottom-0 ml-2';
      default:
        return 'top-full left-1/2 -translate-x-1/2 mt-2';
    }
  };

  // Arrow position classes
  const getArrowClasses = (): string => {
    if (placement.startsWith('top')) {
      return 'top-full left-1/2 -translate-x-1/2 border-t-gray-800 border-x-transparent border-b-transparent';
    }
    if (placement.startsWith('bottom')) {
      return 'bottom-full left-1/2 -translate-x-1/2 border-b-gray-800 border-x-transparent border-t-transparent';
    }
    if (placement.startsWith('left')) {
      return 'left-full top-1/2 -translate-y-1/2 border-l-gray-800 border-y-transparent border-r-transparent';
    }
    if (placement.startsWith('right')) {
      return 'right-full top-1/2 -translate-y-1/2 border-r-gray-800 border-y-transparent border-l-transparent';
    }
    return '';
  };

  return (
    <div 
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger */}
      <div 
        ref={triggerRef}
        onClick={handleClick}
        className="cursor-pointer"
      >
        {trigger}
      </div>

      {/* Content */}
      {isOpen && (
        <div
          ref={contentRef}
          onClick={handleContentClick}
          className={`
            absolute z-50
            ${getPositionClasses()}
            ${contentClassName}
          `}
          style={{ marginTop: placement.startsWith('bottom') ? offset : undefined }}
        >
          {/* Arrow */}
          {showArrow && (
            <div
              className={`
                absolute w-0 h-0 border-4
                ${getArrowClasses()}
              `}
            />
          )}
          
          {content}
        </div>
      )}
    </div>
  );
};

// Simple Tooltip Component built on Popover
interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: PopoverPlacement;
  delay?: number;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  placement = 'top',
  delay = 200,
  className = ''
}) => {
  const [show, setShow] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => setShow(true), delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setShow(false);
  };

  return (
    <Popover
      trigger={
        <span
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {children}
        </span>
      }
      content={
        <div className={`px-2 py-1 text-sm text-white bg-gray-800 rounded shadow-lg ${className}`}>
          {content}
        </div>
      }
      placement={placement}
      triggerOn="hover"
      open={show}
      onOpenChange={setShow}
      showArrow
    />
  );
};

// Dropdown Menu Component built on Popover
interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ElementType;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownItem[];
  placement?: PopoverPlacement;
  className?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  placement = 'bottom-end',
  className = ''
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
      placement={placement}
      closeOnContentClick
      content={
        <div className={`min-w-[160px] bg-white rounded-lg shadow-lg border border-gray-200 py-1 ${className}`}>
          {items.map((item, index) => {
            if (item.divider) {
              return <div key={index} className="border-t border-gray-200 my-1" />;
            }

            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!item.disabled) {
                    item.onClick?.();
                    setOpen(false);
                  }
                }}
                disabled={item.disabled}
                className={`
                  w-full flex items-center gap-2 px-3 py-2 text-sm text-left
                  ${item.disabled 
                    ? 'text-gray-400 cursor-not-allowed' 
                    : item.danger 
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
              >
                {Icon && <Icon size={16} />}
                {item.label}
              </button>
            );
          })}
        </div>
      }
    />
  );
};

// Context Menu (Right-click menu)
interface ContextMenuProps {
  children: ReactNode;
  items: DropdownItem[];
  className?: string;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  children,
  items,
  className = ''
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [show, setShow] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useClickOutside(menuRef, () => setShow(false));

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
    setShow(true);
  };

  return (
    <>
      <div onContextMenu={handleContextMenu}>
        {children}
      </div>

      {show && (
        <div
          ref={menuRef}
          className={`fixed z-50 min-w-[160px] bg-white rounded-lg shadow-lg border border-gray-200 py-1 ${className}`}
          style={{ left: position.x, top: position.y }}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return <div key={index} className="border-t border-gray-200 my-1" />;
            }

            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!item.disabled) {
                    item.onClick?.();
                    setShow(false);
                  }
                }}
                disabled={item.disabled}
                className={`
                  w-full flex items-center gap-2 px-3 py-2 text-sm text-left
                  ${item.disabled 
                    ? 'text-gray-400 cursor-not-allowed' 
                    : item.danger 
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
              >
                {Icon && <Icon size={16} />}
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Popover;
