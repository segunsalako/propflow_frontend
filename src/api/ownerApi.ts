// Owner Portal API Client
// src/api/ownerApi.ts

import { apiClient } from './client';

export interface DashboardData {
  portfolio: {
    total_properties: number;
    total_units: number;
    occupied_units: number;
    occupancy_rate: number;
  };
  financial: {
    monthly_income: number;
    monthly_expenses: number;
    monthly_noi: number;
    ytd_income: number;
    ytd_expenses: number;
    ytd_noi: number;
    outstanding_receivables: number;
    distributions_ytd: number;
    reserve_balance: number;
    income_change: number;
    expense_change: number;
  };
  maintenance: {
    open_work_orders: number;
    in_progress: number;
    completed_30_days: number;
    total_cost_30_days: number;
  };
  pending_approvals: PendingApproval[];
  recent_activity: Activity[];
  properties: PropertySummary[];
}

export interface PendingApproval {
  id: string;
  type: 'expense' | 'lease';
  description: string;
  amount?: number;
  property_name: string;
  property_id: string;
  created_at: string;
  details?: any;
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  amount?: number;
  property_name?: string;
  property_id?: string;
  created_at: string;
}

export interface PropertySummary {
  id: string;
  name: string;
  address: string;
  units: number;
  occupied: number;
  monthly_income: number;
  monthly_expenses: number;
  monthly_noi: number;
  occupancy_rate: number;
}

export interface PropertyDetail {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  type: string;
  year_built: number;
  total_units: number;
  occupied_units: number;
  occupancy_rate: number;
  monthly_income: number;
  monthly_expenses: number;
  monthly_noi: number;
  potential_income: number;
  units: UnitSummary[];
  recent_transactions: Transaction[];
  open_work_orders: WorkOrderSummary[];
}

export interface UnitSummary {
  id: string;
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent: number;
  status: string;
  tenant_name?: string;
  lease_end?: string;
}

export interface Transaction {
  id: string;
  date: string;
  type: string;
  description: string;
  amount: number;
  category?: string;
}

export interface WorkOrderSummary {
  id: string;
  title: string;
  status: string;
  priority: string;
  unit_number?: string;
  created_at: string;
}

export interface IncomeStatement {
  property_id?: string;
  property_name?: string;
  period_start: string;
  period_end: string;
  income: {
    category: string;
    amount: number;
    budget?: number;
    variance?: number;
  }[];
  total_income: number;
  expenses: {
    category: string;
    amount: number;
    budget?: number;
    variance?: number;
  }[];
  total_expenses: number;
  net_operating_income: number;
}

export interface OwnerStatement {
  owner_id: string;
  owner_name: string;
  period_start: string;
  period_end: string;
  properties: {
    property_id: string;
    property_name: string;
    income: number;
    expenses: number;
    noi: number;
    ownership_percent: number;
    owner_share: number;
  }[];
  total_income: number;
  total_expenses: number;
  total_noi: number;
  management_fee: number;
  reserve_contribution: number;
  net_distribution: number;
  distributions_paid: {
    date: string;
    amount: number;
    method: string;
    reference?: string;
  }[];
}

export interface Distribution {
  id: string;
  date: string;
  amount: number;
  method: string;
  reference?: string;
  status: string;
  properties: {
    property_id: string;
    property_name: string;
    amount: number;
  }[];
}

export interface Document {
  id: string;
  name: string;
  type: string;
  category: string;
  property_id?: string;
  property_name?: string;
  file_path: string;
  file_size: number;
  uploaded_at: string;
  uploaded_by: string;
}

export interface OwnerSettings {
  profile: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  notifications: {
    email_statements: boolean;
    email_maintenance: boolean;
    email_leasing: boolean;
    sms_urgent: boolean;
  };
  distribution_preferences: {
    method: 'ach' | 'check' | 'wire';
    frequency: 'monthly' | 'quarterly';
    day_of_month: number;
    reserve_hold_percent: number;
  };
  tax_info: {
    tin_last_four: string;
    entity_type: string;
    w9_on_file: boolean;
  };
}

export interface Message {
  id: string;
  subject: string;
  body: string;
  sender_id: string;
  sender_name: string;
  read: boolean;
  created_at: string;
  replies?: Message[];
}

class OwnerApi {
  // ============ DASHBOARD ============

  async getDashboard(): Promise<DashboardData> {
    return apiClient.get('/owner/dashboard');
  }

  // ============ PROPERTIES ============

  async getProperties(): Promise<PropertySummary[]> {
    return apiClient.get('/owner/properties');
  }

  async getPropertyDetail(id: string): Promise<PropertyDetail> {
    return apiClient.get(`/owner/properties/${id}`);
  }

  // ============ FINANCIAL REPORTS ============

  async getIncomeStatement(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
  }): Promise<IncomeStatement> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    return apiClient.get(`/owner/reports/income-statement?${queryParams.toString()}`);
  }

  async getRentRoll(propertyId?: string): Promise<any[]> {
    const params = propertyId ? `?property_id=${propertyId}` : '';
    return apiClient.get(`/owner/reports/rent-roll${params}`);
  }

  async getOwnerStatement(params: {
    start_date: string;
    end_date: string;
  }): Promise<OwnerStatement> {
    const queryParams = new URLSearchParams(params);
    return apiClient.get(`/owner/reports/owner-statement?${queryParams.toString()}`);
  }

  async getCashFlowStatement(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
  }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    return apiClient.get(`/owner/reports/cash-flow?${queryParams.toString()}`);
  }

  async getDistributions(params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<Distribution[]> {
    const queryParams = new URLSearchParams();
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);
    return apiClient.get(`/owner/distributions?${queryParams.toString()}`);
  }

  // ============ APPROVALS ============

  async getPendingApprovals(): Promise<PendingApproval[]> {
    return apiClient.get('/owner/approvals/pending');
  }

  async getApprovalDetail(id: string): Promise<PendingApproval> {
    return apiClient.get(`/owner/approvals/${id}`);
  }

  async approveExpense(id: string, status: 'approved' | 'rejected', notes?: string): Promise<void> {
    return apiClient.post(`/owner/approvals/expense/${id}`, { status, notes });
  }

  async approveLease(id: string, status: 'approved' | 'rejected', notes?: string): Promise<void> {
    return apiClient.post(`/owner/approvals/lease/${id}`, { status, notes });
  }

  // ============ DOCUMENTS ============

  async getDocuments(filters?: {
    type?: string;
    property_id?: string;
  }): Promise<Document[]> {
    const queryParams = new URLSearchParams();
    if (filters?.type) queryParams.append('type', filters.type);
    if (filters?.property_id) queryParams.append('property_id', filters.property_id);
    return apiClient.get(`/owner/documents?${queryParams.toString()}`);
  }

  async uploadDocument(data: {
    name: string;
    type: string;
    category: string;
    property_id?: string;
    file: File;
  }): Promise<Document> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('type', data.type);
    formData.append('category', data.category);
    if (data.property_id) formData.append('property_id', data.property_id);
    formData.append('file', data.file);
    return apiClient.post('/owner/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async downloadDocument(id: string): Promise<Blob> {
    return apiClient.get(`/owner/documents/${id}/download`, {
      responseType: 'blob'
    });
  }

  // ============ MESSAGES ============

  async getMessages(): Promise<Message[]> {
    return apiClient.get('/owner/messages');
  }

  async getMessage(id: string): Promise<Message> {
    return apiClient.get(`/owner/messages/${id}`);
  }

  async sendMessage(data: {
    subject: string;
    body: string;
    property_id?: string;
  }): Promise<Message> {
    return apiClient.post('/owner/messages', data);
  }

  async replyToMessage(id: string, body: string): Promise<Message> {
    return apiClient.post(`/owner/messages/${id}/reply`, { body });
  }

  // ============ SETTINGS ============

  async getSettings(): Promise<OwnerSettings> {
    return apiClient.get('/owner/settings');
  }

  async updateSettings(updates: Partial<OwnerSettings>): Promise<OwnerSettings> {
    return apiClient.patch('/owner/settings', updates);
  }

  async updateProfile(profile: Partial<OwnerSettings['profile']>): Promise<void> {
    return apiClient.patch('/owner/settings/profile', profile);
  }

  async updateNotifications(notifications: Partial<OwnerSettings['notifications']>): Promise<void> {
    return apiClient.patch('/owner/settings/notifications', notifications);
  }

  async updateDistributionPreferences(
    preferences: Partial<OwnerSettings['distribution_preferences']>
  ): Promise<void> {
    return apiClient.patch('/owner/settings/distribution', preferences);
  }

  // ============ ACTIVITY ============

  async getActivity(params?: {
    limit?: number;
    offset?: number;
    property_id?: string;
    type?: string;
  }): Promise<{ activities: Activity[]; total: number }> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', String(params.limit));
    if (params?.offset) queryParams.append('offset', String(params.offset));
    if (params?.property_id) queryParams.append('property_id', params.property_id);
    if (params?.type) queryParams.append('type', params.type);
    return apiClient.get(`/owner/activity?${queryParams.toString()}`);
  }

  // ============ REPORT DOWNLOADS ============

  async downloadReport(
    reportType: string,
    params: {
      property_id?: string;
      start_date: string;
      end_date: string;
      format: 'pdf' | 'excel' | 'csv';
    }
  ): Promise<Blob> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    queryParams.append('format', params.format);
    return apiClient.get(`/owner/reports/${reportType}/download?${queryParams.toString()}`, {
      responseType: 'blob'
    });
  }
}

export const ownerApi = new OwnerApi();
export default ownerApi;
