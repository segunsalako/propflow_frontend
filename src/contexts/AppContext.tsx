// App Context Provider
// src/contexts/AppContext.tsx

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { propertiesApi } from '../api/propertiesApi';
import { settingsApi } from '../api/settingsApi';
import { notificationsApi } from '../api/notificationsApi';

// Types
interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  total_units: number;
  occupancy_rate: number;
}

interface OrganizationSettings {
  id: string;
  name: string;
  logo?: string;
  timezone: string;
  currency: string;
  date_format: string;
}

interface AppState {
  // Properties
  properties: Property[];
  selectedPropertyId: string | null;
  propertiesLoading: boolean;
  
  // Settings
  organizationSettings: OrganizationSettings | null;
  settingsLoading: boolean;
  
  // Notifications
  unreadNotificationCount: number;
  
  // UI State
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  
  // Errors
  error: string | null;
}

type AppAction =
  | { type: 'SET_PROPERTIES'; payload: Property[] }
  | { type: 'SET_PROPERTIES_LOADING'; payload: boolean }
  | { type: 'SELECT_PROPERTY'; payload: string | null }
  | { type: 'SET_ORGANIZATION_SETTINGS'; payload: OrganizationSettings }
  | { type: 'SET_SETTINGS_LOADING'; payload: boolean }
  | { type: 'SET_UNREAD_COUNT'; payload: number }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' | 'system' }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Actions
  loadProperties: () => Promise<void>;
  selectProperty: (propertyId: string | null) => void;
  loadOrganizationSettings: () => Promise<void>;
  refreshNotificationCount: () => Promise<void>;
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  clearError: () => void;
}

const initialState: AppState = {
  properties: [],
  selectedPropertyId: null,
  propertiesLoading: false,
  organizationSettings: null,
  settingsLoading: false,
  unreadNotificationCount: 0,
  sidebarCollapsed: false,
  theme: 'light',
  error: null
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PROPERTIES':
      return { ...state, properties: action.payload };
    case 'SET_PROPERTIES_LOADING':
      return { ...state, propertiesLoading: action.payload };
    case 'SELECT_PROPERTY':
      return { ...state, selectedPropertyId: action.payload };
    case 'SET_ORGANIZATION_SETTINGS':
      return { ...state, organizationSettings: action.payload };
    case 'SET_SETTINGS_LOADING':
      return { ...state, settingsLoading: action.payload };
    case 'SET_UNREAD_COUNT':
      return { ...state, unreadNotificationCount: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load properties
  const loadProperties = useCallback(async () => {
    try {
      dispatch({ type: 'SET_PROPERTIES_LOADING', payload: true });
      const response = await propertiesApi.getProperties({ status: 'active' });
      dispatch({ type: 'SET_PROPERTIES', payload: response.properties });
      
      // Auto-select first property if none selected
      if (!state.selectedPropertyId && response.properties.length > 0) {
        const savedPropertyId = localStorage.getItem('selectedPropertyId');
        const propertyToSelect = savedPropertyId && response.properties.find(p => p.id === savedPropertyId)
          ? savedPropertyId
          : response.properties[0].id;
        dispatch({ type: 'SELECT_PROPERTY', payload: propertyToSelect });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load properties' });
    } finally {
      dispatch({ type: 'SET_PROPERTIES_LOADING', payload: false });
    }
  }, [state.selectedPropertyId]);

  // Select property
  const selectProperty = useCallback((propertyId: string | null) => {
    dispatch({ type: 'SELECT_PROPERTY', payload: propertyId });
    if (propertyId) {
      localStorage.setItem('selectedPropertyId', propertyId);
    } else {
      localStorage.removeItem('selectedPropertyId');
    }
  }, []);

  // Load organization settings
  const loadOrganizationSettings = useCallback(async () => {
    try {
      dispatch({ type: 'SET_SETTINGS_LOADING', payload: true });
      const settings = await settingsApi.getOrganizationSettings();
      dispatch({ type: 'SET_ORGANIZATION_SETTINGS', payload: settings });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load organization settings' });
    } finally {
      dispatch({ type: 'SET_SETTINGS_LOADING', payload: false });
    }
  }, []);

  // Refresh notification count
  const refreshNotificationCount = useCallback(async () => {
    try {
      const { count } = await notificationsApi.getUnreadCount();
      dispatch({ type: 'SET_UNREAD_COUNT', payload: count });
    } catch (error) {
      console.error('Failed to fetch notification count:', error);
    }
  }, []);

  // Toggle sidebar
  const toggleSidebar = useCallback(() => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  }, []);

  // Set theme
  const setTheme = useCallback((theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'SET_THEME', payload: theme });
    localStorage.setItem('theme', theme);
    
    // Apply theme to document
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Initialize on mount
  useEffect(() => {
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }

    // Load saved sidebar state
    const savedSidebarCollapsed = localStorage.getItem('sidebarCollapsed');
    if (savedSidebarCollapsed === 'true') {
      dispatch({ type: 'TOGGLE_SIDEBAR' });
    }
  }, [setTheme]);

  // Save sidebar state
  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', String(state.sidebarCollapsed));
  }, [state.sidebarCollapsed]);

  // Poll for notification count
  useEffect(() => {
    refreshNotificationCount();
    const interval = setInterval(refreshNotificationCount, 60000); // Every minute
    return () => clearInterval(interval);
  }, [refreshNotificationCount]);

  const value: AppContextValue = {
    state,
    dispatch,
    loadProperties,
    selectProperty,
    loadOrganizationSettings,
    refreshNotificationCount,
    toggleSidebar,
    setTheme,
    clearError
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Selector hooks for specific state slices
export const useProperties = () => {
  const { state, loadProperties, selectProperty } = useApp();
  return {
    properties: state.properties,
    selectedPropertyId: state.selectedPropertyId,
    selectedProperty: state.properties.find(p => p.id === state.selectedPropertyId),
    loading: state.propertiesLoading,
    loadProperties,
    selectProperty
  };
};

export const useOrganizationSettings = () => {
  const { state, loadOrganizationSettings } = useApp();
  return {
    settings: state.organizationSettings,
    loading: state.settingsLoading,
    loadOrganizationSettings
  };
};

export const useNotificationCount = () => {
  const { state, refreshNotificationCount } = useApp();
  return {
    count: state.unreadNotificationCount,
    refresh: refreshNotificationCount
  };
};

export const useTheme = () => {
  const { state, setTheme } = useApp();
  return {
    theme: state.theme,
    setTheme
  };
};

export const useSidebar = () => {
  const { state, toggleSidebar } = useApp();
  return {
    collapsed: state.sidebarCollapsed,
    toggle: toggleSidebar
  };
};

export default AppContext;
