// Vendor Management API Client
// src/api/vendorApi.ts

import { apiClient } from './client';

export interface Vendor {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  categories: string[];
  service_areas: string[];
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  rate_hourly?: number;
  rate_emergency?: number;
  rate_minimum?: number;
  payment_terms: string;
  license_number?: string;
  license_expiry?: string;
  insurance_provider?: string;
  insurance_policy?: string;
  insurance_expiry?: string;
  insurance_coverage?: number;
  w9_on_file: boolean;
  rating: number;
  total_jobs: number;
  completed_jobs: number;
  total_revenue: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VendorCreateData {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  categories: string[];
  service_areas?: string[];
  rate_hourly?: number;
  rate_emergency?: number;
  rate_minimum?: number;
  payment_terms?: string;
  license_number?: string;
  license_expiry?: string;
  insurance_provider?: string;
  insurance_policy?: string;
  insurance_expiry?: string;
  insurance_coverage?: number;
  w9_on_file?: boolean;
  notes?: string;
}

export interface VendorWorkOrder {
  id: string;
  work_order_number: string;
  title: string;
  description: string;
  property_name: string;
  unit_number?: string;
  category: string;
  priority: string;
  status: string;
  assigned_at: string;
  accepted_at?: string;
  completed_at?: string;
  estimated_cost?: number;
  actual_cost?: number;
  notes?: string;
}

export interface VendorInvoice {
  id: string;
  invoice_number: string;
  vendor_id: string;
  vendor_name: string;
  work_orders: {
    id: string;
    work_order_number: string;
    title: string;
    amount: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'rejected';
  due_date: string;
  paid_date?: string;
  payment_method?: string;
  payment_reference?: string;
  created_at: string;
}

export interface VendorPerformance {
  vendor_id: string;
  vendor_name: string;
  total_jobs: number;
  completed_jobs: number;
  completion_rate: number;
  total_revenue: number;
  avg_job_value: number;
  avg_response_time_hours: number;
  avg_completion_days: number;
  avg_rating: number;
  rating_count: number;
  on_time_completion_rate: number;
  callback_rate: number;
}

export interface VendorRating {
  id: string;
  vendor_id: string;
  work_order_id: string;
  overall_rating: number;
  quality_rating: number;
  timeliness_rating: number;
  communication_rating: number;
  value_rating: number;
  comment?: string;
  rated_by: string;
  created_at: string;
}

export interface VendorCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface VendorAssignment {
  id: string;
  vendor_id: string;
  work_order_id: string;
  status: 'pending' | 'accepted' | 'declined' | 'in_progress' | 'completed';
  assigned_at: string;
  accepted_at?: string;
  declined_at?: string;
  decline_reason?: string;
  estimated_completion?: string;
  completed_at?: string;
  notes?: string;
}

class VendorApi {
  // ============ VENDORS CRUD ============

  async getVendors(filters?: {
    status?: string;
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ vendors: Vendor[]; total: number }> {
    return apiClient.get('/vendors', { params: filters });
  }

  async getVendor(id: string): Promise<Vendor> {
    return apiClient.get(`/vendors/${id}`);
  }

  async createVendor(data: VendorCreateData): Promise<Vendor> {
    return apiClient.post('/vendors', data);
  }

  async updateVendor(id: string, data: Partial<VendorCreateData>): Promise<Vendor> {
    return apiClient.patch(`/vendors/${id}`, data);
  }

  async deleteVendor(id: string): Promise<void> {
    return apiClient.delete(`/vendors/${id}`);
  }

  async activateVendor(id: string): Promise<void> {
    return apiClient.post(`/vendors/${id}/activate`);
  }

  async deactivateVendor(id: string): Promise<void> {
    return apiClient.post(`/vendors/${id}/deactivate`);
  }

  // ============ VENDOR SEARCH & MATCHING ============

  async findAvailableVendors(params: {
    category: string;
    zip_code?: string;
    emergency?: boolean;
    min_rating?: number;
  }): Promise<{
    vendor_id: string;
    vendor_name: string;
    rating: number;
    score: number;
    rate: number;
    availability: string;
  }[]> {
    return apiClient.get('/vendors/search/available', { params });
  }

  async getRecommendedVendors(workOrderId: string): Promise<{
    vendor_id: string;
    vendor_name: string;
    score: number;
    reasons: string[];
  }[]> {
    return apiClient.get(`/vendors/recommend/${workOrderId}`);
  }

  // ============ VENDOR ASSIGNMENTS ============

  async assignVendor(data: {
    vendor_id: string;
    work_order_id: string;
    notes?: string;
    send_notification?: boolean;
  }): Promise<VendorAssignment> {
    return apiClient.post('/vendors/assignments', data);
  }

  async getAssignment(id: string): Promise<VendorAssignment> {
    return apiClient.get(`/vendors/assignments/${id}`);
  }

  async acceptAssignment(id: string, data: {
    estimated_completion?: string;
    notes?: string;
  }): Promise<VendorAssignment> {
    return apiClient.post(`/vendors/assignments/${id}/accept`, data);
  }

  async declineAssignment(id: string, reason: string): Promise<VendorAssignment> {
    return apiClient.post(`/vendors/assignments/${id}/decline`, { reason });
  }

  async completeAssignment(id: string, data: {
    notes?: string;
    parts_used?: { name: string; cost: number; quantity: number }[];
    labor_hours?: number;
    total_cost: number;
    photos?: string[];
  }): Promise<VendorAssignment> {
    return apiClient.post(`/vendors/assignments/${id}/complete`, data);
  }

  // ============ VENDOR WORK ORDERS ============

  async getVendorWorkOrders(vendorId: string, filters?: {
    status?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<VendorWorkOrder[]> {
    return apiClient.get(`/vendors/${vendorId}/work-orders`, { params: filters });
  }

  async getMyWorkOrders(filters?: {
    status?: string;
  }): Promise<VendorWorkOrder[]> {
    // For vendor portal
    return apiClient.get('/vendor-portal/work-orders', { params: filters });
  }

  // ============ INVOICES ============

  async getInvoices(filters?: {
    vendor_id?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<VendorInvoice[]> {
    return apiClient.get('/vendors/invoices', { params: filters });
  }

  async getInvoice(id: string): Promise<VendorInvoice> {
    return apiClient.get(`/vendors/invoices/${id}`);
  }

  async createInvoice(data: {
    vendor_id: string;
    work_order_ids: string[];
    due_date: string;
    tax_rate?: number;
    notes?: string;
  }): Promise<VendorInvoice> {
    return apiClient.post('/vendors/invoices', data);
  }

  async approveInvoice(id: string, notes?: string): Promise<VendorInvoice> {
    return apiClient.post(`/vendors/invoices/${id}/approve`, { notes });
  }

  async rejectInvoice(id: string, reason: string): Promise<VendorInvoice> {
    return apiClient.post(`/vendors/invoices/${id}/reject`, { reason });
  }

  async payInvoice(id: string, data: {
    payment_method: string;
    payment_reference?: string;
    payment_date?: string;
  }): Promise<VendorInvoice> {
    return apiClient.post(`/vendors/invoices/${id}/pay`, data);
  }

  async downloadInvoice(id: string): Promise<Blob> {
    return apiClient.get(`/vendors/invoices/${id}/download`, {
      responseType: 'blob'
    });
  }

  // ============ PERFORMANCE & RATINGS ============

  async getVendorPerformance(vendorId: string, params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<VendorPerformance> {
    return apiClient.get(`/vendors/${vendorId}/performance`, { params });
  }

  async getAllVendorPerformance(params?: {
    start_date?: string;
    end_date?: string;
    category?: string;
  }): Promise<VendorPerformance[]> {
    return apiClient.get('/vendors/performance/all', { params });
  }

  async rateVendor(vendorId: string, data: {
    work_order_id: string;
    overall_rating: number;
    quality_rating?: number;
    timeliness_rating?: number;
    communication_rating?: number;
    value_rating?: number;
    comment?: string;
  }): Promise<VendorRating> {
    return apiClient.post(`/vendors/${vendorId}/ratings`, data);
  }

  async getVendorRatings(vendorId: string): Promise<VendorRating[]> {
    return apiClient.get(`/vendors/${vendorId}/ratings`);
  }

  // ============ COMPLIANCE ============

  async getExpiringDocuments(days: number = 30): Promise<{
    vendor_id: string;
    vendor_name: string;
    document_type: 'license' | 'insurance';
    expiry_date: string;
    days_until_expiry: number;
  }[]> {
    return apiClient.get('/vendors/compliance/expiring', { params: { days } });
  }

  async updateLicense(vendorId: string, data: {
    license_number: string;
    license_expiry: string;
  }): Promise<void> {
    return apiClient.patch(`/vendors/${vendorId}/license`, data);
  }

  async updateInsurance(vendorId: string, data: {
    insurance_provider: string;
    insurance_policy: string;
    insurance_expiry: string;
    insurance_coverage: number;
  }): Promise<void> {
    return apiClient.patch(`/vendors/${vendorId}/insurance`, data);
  }

  async uploadW9(vendorId: string, file: File): Promise<void> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/vendors/${vendorId}/w9`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  // ============ CATEGORIES ============

  async getCategories(): Promise<VendorCategory[]> {
    return apiClient.get('/vendors/categories');
  }

  // ============ REPORTS ============

  async getSpendByCategory(params?: {
    start_date?: string;
    end_date?: string;
    property_id?: string;
  }): Promise<{ category: string; amount: number; count: number }[]> {
    return apiClient.get('/vendors/reports/spend-by-category', { params });
  }

  async getSpendByVendor(params?: {
    start_date?: string;
    end_date?: string;
    category?: string;
  }): Promise<{ vendor_id: string; vendor_name: string; amount: number; jobs: number }[]> {
    return apiClient.get('/vendors/reports/spend-by-vendor', { params });
  }

  async getVendorReport(params: {
    start_date: string;
    end_date: string;
    format?: 'json' | 'pdf' | 'excel';
  }): Promise<any> {
    return apiClient.get('/vendors/reports/comprehensive', { params });
  }

  // ============ VENDOR PORTAL ============

  async getVendorPortalDashboard(): Promise<{
    pending_assignments: number;
    active_work_orders: number;
    completed_this_month: number;
    pending_invoices: number;
    total_revenue_mtd: number;
    average_rating: number;
  }> {
    return apiClient.get('/vendor-portal/dashboard');
  }

  async getVendorProfile(): Promise<Vendor> {
    return apiClient.get('/vendor-portal/profile');
  }

  async updateVendorProfile(data: Partial<VendorCreateData>): Promise<Vendor> {
    return apiClient.patch('/vendor-portal/profile', data);
  }
}

export const vendorApi = new VendorApi();
export default vendorApi;
