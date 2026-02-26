// Dashboard API Client
// src/api/dashboardApi.ts

import { apiClient } from './client';

export interface DashboardStats {
  properties: {
    total: number;
    active: number;
  };
  units: {
    total: number;
    occupied: number;
    vacant: number;
    notice: number;
    make_ready: number;
    occupancy_rate: number;
  };
  tenants: {
    total: number;
    active: number;
    delinquent: number;
    expiring_leases_30_days: number;
  };
  financials: {
    rent_potential: number;
    rent_collected: number;
    rent_outstanding: number;
    collection_rate: number;
    mtd_income: number;
    mtd_expenses: number;
    noi: number;
  };
  maintenance: {
    open_work_orders: number;
    emergency: number;
    overdue: number;
    avg_completion_days: number;
  };
  leasing: {
    new_leads_mtd: number;
    tours_scheduled: number;
    applications_pending: number;
    move_ins_mtd: number;
    move_outs_mtd: number;
  };
}

export interface DashboardKPI {
  label: string;
  value: number;
  previous_value?: number;
  change_percent?: number;
  trend: 'up' | 'down' | 'stable';
  unit?: string;
  target?: number;
}

export interface RecentActivity {
  id: string;
  type: 'payment' | 'work_order' | 'lease' | 'lead' | 'move_in' | 'move_out' | 'application' | 'communication';
  title: string;
  description: string;
  property_name?: string;
  unit_number?: string;
  tenant_name?: string;
  amount?: number;
  status?: string;
  timestamp: string;
}

export interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  category: 'maintenance' | 'payment' | 'lease' | 'compliance' | 'system';
  title: string;
  message: string;
  action_url?: string;
  dismissible: boolean;
  created_at: string;
}

export interface OccupancyTrend {
  date: string;
  occupied: number;
  total: number;
  rate: number;
}

export interface RevenueTrend {
  period: string;
  income: number;
  expenses: number;
  noi: number;
}

export interface LeadsPipeline {
  stage: string;
  count: number;
  value: number;
}

export interface WorkOrderSummary {
  category: string;
  open: number;
  in_progress: number;
  completed: number;
  avg_days_to_complete: number;
}

export interface PropertyPerformance {
  property_id: string;
  property_name: string;
  units: number;
  occupancy_rate: number;
  collection_rate: number;
  noi: number;
  open_work_orders: number;
  avg_rent: number;
  trend: 'up' | 'down' | 'stable';
}

class DashboardApi {
  // ============ MAIN DASHBOARD ============

  async getDashboardStats(propertyId?: string): Promise<DashboardStats> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/dashboard/stats', { params });
  }

  async getKPIs(propertyId?: string): Promise<DashboardKPI[]> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/dashboard/kpis', { params });
  }

  async getRecentActivity(limit?: number, propertyId?: string): Promise<RecentActivity[]> {
    const params: any = { limit: limit || 20 };
    if (propertyId) params.property_id = propertyId;
    return apiClient.get('/dashboard/recent-activity', { params });
  }

  async getAlerts(): Promise<Alert[]> {
    return apiClient.get('/dashboard/alerts');
  }

  async dismissAlert(id: string): Promise<void> {
    return apiClient.post(`/dashboard/alerts/${id}/dismiss`);
  }

  // ============ TRENDS & CHARTS ============

  async getOccupancyTrend(params?: {
    property_id?: string;
    months?: number;
  }): Promise<OccupancyTrend[]> {
    return apiClient.get('/dashboard/trends/occupancy', { params });
  }

  async getRevenueTrend(params?: {
    property_id?: string;
    period?: 'monthly' | 'quarterly' | 'yearly';
    months?: number;
  }): Promise<RevenueTrend[]> {
    return apiClient.get('/dashboard/trends/revenue', { params });
  }

  async getCollectionTrend(params?: {
    property_id?: string;
    months?: number;
  }): Promise<{ date: string; collected: number; outstanding: number; rate: number }[]> {
    return apiClient.get('/dashboard/trends/collections', { params });
  }

  async getLeadsTrend(params?: {
    property_id?: string;
    months?: number;
  }): Promise<{ date: string; new_leads: number; conversions: number; conversion_rate: number }[]> {
    return apiClient.get('/dashboard/trends/leads', { params });
  }

  // ============ SUMMARIES ============

  async getLeadsPipeline(propertyId?: string): Promise<LeadsPipeline[]> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/dashboard/pipeline', { params });
  }

  async getWorkOrderSummary(propertyId?: string): Promise<WorkOrderSummary[]> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/dashboard/work-orders-summary', { params });
  }

  async getPropertyPerformance(): Promise<PropertyPerformance[]> {
    return apiClient.get('/dashboard/property-performance');
  }

  async getRentRollSummary(): Promise<{
    total_rent: number;
    collected: number;
    outstanding: number;
    delinquent_accounts: number;
    by_property: { property_name: string; rent: number; collected: number }[];
  }> {
    return apiClient.get('/dashboard/rent-roll-summary');
  }

  // ============ UPCOMING ============

  async getUpcomingLeaseExpirations(days?: number): Promise<{
    tenant_name: string;
    property_name: string;
    unit_number: string;
    expiration_date: string;
    rent_amount: number;
    renewal_status?: string;
  }[]> {
    return apiClient.get('/dashboard/upcoming/lease-expirations', { params: { days: days || 90 } });
  }

  async getUpcomingMoveIns(days?: number): Promise<{
    tenant_name: string;
    property_name: string;
    unit_number: string;
    move_in_date: string;
    rent_amount: number;
  }[]> {
    return apiClient.get('/dashboard/upcoming/move-ins', { params: { days: days || 30 } });
  }

  async getUpcomingMoveOuts(days?: number): Promise<{
    tenant_name: string;
    property_name: string;
    unit_number: string;
    move_out_date: string;
    notice_date: string;
  }[]> {
    return apiClient.get('/dashboard/upcoming/move-outs', { params: { days: days || 30 } });
  }

  async getScheduledInspections(days?: number): Promise<{
    property_name: string;
    unit_number: string;
    type: string;
    scheduled_date: string;
    inspector_name: string;
  }[]> {
    return apiClient.get('/dashboard/upcoming/inspections', { params: { days: days || 14 } });
  }

  async getScheduledTours(days?: number): Promise<{
    lead_name: string;
    property_name: string;
    unit_number?: string;
    tour_date: string;
    tour_type: string;
    assigned_to: string;
  }[]> {
    return apiClient.get('/dashboard/upcoming/tours', { params: { days: days || 7 } });
  }

  // ============ WIDGET DATA ============

  async getWidgetData(widgetType: string, params?: Record<string, any>): Promise<any> {
    return apiClient.get(`/dashboard/widgets/${widgetType}`, { params });
  }

  async saveWidgetLayout(layout: { widgets: string[]; positions: Record<string, { x: number; y: number; w: number; h: number }> }): Promise<void> {
    return apiClient.post('/dashboard/layout', layout);
  }

  async getWidgetLayout(): Promise<{ widgets: string[]; positions: Record<string, { x: number; y: number; w: number; h: number }> }> {
    return apiClient.get('/dashboard/layout');
  }

  // ============ QUICK ACTIONS ============

  async getQuickActions(): Promise<{
    id: string;
    label: string;
    icon: string;
    action: string;
    count?: number;
  }[]> {
    return apiClient.get('/dashboard/quick-actions');
  }

  // ============ TENANT DASHBOARD ============

  async getTenantDashboard(): Promise<{
    lease: {
      property_name: string;
      unit_number: string;
      rent_amount: number;
      due_date: number;
      lease_end: string;
    };
    balance: {
      current: number;
      pending: number;
      last_payment_date?: string;
      last_payment_amount?: number;
    };
    maintenance: {
      open_requests: number;
      recent: { id: string; title: string; status: string; created_at: string }[];
    };
    documents: {
      unread: number;
      recent: { id: string; name: string; type: string; created_at: string }[];
    };
    announcements: { id: string; title: string; type: string; created_at: string }[];
  }> {
    return apiClient.get('/dashboard/tenant');
  }

  // ============ OWNER DASHBOARD ============

  async getOwnerDashboard(): Promise<{
    properties: {
      total: number;
      units: number;
      occupancy_rate: number;
    };
    financials: {
      mtd_income: number;
      mtd_expenses: number;
      mtd_noi: number;
      ytd_distributions: number;
      pending_distribution: number;
    };
    performance: {
      property_name: string;
      occupancy_rate: number;
      collection_rate: number;
      noi: number;
    }[];
    recent_transactions: {
      date: string;
      description: string;
      amount: number;
      type: string;
    }[];
  }> {
    return apiClient.get('/dashboard/owner');
  }

  // ============ VENDOR DASHBOARD ============

  async getVendorDashboard(): Promise<{
    assignments: {
      pending: number;
      active: number;
      completed_mtd: number;
    };
    financials: {
      pending_invoices: number;
      pending_amount: number;
      paid_mtd: number;
    };
    performance: {
      rating: number;
      on_time_rate: number;
      callback_rate: number;
    };
    work_orders: {
      id: string;
      title: string;
      property_name: string;
      priority: string;
      status: string;
      assigned_at: string;
    }[];
  }> {
    return apiClient.get('/dashboard/vendor');
  }
}

export const dashboardApi = new DashboardApi();
export default dashboardApi;
