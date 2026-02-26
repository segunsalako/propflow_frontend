// API Endpoints
// src/api/endpoints.ts

import apiClient, { PaginatedResponse } from './client';
import type { 
  User, Property, Unit, Tenant, Lease, Payment, Lead, WorkOrder, Task,
  PropertyStats, DashboardData, LoginCredentials, AuthResponse
} from '../types';

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/login', credentials);
    return data;
  },

  register: async (userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    organization_name: string;
  }): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/register', userData);
    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  getMe: async (): Promise<User> => {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  updateProfile: async (updates: Partial<User>): Promise<User> => {
    const { data } = await apiClient.put('/auth/me', updates);
    return data;
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.put('/auth/password', { current_password: currentPassword, new_password: newPassword });
  },
};

// Properties API
export const propertiesApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Property>> => {
    const { data } = await apiClient.get('/properties', { params });
    return data;
  },

  getById: async (id: string): Promise<Property> => {
    const { data } = await apiClient.get(`/properties/${id}`);
    return data;
  },

  create: async (property: Partial<Property>): Promise<Property> => {
    const { data } = await apiClient.post('/properties', property);
    return data;
  },

  update: async (id: string, updates: Partial<Property>): Promise<Property> => {
    const { data } = await apiClient.put(`/properties/${id}`, updates);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/properties/${id}`);
  },

  getStats: async (id: string): Promise<PropertyStats> => {
    const { data } = await apiClient.get(`/properties/${id}/stats`);
    return data;
  },

  assignManager: async (propertyId: string, userId: string, isPrimary = false): Promise<Property> => {
    const { data } = await apiClient.post(`/properties/${propertyId}/managers`, { user_id: userId, is_primary: isPrimary });
    return data;
  },
};

// Units API
export const unitsApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Unit>> => {
    const { data } = await apiClient.get('/units', { params });
    return data;
  },

  getById: async (id: string): Promise<Unit> => {
    const { data } = await apiClient.get(`/units/${id}`);
    return data;
  },

  getVacant: async (propertyId?: string): Promise<Unit[]> => {
    const { data } = await apiClient.get('/units/vacant', { params: { property_id: propertyId } });
    return data;
  },

  create: async (unit: Partial<Unit>): Promise<Unit> => {
    const { data } = await apiClient.post('/units', unit);
    return data;
  },

  update: async (id: string, updates: Partial<Unit>): Promise<Unit> => {
    const { data } = await apiClient.put(`/units/${id}`, updates);
    return data;
  },

  updateStatus: async (id: string, status: string): Promise<Unit> => {
    const { data } = await apiClient.put(`/units/${id}/status`, { status });
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/units/${id}`);
  },
};

// Tenants API
export const tenantsApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Tenant>> => {
    const { data } = await apiClient.get('/tenants', { params });
    return data;
  },

  getById: async (id: string): Promise<Tenant> => {
    const { data } = await apiClient.get(`/tenants/${id}`);
    return data;
  },

  getOverdue: async (): Promise<Tenant[]> => {
    const { data } = await apiClient.get('/tenants/overdue');
    return data;
  },

  create: async (tenant: Partial<Tenant>): Promise<Tenant> => {
    const { data } = await apiClient.post('/tenants', tenant);
    return data;
  },

  update: async (id: string, updates: Partial<Tenant>): Promise<Tenant> => {
    const { data } = await apiClient.put(`/tenants/${id}`, updates);
    return data;
  },

  getLedger: async (id: string, startDate?: string, endDate?: string): Promise<any> => {
    const { data } = await apiClient.get(`/tenants/${id}/ledger`, { params: { start_date: startDate, end_date: endDate } });
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/tenants/${id}`);
  },
};

// Leases API
export const leasesApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Lease>> => {
    const { data } = await apiClient.get('/leases', { params });
    return data;
  },

  getById: async (id: string): Promise<Lease> => {
    const { data } = await apiClient.get(`/leases/${id}`);
    return data;
  },

  getExpiring: async (days = 60): Promise<Lease[]> => {
    const { data } = await apiClient.get('/leases/expiring', { params: { days } });
    return data;
  },

  create: async (lease: Partial<Lease>): Promise<Lease> => {
    const { data } = await apiClient.post('/leases', lease);
    return data;
  },

  update: async (id: string, updates: Partial<Lease>): Promise<Lease> => {
    const { data } = await apiClient.put(`/leases/${id}`, updates);
    return data;
  },

  activate: async (id: string): Promise<Lease> => {
    const { data } = await apiClient.post(`/leases/${id}/activate`);
    return data;
  },

  terminate: async (id: string, moveOutDate: string, reason?: string): Promise<Lease> => {
    const { data } = await apiClient.post(`/leases/${id}/terminate`, { move_out_date: moveOutDate, reason });
    return data;
  },

  renew: async (id: string, newEndDate: string, newRent?: number): Promise<Lease> => {
    const { data } = await apiClient.post(`/leases/${id}/renew`, { new_end_date: newEndDate, new_rent: newRent });
    return data;
  },
};

// Payments API
export const paymentsApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Payment>> => {
    const { data } = await apiClient.get('/payments', { params });
    return data;
  },

  getById: async (id: string): Promise<Payment> => {
    const { data } = await apiClient.get(`/payments/${id}`);
    return data;
  },

  create: async (payment: Partial<Payment>): Promise<Payment> => {
    const { data } = await apiClient.post('/payments', payment);
    return data;
  },

  refund: async (id: string, amount?: number, reason?: string): Promise<any> => {
    const { data } = await apiClient.post(`/payments/${id}/refund`, { amount, reason });
    return data;
  },

  getStats: async (startDate?: string, endDate?: string, propertyId?: string): Promise<any> => {
    const { data } = await apiClient.get('/payments/stats', { params: { start_date: startDate, end_date: endDate, property_id: propertyId } });
    return data;
  },
};

// Leads API
export const leadsApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Lead>> => {
    const { data } = await apiClient.get('/leads', { params });
    return data;
  },

  getById: async (id: string): Promise<Lead> => {
    const { data } = await apiClient.get(`/leads/${id}`);
    return data;
  },

  getPipeline: async (propertyId?: string): Promise<any[]> => {
    const { data } = await apiClient.get('/leads/pipeline', { params: { property_id: propertyId } });
    return data;
  },

  create: async (lead: Partial<Lead>): Promise<Lead> => {
    const { data } = await apiClient.post('/leads', lead);
    return data;
  },

  update: async (id: string, updates: Partial<Lead>): Promise<Lead> => {
    const { data } = await apiClient.put(`/leads/${id}`, updates);
    return data;
  },

  updateStage: async (id: string, stage: string, notes?: string): Promise<Lead> => {
    const { data } = await apiClient.put(`/leads/${id}/stage`, { stage, notes });
    return data;
  },

  scheduleTour: async (id: string, tourDate: string, notes?: string): Promise<Lead> => {
    const { data } = await apiClient.post(`/leads/${id}/schedule-tour`, { tour_date: tourDate, notes });
    return data;
  },

  convert: async (id: string, unitId: string, leaseData: any): Promise<any> => {
    const { data } = await apiClient.post(`/leads/${id}/convert`, { unit_id: unitId, lease_data: leaseData });
    return data;
  },

  markLost: async (id: string, reason: string): Promise<Lead> => {
    const { data } = await apiClient.post(`/leads/${id}/lost`, { reason });
    return data;
  },
};

// Work Orders API
export const workOrdersApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<WorkOrder>> => {
    const { data } = await apiClient.get('/work-orders', { params });
    return data;
  },

  getById: async (id: string): Promise<WorkOrder> => {
    const { data } = await apiClient.get(`/work-orders/${id}`);
    return data;
  },

  getStats: async (propertyId?: string): Promise<any> => {
    const { data } = await apiClient.get('/work-orders/stats', { params: { property_id: propertyId } });
    return data;
  },

  create: async (workOrder: Partial<WorkOrder>): Promise<WorkOrder> => {
    const { data } = await apiClient.post('/work-orders', workOrder);
    return data;
  },

  update: async (id: string, updates: Partial<WorkOrder>): Promise<WorkOrder> => {
    const { data } = await apiClient.put(`/work-orders/${id}`, updates);
    return data;
  },

  assign: async (id: string, userId: string): Promise<WorkOrder> => {
    const { data } = await apiClient.post(`/work-orders/${id}/assign`, { user_id: userId });
    return data;
  },

  start: async (id: string): Promise<WorkOrder> => {
    const { data } = await apiClient.post(`/work-orders/${id}/start`);
    return data;
  },

  complete: async (id: string, completionData: any): Promise<WorkOrder> => {
    const { data } = await apiClient.post(`/work-orders/${id}/complete`, completionData);
    return data;
  },

  cancel: async (id: string, reason?: string): Promise<WorkOrder> => {
    const { data } = await apiClient.post(`/work-orders/${id}/cancel`, { reason });
    return data;
  },
};

// Tasks API
export const tasksApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<Task>> => {
    const { data } = await apiClient.get('/tasks', { params });
    return data;
  },

  getById: async (id: string): Promise<Task> => {
    const { data } = await apiClient.get(`/tasks/${id}`);
    return data;
  },

  getMyTasks: async (): Promise<Task[]> => {
    const { data } = await apiClient.get('/tasks/my');
    return data;
  },

  getUpcoming: async (days = 7): Promise<Task[]> => {
    const { data } = await apiClient.get('/tasks/upcoming', { params: { days } });
    return data;
  },

  create: async (task: Partial<Task>): Promise<Task> => {
    const { data } = await apiClient.post('/tasks', task);
    return data;
  },

  update: async (id: string, updates: Partial<Task>): Promise<Task> => {
    const { data } = await apiClient.put(`/tasks/${id}`, updates);
    return data;
  },

  complete: async (id: string): Promise<Task> => {
    const { data } = await apiClient.post(`/tasks/${id}/complete`);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },
};

// Team API
export const teamApi = {
  getAll: async (params?: Record<string, any>): Promise<PaginatedResponse<User>> => {
    const { data } = await apiClient.get('/team', { params });
    return data;
  },

  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get(`/team/${id}`);
    return data;
  },

  invite: async (userData: any): Promise<any> => {
    const { data } = await apiClient.post('/team/invite', userData);
    return data;
  },

  updateRole: async (id: string, role: string): Promise<User> => {
    const { data } = await apiClient.put(`/team/${id}/role`, { role });
    return data;
  },

  deactivate: async (id: string): Promise<User> => {
    const { data } = await apiClient.post(`/team/${id}/deactivate`);
    return data;
  },
};

// Dashboard API
export const dashboardApi = {
  getSummary: async (): Promise<DashboardData> => {
    const { data } = await apiClient.get('/dashboard');
    return data;
  },

  getCharts: async (period = '30d'): Promise<any> => {
    const { data } = await apiClient.get('/dashboard/charts', { params: { period } });
    return data;
  },
};

// Reports API
export const reportsApi = {
  getRentRoll: async (propertyId?: string): Promise<any> => {
    const { data } = await apiClient.get('/reports/rent-roll', { params: { property_id: propertyId } });
    return data;
  },

  getCollections: async (startDate: string, endDate: string, propertyId?: string): Promise<any> => {
    const { data } = await apiClient.get('/reports/collections', { params: { start_date: startDate, end_date: endDate, property_id: propertyId } });
    return data;
  },

  getOccupancy: async (propertyId?: string): Promise<any> => {
    const { data } = await apiClient.get('/reports/occupancy', { params: { property_id: propertyId } });
    return data;
  },

  getDelinquency: async (propertyId?: string): Promise<any> => {
    const { data } = await apiClient.get('/reports/delinquency', { params: { property_id: propertyId } });
    return data;
  },
};
