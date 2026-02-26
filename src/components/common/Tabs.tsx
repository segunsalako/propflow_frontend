// Tabs Component
// src/components/common/Tabs.tsx

import React, { useState, useRef, useEffect, createContext, useContext, ReactNode } from 'react';

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (id: string) => void;
  variant: 'default' | 'pills' | 'underline' | 'enclosed';
  size: 'sm' | 'md' | 'lg';
}

const TabsContext = createContext<TabsContextValue | null>(null);

const useTabsContext = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tab components must be used within a Tabs provider');
  }
  return context;
};

interface TabsProps {
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  variant?: 'default' | 'pills' | 'underline' | 'enclosed';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  defaultValue,
  value,
  onChange,
  variant = 'default',
  size = 'md',
  children,
  className = ''
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue || '');

  const activeTab = value !== undefined ? value : internalValue;

  const setActiveTab = (id: string) => {
    if (value === undefined) {
      setInternalValue(id);
    }
    onChange?.(id);
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab, variant, size }}>
      <div className={className}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

interface TabListProps {
  children: ReactNode;
  className?: string;
}

export const TabList: React.FC<TabListProps> = ({
  children,
  className = ''
}) => {
  const { variant } = useTabsContext();
  const indicatorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const baseClasses = {
    default: 'border-b border-gray-200',
    pills: 'bg-gray-100 p-1 rounded-lg',
    underline: '',
    enclosed: 'border-b border-gray-200'
  };

  return (
    <div
      ref={listRef}
      className={`relative flex ${baseClasses[variant]} ${className}`}
      role="tablist"
    >
      {children}
      {variant === 'underline' && (
        <div
          ref={indicatorRef}
          className="absolute bottom-0 h-0.5 bg-violet-600 transition-all duration-200"
        />
      )}
    </div>
  );
};

interface TabProps {
  id: string;
  children: ReactNode;
  disabled?: boolean;
  icon?: React.ElementType;
  badge?: number | string;
  className?: string;
}

export const Tab: React.FC<TabProps> = ({
  id,
  children,
  disabled = false,
  icon: Icon,
  badge,
  className = ''
}) => {
  const { activeTab, setActiveTab, variant, size } = useTabsContext();
  const isActive = activeTab === id;

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  const variantClasses = {
    default: `
      border-b-2 -mb-px font-medium transition-colors
      ${isActive 
        ? 'border-violet-600 text-violet-600' 
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }
    `,
    pills: `
      rounded-md font-medium transition-all
      ${isActive 
        ? 'bg-white text-gray-900 shadow-sm' 
        : 'text-gray-500 hover:text-gray-700'
      }
    `,
    underline: `
      font-medium transition-colors relative
      ${isActive 
        ? 'text-violet-600' 
        : 'text-gray-500 hover:text-gray-700'
      }
    `,
    enclosed: `
      border border-transparent rounded-t-lg -mb-px font-medium transition-colors
      ${isActive 
        ? 'bg-white border-gray-200 border-b-white text-gray-900' 
        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
      }
    `
  };

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 18
  };

  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-controls={`tabpanel-${id}`}
      id={`tab-${id}`}
      onClick={() => !disabled && setActiveTab(id)}
      disabled={disabled}
      className={`
        flex items-center gap-2
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {Icon && <Icon size={iconSizes[size]} />}
      {children}
      {badge !== undefined && (
        <span className={`
          ml-1 px-1.5 py-0.5 rounded-full text-xs font-medium
          ${isActive 
            ? 'bg-violet-100 text-violet-600' 
            : 'bg-gray-100 text-gray-600'
          }
        `}>
          {badge}
        </span>
      )}
    </button>
  );
};

interface TabPanelsProps {
  children: ReactNode;
  className?: string;
}

export const TabPanels: React.FC<TabPanelsProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};

interface TabPanelProps {
  id: string;
  children: ReactNode;
  className?: string;
}

export const TabPanel: React.FC<TabPanelProps> = ({
  id,
  children,
  className = ''
}) => {
  const { activeTab } = useTabsContext();

  if (activeTab !== id) {
    return null;
  }

  return (
    <div
      role="tabpanel"
      id={`tabpanel-${id}`}
      aria-labelledby={`tab-${id}`}
      className={className}
    >
      {children}
    </div>
  );
};

// Simple Tabs Component (all-in-one)
interface SimpleTab {
  id: string;
  label: string;
  icon?: React.ElementType;
  badge?: number | string;
  disabled?: boolean;
  content: ReactNode;
}

interface SimpleTabsProps {
  tabs: SimpleTab[];
  defaultTab?: string;
  value?: string;
  onChange?: (id: string) => void;
  variant?: TabsProps['variant'];
  size?: TabsProps['size'];
  className?: string;
  contentClassName?: string;
}

export const SimpleTabs: React.FC<SimpleTabsProps> = ({
  tabs,
  defaultTab,
  value,
  onChange,
  variant = 'default',
  size = 'md',
  className = '',
  contentClassName = ''
}) => {
  const defaultValue = defaultTab || tabs[0]?.id;

  return (
    <Tabs
      defaultValue={defaultValue}
      value={value}
      onChange={onChange}
      variant={variant}
      size={size}
      className={className}
    >
      <TabList>
        {tabs.map(tab => (
          <Tab
            key={tab.id}
            id={tab.id}
            icon={tab.icon}
            badge={tab.badge}
            disabled={tab.disabled}
          >
            {tab.label}
          </Tab>
        ))}
      </TabList>
      <TabPanels className={contentClassName}>
        {tabs.map(tab => (
          <TabPanel key={tab.id} id={tab.id}>
            {tab.content}
          </TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  );
};

// Vertical Tabs
interface VerticalTabsProps extends Omit<SimpleTabsProps, 'variant'> {
  tabsWidth?: string;
}

export const VerticalTabs: React.FC<VerticalTabsProps> = ({
  tabs,
  defaultTab,
  value,
  onChange,
  size = 'md',
  tabsWidth = '200px',
  className = '',
  contentClassName = ''
}) => {
  const [activeTab, setActiveTab] = useState(value || defaultTab || tabs[0]?.id);

  const handleChange = (id: string) => {
    setActiveTab(id);
    onChange?.(id);
  };

  const currentTab = value || activeTab;

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <div className={`flex ${className}`}>
      <div
        className="flex-shrink-0 border-r border-gray-200"
        style={{ width: tabsWidth }}
      >
        {tabs.map(tab => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => !tab.disabled && handleChange(tab.id)}
              disabled={tab.disabled}
              className={`
                w-full flex items-center gap-2 text-left border-r-2 -mr-px
                ${sizeClasses[size]}
                ${isActive
                  ? 'border-violet-600 text-violet-600 bg-violet-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }
                ${tab.disabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {Icon && <Icon size={16} />}
              {tab.label}
              {tab.badge !== undefined && (
                <span className={`
                  ml-auto px-1.5 py-0.5 rounded-full text-xs font-medium
                  ${isActive
                    ? 'bg-violet-100 text-violet-600'
                    : 'bg-gray-100 text-gray-600'
                  }
                `}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className={`flex-1 ${contentClassName}`}>
        {tabs.find(t => t.id === currentTab)?.content}
      </div>
    </div>
  );
};

export default Tabs;
