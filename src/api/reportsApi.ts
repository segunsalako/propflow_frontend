// Reports API Client
// src/api/reportsApi.ts

import { apiClient } from './client';

export interface Report {
  id: string;
  name: string;
  type: string;
  generated_at: string;
  download_url: string;
  file_size?: number;
  format: string;
  parameters?: Record<string, any>;
}

export interface ScheduledReport {
  id: string;
  name: string;
  report_type: string;
  schedule: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  next_run: string;
  last_run?: string;
  recipients: string[];
  parameters: Record<string, any>;
  enabled: boolean;
}

export interface ReportParameters {
  start_date?: string;
  end_date?: string;
  property_id?: string;
  property_ids?: string[];
  format?: 'pdf' | 'excel' | 'csv';
  include_details?: boolean;
  group_by?: string;
  sort_by?: string;
  filters?: Record<string, any>;
}

export interface RentRollData {
  property_id: string;
  property_name: string;
  as_of_date: string;
  units: {
    unit_number: string;
    unit_type: string;
    sqft: number;
    status: string;
    tenant_name?: string;
    lease_start?: string;
    lease_end?: string;
    rent_amount: number;
    other_charges: number;
    total_rent: number;
    balance: number;
    deposit_held: number;
  }[];
  summary: {
    total_units: number;
    occupied_units: number;
    vacant_units: number;
    occupancy_rate: number;
    total_potential_rent: number;
    total_actual_rent: number;
    total_other_income: number;
    vacancy_loss: number;
    total_deposits: number;
  };
}

export interface IncomeStatementData {
  property_id?: string;
  property_name?: string;
  period_start: string;
  period_end: string;
  income: {
    category: string;
    subcategories?: {
      name: string;
      amount: number;
    }[];
    amount: number;
    budget?: number;
    variance?: number;
    variance_percent?: number;
  }[];
  total_income: number;
  income_budget?: number;
  expenses: {
    category: string;
    subcategories?: {
      name: string;
      amount: number;
    }[];
    amount: number;
    budget?: number;
    variance?: number;
    variance_percent?: number;
  }[];
  total_expenses: number;
  expenses_budget?: number;
  net_operating_income: number;
  noi_budget?: number;
  noi_variance?: number;
}

export interface AgedReceivablesData {
  as_of_date: string;
  property_id?: string;
  property_name?: string;
  buckets: {
    range: string;
    days_min: number;
    days_max: number | null;
    amount: number;
    count: number;
    percent: number;
  }[];
  tenants: {
    tenant_id: string;
    tenant_name: string;
    unit_number: string;
    property_name: string;
    current: number;
    days_1_30: number;
    days_31_60: number;
    days_61_90: number;
    over_90: number;
    total: number;
    last_payment_date?: string;
    last_payment_amount?: number;
  }[];
  total: number;
}

export interface VacancyReportData {
  as_of_date: string;
  properties: {
    property_id: string;
    property_name: string;
    total_units: number;
    occupied_units: number;
    vacant_units: number;
    occupancy_rate: number;
    potential_rent: number;
    actual_rent: number;
    vacancy_loss: number;
    vacant_unit_details: {
      unit_number: string;
      unit_type: string;
      sqft: number;
      market_rent: number;
      days_vacant: number;
      ready_status: string;
      last_tenant_move_out?: string;
    }[];
  }[];
  portfolio_summary: {
    total_units: number;
    occupied_units: number;
    vacant_units: number;
    occupancy_rate: number;
    total_vacancy_loss: number;
    avg_days_vacant: number;
  };
}

export interface LeaseExpirationData {
  properties: {
    property_id: string;
    property_name: string;
    expirations: {
      month: string;
      count: number;
      total_rent: number;
      leases: {
        tenant_name: string;
        unit_number: string;
        lease_end: string;
        monthly_rent: number;
        renewal_status?: string;
      }[];
    }[];
  }[];
  summary: {
    next_30_days: number;
    next_60_days: number;
    next_90_days: number;
    month_to_month: number;
  };
}

export interface WorkOrderSummaryData {
  period_start: string;
  period_end: string;
  by_status: {
    status: string;
    count: number;
    avg_days_open: number;
  }[];
  by_category: {
    category: string;
    count: number;
    total_cost: number;
    avg_cost: number;
  }[];
  by_property: {
    property_id: string;
    property_name: string;
    total: number;
    open: number;
    completed: number;
    total_cost: number;
  }[];
  by_priority: {
    priority: string;
    count: number;
    avg_response_time: number;
    avg_completion_time: number;
  }[];
  overall: {
    total_work_orders: number;
    completed: number;
    completion_rate: number;
    total_cost: number;
    avg_cost: number;
    avg_completion_days: number;
  };
}

export interface VendorPerformanceData {
  vendors: {
    vendor_id: string;
    vendor_name: string;
    categories: string[];
    total_jobs: number;
    completed_jobs: number;
    completion_rate: number;
    total_revenue: number;
    avg_job_cost: number;
    avg_rating: number;
    rating_count: number;
    avg_response_hours: number;
    avg_completion_days: number;
    on_time_rate: number;
  }[];
  category_breakdown: {
    category: string;
    total_spend: number;
    job_count: number;
    top_vendors: {
      vendor_name: string;
      spend: number;
    }[];
  }[];
}

export interface LeadConversionData {
  period_start: string;
  period_end: string;
  funnel: {
    stage: string;
    count: number;
    conversion_rate: number;
    avg_days_in_stage: number;
  }[];
  by_source: {
    source: string;
    leads: number;
    tours: number;
    applications: number;
    leases: number;
    conversion_rate: number;
    cost_per_lead?: number;
    cost_per_lease?: number;
  }[];
  by_agent: {
    agent_id: string;
    agent_name: string;
    leads: number;
    tours: number;
    leases: number;
    conversion_rate: number;
    avg_response_time: number;
  }[];
  overall: {
    total_leads: number;
    total_tours: number;
    total_applications: number;
    total_leases: number;
    overall_conversion: number;
    avg_days_to_lease: number;
  };
}

class ReportsApi {
  // ============ REPORT GENERATION ============

  async generateReport(
    reportType: string,
    params: ReportParameters
  ): Promise<{ data: Blob; filename: string }> {
    const queryParams = new URLSearchParams();
    if (params.start_date) queryParams.append('start_date', params.start_date);
    if (params.end_date) queryParams.append('end_date', params.end_date);
    if (params.property_id) queryParams.append('property_id', params.property_id);
    if (params.property_ids) queryParams.append('property_ids', params.property_ids.join(','));
    if (params.format) queryParams.append('format', params.format);
    if (params.include_details !== undefined) {
      queryParams.append('include_details', String(params.include_details));
    }
    if (params.group_by) queryParams.append('group_by', params.group_by);
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);

    const response = await apiClient.get(
      `/reports/${reportType}/generate?${queryParams.toString()}`,
      { responseType: 'blob', fullResponse: true }
    );

    const contentDisposition = response.headers['content-disposition'];
    let filename = `${reportType}_report.${params.format || 'pdf'}`;
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/);
      if (match) filename = match[1];
    }

    return { data: response.data, filename };
  }

  // ============ REPORT DATA (JSON) ============

  async getRentRoll(params?: {
    property_id?: string;
    as_of_date?: string;
  }): Promise<RentRollData[]> {
    const queryParams = new URLSearchParams();
    if (params?.property_id) queryParams.append('property_id', params.property_id);
    if (params?.as_of_date) queryParams.append('as_of_date', params.as_of_date);
    return apiClient.get(`/reports/rent-roll?${queryParams.toString()}`);
  }

  async getIncomeStatement(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
    include_budget?: boolean;
  }): Promise<IncomeStatementData> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    if (params.include_budget) queryParams.append('include_budget', 'true');
    return apiClient.get(`/reports/income-statement?${queryParams.toString()}`);
  }

  async getAgedReceivables(params?: {
    property_id?: string;
    as_of_date?: string;
  }): Promise<AgedReceivablesData> {
    const queryParams = new URLSearchParams();
    if (params?.property_id) queryParams.append('property_id', params.property_id);
    if (params?.as_of_date) queryParams.append('as_of_date', params.as_of_date);
    return apiClient.get(`/reports/aged-receivables?${queryParams.toString()}`);
  }

  async getVacancyReport(params?: {
    property_id?: string;
    as_of_date?: string;
  }): Promise<VacancyReportData> {
    const queryParams = new URLSearchParams();
    if (params?.property_id) queryParams.append('property_id', params.property_id);
    if (params?.as_of_date) queryParams.append('as_of_date', params.as_of_date);
    return apiClient.get(`/reports/vacancy?${queryParams.toString()}`);
  }

  async getLeaseExpirations(params?: {
    property_id?: string;
    months_ahead?: number;
  }): Promise<LeaseExpirationData> {
    const queryParams = new URLSearchParams();
    if (params?.property_id) queryParams.append('property_id', params.property_id);
    if (params?.months_ahead) queryParams.append('months_ahead', String(params.months_ahead));
    return apiClient.get(`/reports/lease-expirations?${queryParams.toString()}`);
  }

  async getWorkOrderSummary(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
  }): Promise<WorkOrderSummaryData> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    return apiClient.get(`/reports/work-orders?${queryParams.toString()}`);
  }

  async getVendorPerformance(params: {
    start_date: string;
    end_date: string;
    category?: string;
  }): Promise<VendorPerformanceData> {
    const queryParams = new URLSearchParams();
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    if (params.category) queryParams.append('category', params.category);
    return apiClient.get(`/reports/vendor-performance?${queryParams.toString()}`);
  }

  async getLeadConversion(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
  }): Promise<LeadConversionData> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    return apiClient.get(`/reports/lead-conversion?${queryParams.toString()}`);
  }

  // ============ SCHEDULED REPORTS ============

  async getScheduledReports(): Promise<ScheduledReport[]> {
    return apiClient.get('/reports/scheduled');
  }

  async getScheduledReport(id: string): Promise<ScheduledReport> {
    return apiClient.get(`/reports/scheduled/${id}`);
  }

  async createScheduledReport(data: {
    name: string;
    report_type: string;
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    schedule_time?: string;
    schedule_day?: number;
    recipients: string[];
    parameters: Record<string, any>;
  }): Promise<ScheduledReport> {
    return apiClient.post('/reports/scheduled', data);
  }

  async updateScheduledReport(
    id: string,
    updates: Partial<{
      name: string;
      frequency: string;
      schedule_time: string;
      schedule_day: number;
      recipients: string[];
      parameters: Record<string, any>;
      enabled: boolean;
    }>
  ): Promise<ScheduledReport> {
    return apiClient.patch(`/reports/scheduled/${id}`, updates);
  }

  async deleteScheduledReport(id: string): Promise<void> {
    return apiClient.delete(`/reports/scheduled/${id}`);
  }

  async runScheduledReportNow(id: string): Promise<Report> {
    return apiClient.post(`/reports/scheduled/${id}/run`);
  }

  // ============ RECENT REPORTS ============

  async getRecentReports(limit?: number): Promise<Report[]> {
    const params = limit ? `?limit=${limit}` : '';
    return apiClient.get(`/reports/recent${params}`);
  }

  async getReport(id: string): Promise<Report> {
    return apiClient.get(`/reports/${id}`);
  }

  async downloadReport(id: string): Promise<Blob> {
    return apiClient.get(`/reports/${id}/download`, { responseType: 'blob' });
  }

  async deleteReport(id: string): Promise<void> {
    return apiClient.delete(`/reports/${id}`);
  }

  // ============ CUSTOM REPORTS ============

  async getCustomReportTemplates(): Promise<any[]> {
    return apiClient.get('/reports/templates');
  }

  async createCustomReport(data: {
    name: string;
    description?: string;
    base_report: string;
    columns: string[];
    filters: Record<string, any>;
    grouping?: string[];
    sorting?: { field: string; direction: 'asc' | 'desc' }[];
  }): Promise<any> {
    return apiClient.post('/reports/templates', data);
  }

  async generateCustomReport(
    templateId: string,
    params: ReportParameters
  ): Promise<{ data: Blob; filename: string }> {
    return this.generateReport(`custom/${templateId}`, params);
  }

  // ============ DASHBOARD WIDGETS ============

  async getDashboardMetrics(params?: {
    property_id?: string;
    period?: string;
  }): Promise<{
    occupancy_rate: number;
    collections_rate: number;
    noi: number;
    noi_trend: number;
    delinquency_rate: number;
    work_order_completion_rate: number;
    avg_days_to_lease: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.property_id) queryParams.append('property_id', params.property_id);
    if (params?.period) queryParams.append('period', params.period);
    return apiClient.get(`/reports/dashboard-metrics?${queryParams.toString()}`);
  }

  async getChartData(
    chartType: string,
    params: {
      property_id?: string;
      start_date: string;
      end_date: string;
      interval?: 'day' | 'week' | 'month';
    }
  ): Promise<{
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      color?: string;
    }[];
  }> {
    const queryParams = new URLSearchParams();
    if (params.property_id) queryParams.append('property_id', params.property_id);
    queryParams.append('start_date', params.start_date);
    queryParams.append('end_date', params.end_date);
    if (params.interval) queryParams.append('interval', params.interval);
    return apiClient.get(`/reports/charts/${chartType}?${queryParams.toString()}`);
  }
}

export const reportsApi = new ReportsApi();
export default reportsApi;
