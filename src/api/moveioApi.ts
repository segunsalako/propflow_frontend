// Move In/Out API Client
// src/api/moveioApi.ts

import apiClient from './client';

export interface MoveInspection {
  id: string;
  type: 'move_in' | 'move_out';
  tenant_id: string;
  tenant_name: string;
  unit_id: string;
  unit_number: string;
  property_id: string;
  property_name: string;
  scheduled_date: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  inspector_id?: string;
  inspector_name?: string;
  sections: ChecklistSection[];
  notes?: string;
  signature_tenant?: string;
  signature_inspector?: string;
  completed_at?: string;
  created_at: string;
}

export interface ChecklistSection {
  name: string;
  items: ChecklistItem[];
}

export interface ChecklistItem {
  id: string;
  category: string;
  item: string;
  move_in_condition?: string;
  move_in_photos?: string[];
  move_in_notes?: string;
  move_out_condition?: string;
  move_out_photos?: string[];
  move_out_notes?: string;
  damage_found?: boolean;
  charge_amount?: number;
}

export interface MoveSchedule {
  id: string;
  type: 'move_in' | 'move_out';
  tenant_id: string;
  tenant_name: string;
  unit_id: string;
  unit_number: string;
  property_name: string;
  scheduled_date: string;
  scheduled_time?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  utilities_transferred: boolean;
  keys_collected: boolean;
  forwarding_address?: string;
  notes?: string;
}

export interface DepositReconciliation {
  id: string;
  tenant_id: string;
  tenant_name: string;
  unit_id: string;
  lease_id: string;
  security_deposit: number;
  damages: {
    description: string;
    amount: number;
    photos?: string[];
  }[];
  cleaning_charges: number;
  unpaid_rent: number;
  other_charges: {
    description: string;
    amount: number;
  }[];
  total_deductions: number;
  refund_amount: number;
  status: 'draft' | 'pending_approval' | 'approved' | 'sent' | 'disputed';
  sent_date?: string;
  created_at: string;
}

export const moveioApi = {
  // Inspections
  getInspections: async (params?: {
    type?: 'move_in' | 'move_out';
    status?: string;
    property_id?: string;
    from_date?: string;
    to_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ inspections: MoveInspection[]; total: number }> => {
    const response = await apiClient.get('/move-io/inspections', { params });
    return response.data;
  },

  getInspection: async (id: string): Promise<MoveInspection> => {
    const response = await apiClient.get(`/move-io/inspections/${id}`);
    return response.data;
  },

  createInspection: async (data: {
    type: 'move_in' | 'move_out';
    tenant_id: string;
    unit_id: string;
    scheduled_date: string;
    inspector_id?: string;
    template_id?: string;
  }): Promise<MoveInspection> => {
    const response = await apiClient.post('/move-io/inspections', data);
    return response.data;
  },

  updateInspection: async (id: string, data: {
    sections?: ChecklistSection[];
    notes?: string;
    scheduled_date?: string;
    inspector_id?: string;
  }): Promise<MoveInspection> => {
    const response = await apiClient.patch(`/move-io/inspections/${id}`, data);
    return response.data;
  },

  completeInspection: async (id: string, data: {
    sections: ChecklistSection[];
    notes?: string;
    signature_tenant?: string;
    signature_inspector?: string;
  }): Promise<MoveInspection> => {
    const response = await apiClient.post(`/move-io/inspections/${id}/complete`, data);
    return response.data;
  },

  uploadInspectionPhoto: async (inspectionId: string, photo: File): Promise<string> => {
    const formData = new FormData();
    formData.append('photo', photo);
    const response = await apiClient.post(
      `/move-io/inspections/${inspectionId}/photos`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.url;
  },

  downloadInspectionReport: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/move-io/inspections/${id}/report`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Schedules
  getSchedules: async (params?: {
    type?: 'move_in' | 'move_out';
    status?: string;
    property_id?: string;
    from_date?: string;
    to_date?: string;
  }): Promise<{ schedules: MoveSchedule[]; total: number }> => {
    const response = await apiClient.get('/move-io/schedules', { params });
    return response.data;
  },

  getSchedule: async (id: string): Promise<MoveSchedule> => {
    const response = await apiClient.get(`/move-io/schedules/${id}`);
    return response.data;
  },

  createSchedule: async (data: {
    type: 'move_in' | 'move_out';
    tenant_id: string;
    unit_id: string;
    scheduled_date: string;
    scheduled_time?: string;
    notes?: string;
  }): Promise<MoveSchedule> => {
    const response = await apiClient.post('/move-io/schedules', data);
    return response.data;
  },

  updateSchedule: async (id: string, data: {
    scheduled_date?: string;
    scheduled_time?: string;
    status?: string;
    utilities_transferred?: boolean;
    keys_collected?: boolean;
    forwarding_address?: string;
    notes?: string;
  }): Promise<MoveSchedule> => {
    const response = await apiClient.patch(`/move-io/schedules/${id}`, data);
    return response.data;
  },

  cancelSchedule: async (id: string, reason?: string): Promise<void> => {
    await apiClient.post(`/move-io/schedules/${id}/cancel`, { reason });
  },

  // Deposit Reconciliation
  getReconciliations: async (params?: {
    status?: string;
    property_id?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ reconciliations: DepositReconciliation[]; total: number }> => {
    const response = await apiClient.get('/move-io/reconciliations', { params });
    return response.data;
  },

  getReconciliation: async (id: string): Promise<DepositReconciliation> => {
    const response = await apiClient.get(`/move-io/reconciliations/${id}`);
    return response.data;
  },

  createReconciliation: async (data: {
    tenant_id: string;
    lease_id: string;
    inspection_id?: string;
  }): Promise<DepositReconciliation> => {
    const response = await apiClient.post('/move-io/reconciliations', data);
    return response.data;
  },

  updateReconciliation: async (id: string, data: {
    damages?: { description: string; amount: number; photos?: string[] }[];
    cleaning_charges?: number;
    unpaid_rent?: number;
    other_charges?: { description: string; amount: number }[];
    notes?: string;
  }): Promise<DepositReconciliation> => {
    const response = await apiClient.patch(`/move-io/reconciliations/${id}`, data);
    return response.data;
  },

  submitReconciliation: async (id: string): Promise<DepositReconciliation> => {
    const response = await apiClient.post(`/move-io/reconciliations/${id}/submit`);
    return response.data;
  },

  approveReconciliation: async (id: string): Promise<DepositReconciliation> => {
    const response = await apiClient.post(`/move-io/reconciliations/${id}/approve`);
    return response.data;
  },

  sendReconciliationToTenant: async (id: string): Promise<void> => {
    await apiClient.post(`/move-io/reconciliations/${id}/send`);
  },

  downloadReconciliationStatement: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/move-io/reconciliations/${id}/statement`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Checklist Templates
  getChecklistTemplates: async (): Promise<{
    templates: {
      id: string;
      name: string;
      description?: string;
      sections: ChecklistSection[];
      is_default: boolean;
      created_at: string;
    }[];
  }> => {
    const response = await apiClient.get('/move-io/templates');
    return response.data;
  },

  createChecklistTemplate: async (data: {
    name: string;
    description?: string;
    sections: ChecklistSection[];
    is_default?: boolean;
  }): Promise<{ id: string }> => {
    const response = await apiClient.post('/move-io/templates', data);
    return response.data;
  },

  updateChecklistTemplate: async (id: string, data: {
    name?: string;
    description?: string;
    sections?: ChecklistSection[];
    is_default?: boolean;
  }): Promise<void> => {
    await apiClient.patch(`/move-io/templates/${id}`, data);
  },

  deleteChecklistTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`/move-io/templates/${id}`);
  },

  // Dashboard & Statistics
  getMoveIOStats: async (params?: {
    property_id?: string;
    from_date?: string;
    to_date?: string;
  }): Promise<{
    upcoming_move_ins: number;
    upcoming_move_outs: number;
    pending_inspections: number;
    pending_reconciliations: number;
    total_deposits_held: number;
    avg_refund_rate: number;
    monthly_moves: { month: string; move_ins: number; move_outs: number }[];
  }> => {
    const response = await apiClient.get('/move-io/stats', { params });
    return response.data;
  },

  getUpcomingMoves: async (days?: number): Promise<{
    move_ins: MoveSchedule[];
    move_outs: MoveSchedule[];
  }> => {
    const response = await apiClient.get('/move-io/upcoming', { params: { days: days || 30 } });
    return response.data;
  },

  // Utilities Transfer
  initiateUtilityTransfer: async (scheduleId: string, data: {
    electric: boolean;
    gas: boolean;
    water: boolean;
    internet?: boolean;
    transfer_date: string;
  }): Promise<void> => {
    await apiClient.post(`/move-io/schedules/${scheduleId}/utilities`, data);
  },

  // Key Management
  recordKeyHandoff: async (scheduleId: string, data: {
    keys_given: number;
    fobs_given?: number;
    mailbox_keys?: number;
    parking_passes?: number;
    notes?: string;
  }): Promise<void> => {
    await apiClient.post(`/move-io/schedules/${scheduleId}/keys`, data);
  }
};

export default moveioApi;
