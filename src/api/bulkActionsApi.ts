// Bulk Actions API Client
// src/api/bulkActionsApi.ts

import api from './api';

// Types
export interface BulkJob {
  id: string;
  type: BulkJobType;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  total_items: number;
  processed_items: number;
  successful_items: number;
  failed_items: number;
  progress_percentage: number;
  started_at?: string;
  completed_at?: string;
  created_by: string;
  errors: BulkJobError[];
  result_data?: any;
  download_url?: string;
}

export type BulkJobType =
  | 'rent_increase'
  | 'late_fee_charge'
  | 'send_notices'
  | 'generate_statements'
  | 'generate_reports'
  | 'update_units'
  | 'import_data'
  | 'export_data'
  | 'send_communications'
  | 'create_work_orders';

export interface BulkJobError {
  item_id: string;
  item_name?: string;
  error_code: string;
  error_message: string;
}

export interface BulkRentIncreaseRequest {
  lease_ids?: string[];
  property_ids?: string[];
  increase_type: 'percentage' | 'fixed';
  increase_value: number;
  effective_date: string;
  send_notices: boolean;
  notice_days_before?: number;
}

export interface BulkLateFeeRequest {
  lease_ids?: string[];
  property_ids?: string[];
  as_of_date: string;
  fee_type: 'fixed' | 'percentage';
  fee_amount: number;
  min_balance_threshold?: number;
}

export interface BulkNoticeRequest {
  tenant_ids?: string[];
  lease_ids?: string[];
  property_ids?: string[];
  notice_type: string;
  template_id?: string;
  custom_message?: string;
  delivery_method: ('email' | 'sms' | 'mail')[];
  scheduled_date?: string;
}

export interface BulkStatementRequest {
  tenant_ids?: string[];
  property_ids?: string[];
  statement_type: 'balance' | 'full_history' | 'period';
  period_start?: string;
  period_end?: string;
  include_pending?: boolean;
  delivery_method: ('email' | 'download')[];
}

export interface BulkImportRequest {
  type: 'properties' | 'units' | 'tenants' | 'leases' | 'transactions' | 'vendors';
  file_url: string;
  mapping: Record<string, string>;
  options?: {
    skip_duplicates?: boolean;
    update_existing?: boolean;
    dry_run?: boolean;
  };
}

export interface BulkExportRequest {
  type: 'properties' | 'units' | 'tenants' | 'leases' | 'transactions' | 'work_orders' | 'vendors';
  format: 'csv' | 'xlsx' | 'pdf';
  filters?: Record<string, any>;
  columns?: string[];
  include_related?: boolean;
}

// API Functions
export const bulkActionsApi = {
  // Create bulk rent increase job
  createRentIncrease: async (data: BulkRentIncreaseRequest): Promise<BulkJob> => {
    const response = await api.post('/bulk/rent-increase', data);
    return response.data;
  },

  // Preview rent increase (dry run)
  previewRentIncrease: async (data: BulkRentIncreaseRequest): Promise<{
    affected_leases: {
      lease_id: string;
      lease_number: string;
      property_name: string;
      unit_number: string;
      tenant_name: string;
      current_rent: number;
      new_rent: number;
      increase_amount: number;
      effective_date: string;
    }[];
    total_current_rent: number;
    total_new_rent: number;
    total_increase: number;
  }> => {
    const response = await api.post('/bulk/rent-increase/preview', data);
    return response.data;
  },

  // Create bulk late fee job
  createLateFeeCharge: async (data: BulkLateFeeRequest): Promise<BulkJob> => {
    const response = await api.post('/bulk/late-fees', data);
    return response.data;
  },

  // Preview late fees
  previewLateFees: async (data: BulkLateFeeRequest): Promise<{
    affected_leases: {
      lease_id: string;
      tenant_name: string;
      property_name: string;
      unit_number: string;
      balance_due: number;
      days_late: number;
      late_fee: number;
    }[];
    total_fees: number;
  }> => {
    const response = await api.post('/bulk/late-fees/preview', data);
    return response.data;
  },

  // Create bulk notice job
  createBulkNotices: async (data: BulkNoticeRequest): Promise<BulkJob> => {
    const response = await api.post('/bulk/notices', data);
    return response.data;
  },

  // Create bulk statement job
  createBulkStatements: async (data: BulkStatementRequest): Promise<BulkJob> => {
    const response = await api.post('/bulk/statements', data);
    return response.data;
  },

  // Create bulk communication job
  createBulkCommunication: async (data: {
    recipient_ids: string[];
    recipient_type: 'tenant' | 'vendor' | 'owner';
    channel: 'email' | 'sms' | 'both';
    subject?: string;
    message: string;
    template_id?: string;
    variables?: Record<string, any>;
    scheduled_at?: string;
  }): Promise<BulkJob> => {
    const response = await api.post('/bulk/communications', data);
    return response.data;
  },

  // Create bulk work orders
  createBulkWorkOrders: async (data: {
    property_ids?: string[];
    unit_ids?: string[];
    category: string;
    title: string;
    description: string;
    priority: string;
    assigned_vendor_id?: string;
    scheduled_date?: string;
  }): Promise<BulkJob> => {
    const response = await api.post('/bulk/work-orders', data);
    return response.data;
  },

  // Create import job
  createImport: async (data: BulkImportRequest): Promise<BulkJob> => {
    const response = await api.post('/bulk/import', data);
    return response.data;
  },

  // Upload file for import
  uploadImportFile: async (file: File): Promise<{
    file_url: string;
    preview_data: any[];
    detected_columns: string[];
    row_count: number;
  }> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/bulk/import/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Get import field mappings
  getImportMappings: async (type: BulkImportRequest['type']): Promise<{
    required_fields: { key: string; label: string }[];
    optional_fields: { key: string; label: string }[];
    sample_data: Record<string, any>;
  }> => {
    const response = await api.get(`/bulk/import/mappings/${type}`);
    return response.data;
  },

  // Create export job
  createExport: async (data: BulkExportRequest): Promise<BulkJob> => {
    const response = await api.post('/bulk/export', data);
    return response.data;
  },

  // Get available export columns
  getExportColumns: async (type: BulkExportRequest['type']): Promise<{
    columns: { key: string; label: string; default: boolean }[];
  }> => {
    const response = await api.get(`/bulk/export/columns/${type}`);
    return response.data;
  },

  // Get job status
  getJobStatus: async (jobId: string): Promise<BulkJob> => {
    const response = await api.get(`/bulk/jobs/${jobId}`);
    return response.data;
  },

  // Get all jobs
  getJobs: async (filters?: {
    type?: BulkJobType;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    jobs: BulkJob[];
    total: number;
  }> => {
    const response = await api.get('/bulk/jobs', { params: filters });
    return response.data;
  },

  // Cancel job
  cancelJob: async (jobId: string): Promise<void> => {
    await api.post(`/bulk/jobs/${jobId}/cancel`);
  },

  // Retry failed items
  retryFailed: async (jobId: string): Promise<BulkJob> => {
    const response = await api.post(`/bulk/jobs/${jobId}/retry`);
    return response.data;
  },

  // Download job results
  downloadResults: async (jobId: string): Promise<Blob> => {
    const response = await api.get(`/bulk/jobs/${jobId}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Get job errors
  getJobErrors: async (jobId: string): Promise<{
    errors: BulkJobError[];
    total: number;
  }> => {
    const response = await api.get(`/bulk/jobs/${jobId}/errors`);
    return response.data;
  },

  // Bulk update units
  updateUnits: async (data: {
    unit_ids: string[];
    updates: {
      status?: string;
      rent_amount?: number;
      available_date?: string;
      [key: string]: any;
    };
  }): Promise<BulkJob> => {
    const response = await api.post('/bulk/units/update', data);
    return response.data;
  },

  // Bulk assign vendor
  assignVendor: async (data: {
    work_order_ids: string[];
    vendor_id: string;
    scheduled_date?: string;
  }): Promise<BulkJob> => {
    const response = await api.post('/bulk/work-orders/assign', data);
    return response.data;
  }
};

export default bulkActionsApi;
