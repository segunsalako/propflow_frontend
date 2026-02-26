// Maintenance API Client
// src/api/maintenanceApi.ts

import { apiClient } from './client';

export interface WorkOrder {
  id: string;
  work_order_number: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  priority: 'emergency' | 'high' | 'medium' | 'low';
  status: 'open' | 'assigned' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  tenant_id?: string;
  tenant_name?: string;
  reported_by: string;
  reported_via: string;
  assigned_to?: string;
  assigned_vendor_id?: string;
  assigned_vendor_name?: string;
  scheduled_date?: string;
  due_date?: string;
  completed_date?: string;
  estimated_cost?: number;
  actual_cost?: number;
  labor_cost?: number;
  parts_cost?: number;
  permission_to_enter: boolean;
  access_instructions?: string;
  photos: string[];
  notes: WorkOrderNote[];
  parts: WorkOrderPart[];
  time_entries: TimeEntry[];
  created_at: string;
  updated_at: string;
}

export interface WorkOrderNote {
  id: string;
  content: string;
  author: string;
  author_type: 'staff' | 'tenant' | 'vendor';
  created_at: string;
}

export interface WorkOrderPart {
  id: string;
  name: string;
  part_number?: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
}

export interface TimeEntry {
  id: string;
  technician_name: string;
  start_time: string;
  end_time: string;
  hours: number;
  rate: number;
  total: number;
  notes?: string;
}

export interface WorkOrderCreateData {
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  priority: string;
  property_id: string;
  unit_id?: string;
  tenant_id?: string;
  reported_by?: string;
  reported_via?: string;
  scheduled_date?: string;
  due_date?: string;
  estimated_cost?: number;
  permission_to_enter?: boolean;
  access_instructions?: string;
  photos?: string[];
}

export interface PreventiveSchedule {
  id: string;
  name: string;
  description: string;
  category: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
  day_of_week?: number;
  day_of_month?: number;
  month_of_year?: number;
  property_ids: string[];
  unit_type_filter?: string;
  estimated_duration: number;
  estimated_cost: number;
  assigned_vendor_id?: string;
  checklist: string[];
  last_run?: string;
  next_run: string;
  enabled: boolean;
  created_at: string;
}

export interface Inspection {
  id: string;
  type: 'move_in' | 'move_out' | 'routine' | 'annual' | 'pre_lease';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  tenant_id?: string;
  tenant_name?: string;
  inspector_id: string;
  inspector_name: string;
  scheduled_date: string;
  completed_date?: string;
  overall_condition: 'excellent' | 'good' | 'fair' | 'poor';
  areas: InspectionArea[];
  photos: string[];
  signature_tenant?: string;
  signature_inspector?: string;
  notes?: string;
  created_at: string;
}

export interface InspectionArea {
  name: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'na';
  notes?: string;
  photos?: string[];
  items: InspectionItem[];
}

export interface InspectionItem {
  name: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'na';
  notes?: string;
  needs_repair: boolean;
}

class MaintenanceApi {
  // ============ WORK ORDERS CRUD ============

  async getWorkOrders(filters?: {
    status?: string | string[];
    priority?: string;
    category?: string;
    property_id?: string;
    unit_id?: string;
    assigned_to?: string;
    vendor_id?: string;
    search?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ work_orders: WorkOrder[]; total: number }> {
    return apiClient.get('/maintenance/work-orders', { params: filters });
  }

  async getWorkOrder(id: string): Promise<WorkOrder> {
    return apiClient.get(`/maintenance/work-orders/${id}`);
  }

  async createWorkOrder(data: WorkOrderCreateData): Promise<WorkOrder> {
    return apiClient.post('/maintenance/work-orders', data);
  }

  async updateWorkOrder(id: string, data: Partial<WorkOrderCreateData>): Promise<WorkOrder> {
    return apiClient.patch(`/maintenance/work-orders/${id}`, data);
  }

  async deleteWorkOrder(id: string): Promise<void> {
    return apiClient.delete(`/maintenance/work-orders/${id}`);
  }

  // ============ WORK ORDER ACTIONS ============

  async assignWorkOrder(id: string, data: {
    assigned_to?: string;
    vendor_id?: string;
    scheduled_date?: string;
    notes?: string;
  }): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/assign`, data);
  }

  async updateStatus(id: string, status: string, notes?: string): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/status`, { status, notes });
  }

  async startWorkOrder(id: string): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/start`);
  }

  async completeWorkOrder(id: string, data: {
    notes?: string;
    actual_cost?: number;
    labor_cost?: number;
    parts_cost?: number;
    photos?: string[];
  }): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/complete`, data);
  }

  async cancelWorkOrder(id: string, reason: string): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/cancel`, { reason });
  }

  async putOnHold(id: string, reason: string): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/hold`, { reason });
  }

  async resumeWorkOrder(id: string): Promise<WorkOrder> {
    return apiClient.post(`/maintenance/work-orders/${id}/resume`);
  }

  // ============ NOTES & PHOTOS ============

  async addNote(workOrderId: string, content: string): Promise<WorkOrderNote> {
    return apiClient.post(`/maintenance/work-orders/${workOrderId}/notes`, { content });
  }

  async uploadPhoto(workOrderId: string, file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/maintenance/work-orders/${workOrderId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async deletePhoto(workOrderId: string, photoUrl: string): Promise<void> {
    return apiClient.delete(`/maintenance/work-orders/${workOrderId}/photos`, {
      data: { url: photoUrl }
    });
  }

  // ============ PARTS & TIME ============

  async addPart(workOrderId: string, part: Omit<WorkOrderPart, 'id' | 'total_cost'>): Promise<WorkOrderPart> {
    return apiClient.post(`/maintenance/work-orders/${workOrderId}/parts`, part);
  }

  async removePart(workOrderId: string, partId: string): Promise<void> {
    return apiClient.delete(`/maintenance/work-orders/${workOrderId}/parts/${partId}`);
  }

  async addTimeEntry(workOrderId: string, entry: Omit<TimeEntry, 'id' | 'total'>): Promise<TimeEntry> {
    return apiClient.post(`/maintenance/work-orders/${workOrderId}/time-entries`, entry);
  }

  async removeTimeEntry(workOrderId: string, entryId: string): Promise<void> {
    return apiClient.delete(`/maintenance/work-orders/${workOrderId}/time-entries/${entryId}`);
  }

  // ============ PREVENTIVE MAINTENANCE ============

  async getPreventiveSchedules(propertyId?: string): Promise<PreventiveSchedule[]> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/maintenance/preventive', { params });
  }

  async getPreventiveSchedule(id: string): Promise<PreventiveSchedule> {
    return apiClient.get(`/maintenance/preventive/${id}`);
  }

  async createPreventiveSchedule(data: Omit<PreventiveSchedule, 'id' | 'last_run' | 'next_run' | 'created_at'>): Promise<PreventiveSchedule> {
    return apiClient.post('/maintenance/preventive', data);
  }

  async updatePreventiveSchedule(id: string, data: Partial<PreventiveSchedule>): Promise<PreventiveSchedule> {
    return apiClient.patch(`/maintenance/preventive/${id}`, data);
  }

  async deletePreventiveSchedule(id: string): Promise<void> {
    return apiClient.delete(`/maintenance/preventive/${id}`);
  }

  async runPreventiveNow(id: string): Promise<WorkOrder[]> {
    return apiClient.post(`/maintenance/preventive/${id}/run`);
  }

  async togglePreventive(id: string, enabled: boolean): Promise<void> {
    return apiClient.post(`/maintenance/preventive/${id}/toggle`, { enabled });
  }

  // ============ INSPECTIONS ============

  async getInspections(filters?: {
    type?: string;
    status?: string;
    property_id?: string;
    unit_id?: string;
    inspector_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<Inspection[]> {
    return apiClient.get('/maintenance/inspections', { params: filters });
  }

  async getInspection(id: string): Promise<Inspection> {
    return apiClient.get(`/maintenance/inspections/${id}`);
  }

  async createInspection(data: {
    type: string;
    property_id: string;
    unit_id: string;
    inspector_id: string;
    scheduled_date: string;
    tenant_id?: string;
  }): Promise<Inspection> {
    return apiClient.post('/maintenance/inspections', data);
  }

  async updateInspection(id: string, data: Partial<Inspection>): Promise<Inspection> {
    return apiClient.patch(`/maintenance/inspections/${id}`, data);
  }

  async completeInspection(id: string, data: {
    overall_condition: string;
    areas: InspectionArea[];
    notes?: string;
    photos?: string[];
    signature_tenant?: string;
    signature_inspector: string;
  }): Promise<Inspection> {
    return apiClient.post(`/maintenance/inspections/${id}/complete`, data);
  }

  async cancelInspection(id: string, reason: string): Promise<void> {
    return apiClient.post(`/maintenance/inspections/${id}/cancel`, { reason });
  }

  async getInspectionTemplate(type: string): Promise<InspectionArea[]> {
    return apiClient.get('/maintenance/inspections/template', { params: { type } });
  }

  // ============ MAKE READY ============

  async getMakeReadyUnits(): Promise<{
    id: string;
    unit_id: string;
    unit_number: string;
    property_name: string;
    status: string;
    move_out_date: string;
    target_date: string;
    tasks: { name: string; status: string; assigned_to?: string }[];
    estimated_cost: number;
    actual_cost: number;
    progress: number;
  }[]> {
    return apiClient.get('/maintenance/make-ready');
  }

  async getMakeReadyDetails(unitId: string): Promise<any> {
    return apiClient.get(`/maintenance/make-ready/${unitId}`);
  }

  async updateMakeReadyTask(unitId: string, taskId: string, data: {
    status?: string;
    assigned_to?: string;
    notes?: string;
    cost?: number;
  }): Promise<void> {
    return apiClient.patch(`/maintenance/make-ready/${unitId}/tasks/${taskId}`, data);
  }

  async completeMakeReady(unitId: string): Promise<void> {
    return apiClient.post(`/maintenance/make-ready/${unitId}/complete`);
  }

  // ============ REPORTS & ANALYTICS ============

  async getMaintenanceDashboard(propertyId?: string): Promise<{
    open_work_orders: number;
    in_progress: number;
    completed_this_month: number;
    avg_completion_time_days: number;
    total_cost_mtd: number;
    by_category: { category: string; count: number }[];
    by_priority: { priority: string; count: number }[];
    trend: { date: string; opened: number; completed: number }[];
  }> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/maintenance/dashboard', { params });
  }

  async getMaintenanceCosts(params?: {
    property_id?: string;
    start_date?: string;
    end_date?: string;
    group_by?: 'category' | 'property' | 'vendor';
  }): Promise<{
    total: number;
    labor: number;
    parts: number;
    breakdown: { name: string; amount: number }[];
  }> {
    return apiClient.get('/maintenance/reports/costs', { params });
  }

  async getSLAMetrics(propertyId?: string): Promise<{
    avg_response_time_hours: number;
    avg_completion_time_days: number;
    sla_compliance_rate: number;
    by_priority: {
      priority: string;
      target_hours: number;
      avg_hours: number;
      compliance_rate: number;
    }[];
  }> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/maintenance/reports/sla', { params });
  }

  // ============ CATEGORIES ============

  async getCategories(): Promise<{
    name: string;
    subcategories: string[];
    icon?: string;
  }[]> {
    return apiClient.get('/maintenance/categories');
  }
}

export const maintenanceApi = new MaintenanceApi();
export default maintenanceApi;
