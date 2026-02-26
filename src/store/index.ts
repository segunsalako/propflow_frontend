// Frontend Data Stores
// frontend/src/store/index.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============ PROPERTIES STORE ============
interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  property_type: string;
  total_units: number;
  status: string;
}

interface PropertiesStore {
  properties: Property[];
  selectedProperty: Property | null;
  loading: boolean;
  error: string | null;
  setProperties: (properties: Property[]) => void;
  setSelectedProperty: (property: Property | null) => void;
  addProperty: (property: Property) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const usePropertiesStore = create<PropertiesStore>((set) => ({
  properties: [],
  selectedProperty: null,
  loading: false,
  error: null,
  setProperties: (properties) => set({ properties }),
  setSelectedProperty: (property) => set({ selectedProperty: property }),
  addProperty: (property) => set((state) => ({ 
    properties: [...state.properties, property] 
  })),
  updateProperty: (id, updates) => set((state) => ({
    properties: state.properties.map((p) => 
      p.id === id ? { ...p, ...updates } : p
    ),
  })),
  deleteProperty: (id) => set((state) => ({
    properties: state.properties.filter((p) => p.id !== id),
  })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));

// ============ UNITS STORE ============
interface Unit {
  id: string;
  property_id: string;
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  rent_amount: number;
  status: string;
}

interface UnitsStore {
  units: Unit[];
  loading: boolean;
  setUnits: (units: Unit[]) => void;
  addUnit: (unit: Unit) => void;
  updateUnit: (id: string, updates: Partial<Unit>) => void;
  deleteUnit: (id: string) => void;
  getUnitsByProperty: (propertyId: string) => Unit[];
}

export const useUnitsStore = create<UnitsStore>((set, get) => ({
  units: [],
  loading: false,
  setUnits: (units) => set({ units }),
  addUnit: (unit) => set((state) => ({ units: [...state.units, unit] })),
  updateUnit: (id, updates) => set((state) => ({
    units: state.units.map((u) => u.id === id ? { ...u, ...updates } : u),
  })),
  deleteUnit: (id) => set((state) => ({
    units: state.units.filter((u) => u.id !== id),
  })),
  getUnitsByProperty: (propertyId) => get().units.filter((u) => u.property_id === propertyId),
}));

// ============ TENANTS STORE ============
interface Tenant {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  status: string;
}

interface TenantsStore {
  tenants: Tenant[];
  selectedTenant: Tenant | null;
  loading: boolean;
  setTenants: (tenants: Tenant[]) => void;
  setSelectedTenant: (tenant: Tenant | null) => void;
  addTenant: (tenant: Tenant) => void;
  updateTenant: (id: string, updates: Partial<Tenant>) => void;
}

export const useTenantsStore = create<TenantsStore>((set) => ({
  tenants: [],
  selectedTenant: null,
  loading: false,
  setTenants: (tenants) => set({ tenants }),
  setSelectedTenant: (tenant) => set({ selectedTenant: tenant }),
  addTenant: (tenant) => set((state) => ({ tenants: [...state.tenants, tenant] })),
  updateTenant: (id, updates) => set((state) => ({
    tenants: state.tenants.map((t) => t.id === id ? { ...t, ...updates } : t),
  })),
}));

// ============ LEASES STORE ============
interface Lease {
  id: string;
  tenant_id: string;
  unit_id: string;
  start_date: string;
  end_date: string;
  rent_amount: number;
  status: string;
}

interface LeasesStore {
  leases: Lease[];
  expiringLeases: Lease[];
  setLeases: (leases: Lease[]) => void;
  setExpiringLeases: (leases: Lease[]) => void;
  addLease: (lease: Lease) => void;
  updateLease: (id: string, updates: Partial<Lease>) => void;
}

export const useLeasesStore = create<LeasesStore>((set) => ({
  leases: [],
  expiringLeases: [],
  setLeases: (leases) => set({ leases }),
  setExpiringLeases: (leases) => set({ expiringLeases: leases }),
  addLease: (lease) => set((state) => ({ leases: [...state.leases, lease] })),
  updateLease: (id, updates) => set((state) => ({
    leases: state.leases.map((l) => l.id === id ? { ...l, ...updates } : l),
  })),
}));

// ============ WORK ORDERS STORE ============
interface WorkOrder {
  id: string;
  unit_id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
}

interface WorkOrdersStore {
  workOrders: WorkOrder[];
  loading: boolean;
  filters: {
    status?: string;
    priority?: string;
    property_id?: string;
  };
  setWorkOrders: (workOrders: WorkOrder[]) => void;
  addWorkOrder: (workOrder: WorkOrder) => void;
  updateWorkOrder: (id: string, updates: Partial<WorkOrder>) => void;
  setFilters: (filters: WorkOrdersStore['filters']) => void;
}

export const useWorkOrdersStore = create<WorkOrdersStore>((set) => ({
  workOrders: [],
  loading: false,
  filters: {},
  setWorkOrders: (workOrders) => set({ workOrders }),
  addWorkOrder: (workOrder) => set((state) => ({ 
    workOrders: [...state.workOrders, workOrder] 
  })),
  updateWorkOrder: (id, updates) => set((state) => ({
    workOrders: state.workOrders.map((w) => w.id === id ? { ...w, ...updates } : w),
  })),
  setFilters: (filters) => set({ filters }),
}));

// ============ NOTIFICATIONS STORE ============
interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

interface NotificationsStore {
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  setNotifications: (notifications) => set({ 
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
  }),
  addNotification: (notification) => set((state) => ({ 
    notifications: [notification, ...state.notifications],
    unreadCount: state.unreadCount + (notification.read ? 0 : 1),
  })),
  markAsRead: (id) => set((state) => ({
    notifications: state.notifications.map((n) => 
      n.id === id ? { ...n, read: true } : n
    ),
    unreadCount: Math.max(0, state.unreadCount - 1),
  })),
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
    unreadCount: 0,
  })),
  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));

// ============ UI STORE ============
interface UIStore {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  modalOpen: string | null;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: 'light',
      modalOpen: null,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setTheme: (theme) => set({ theme }),
      openModal: (modalId) => set({ modalOpen: modalId }),
      closeModal: () => set({ modalOpen: null }),
    }),
    {
      name: 'propflow-ui',
      partialize: (state) => ({ theme: state.theme, sidebarOpen: state.sidebarOpen }),
    }
  )
);

// ============ DASHBOARD STORE ============
interface DashboardMetrics {
  total_properties: number;
  total_units: number;
  occupied_units: number;
  vacant_units: number;
  occupancy_rate: number;
  total_tenants: number;
  active_leases: number;
  expiring_leases: number;
  open_work_orders: number;
  monthly_revenue: number;
  collected_this_month: number;
  outstanding_balance: number;
}

interface DashboardStore {
  metrics: DashboardMetrics | null;
  recentActivity: any[];
  loading: boolean;
  lastUpdated: Date | null;
  setMetrics: (metrics: DashboardMetrics) => void;
  setRecentActivity: (activity: any[]) => void;
  setLoading: (loading: boolean) => void;
  refresh: () => void;
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  metrics: null,
  recentActivity: [],
  loading: false,
  lastUpdated: null,
  setMetrics: (metrics) => set({ metrics, lastUpdated: new Date() }),
  setRecentActivity: (activity) => set({ recentActivity: activity }),
  setLoading: (loading) => set({ loading }),
  refresh: () => set({ lastUpdated: null }),
}));

// ============ SEARCH STORE ============
interface SearchStore {
  query: string;
  results: any[];
  loading: boolean;
  recentSearches: string[];
  setQuery: (query: string) => void;
  setResults: (results: any[]) => void;
  setLoading: (loading: boolean) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

export const useSearchStore = create<SearchStore>()(
  persist(
    (set, get) => ({
      query: '',
      results: [],
      loading: false,
      recentSearches: [],
      setQuery: (query) => set({ query }),
      setResults: (results) => set({ results }),
      setLoading: (loading) => set({ loading }),
      addRecentSearch: (query) => {
        const recent = get().recentSearches.filter((s) => s !== query);
        set({ recentSearches: [query, ...recent].slice(0, 10) });
      },
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: 'propflow-search',
      partialize: (state) => ({ recentSearches: state.recentSearches }),
    }
  )
);
