// Settings API Client
// src/api/settingsApi.ts

import { apiClient } from './client';

export interface OrganizationSettings {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  favicon?: string;
  primary_color: string;
  address: {
    street: string;
    street2?: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
  };
  contact: {
    phone: string;
    email: string;
    fax?: string;
    website?: string;
  };
  business_hours: {
    day: string;
    open: string;
    close: string;
    closed: boolean;
  }[];
  timezone: string;
  currency: string;
  date_format: string;
  fiscal_year_start_month: number;
  created_at: string;
  updated_at: string;
}

export interface LeasingSettings {
  default_lease_term_months: number;
  auto_renewal_enabled: boolean;
  renewal_notice_days: number;
  late_fee_enabled: boolean;
  late_fee_type: 'fixed' | 'percent' | 'daily';
  late_fee_amount: number;
  late_fee_grace_days: number;
  late_fee_max_amount?: number;
  nsf_fee_amount: number;
  security_deposit_multiplier: number;
  pet_deposit_default: number;
  pet_rent_default: number;
  application_fee_amount: number;
  holding_deposit_amount: number;
  prorate_first_month: boolean;
  require_renters_insurance: boolean;
  minimum_income_multiplier: number;
  minimum_credit_score?: number;
}

export interface MaintenanceSettings {
  emergency_phone: string;
  emergency_email: string;
  sla_response_hours: {
    emergency: number;
    high: number;
    medium: number;
    low: number;
  };
  sla_completion_days: {
    emergency: number;
    high: number;
    medium: number;
    low: number;
  };
  auto_assign_enabled: boolean;
  tenant_can_attach_photos: boolean;
  tenant_can_schedule: boolean;
  after_hours_message: string;
  preventive_maintenance_enabled: boolean;
  inspection_required_move_in: boolean;
  inspection_required_move_out: boolean;
  work_order_categories: string[];
}

export interface PaymentSettings {
  online_payments_enabled: boolean;
  accepted_payment_methods: string[];
  ach_enabled: boolean;
  credit_card_enabled: boolean;
  debit_card_enabled: boolean;
  convenience_fee_enabled: boolean;
  convenience_fee_type: 'fixed' | 'percent';
  convenience_fee_amount: number;
  autopay_enabled: boolean;
  autopay_reminder_days: number;
  payment_reminder_days: number[];
  partial_payments_allowed: boolean;
  minimum_payment_amount: number;
  payment_processor: 'stripe' | 'plaid' | 'paypal';
  stripe_account_id?: string;
  plaid_client_id?: string;
}

export interface CommunicationSettings {
  email_from_name: string;
  email_from_address: string;
  email_reply_to: string;
  email_signature: string;
  sms_enabled: boolean;
  sms_from_number?: string;
  push_notifications_enabled: boolean;
  default_communication_channel: 'email' | 'sms' | 'both';
  announcement_approval_required: boolean;
  tenant_can_contact_manager: boolean;
  auto_response_enabled: boolean;
  auto_response_message: string;
}

export interface NotificationSettings {
  rent_reminder_enabled: boolean;
  rent_reminder_days_before: number[];
  late_notice_enabled: boolean;
  late_notice_day: number;
  lease_expiry_reminder_enabled: boolean;
  lease_expiry_reminder_days: number[];
  maintenance_update_enabled: boolean;
  payment_receipt_enabled: boolean;
  welcome_email_enabled: boolean;
  move_out_reminder_enabled: boolean;
  move_out_reminder_days: number;
}

export interface IntegrationSettings {
  quickbooks_enabled: boolean;
  quickbooks_sync_frequency: 'manual' | 'daily' | 'weekly';
  docusign_enabled: boolean;
  twilio_enabled: boolean;
  plaid_enabled: boolean;
  smart_home_enabled: boolean;
  smart_home_provider?: string;
  ils_sync_enabled: boolean;
  ils_platforms: string[];
  calendar_integration_enabled: boolean;
  calendar_provider?: string;
}

export interface PortalSettings {
  tenant_portal_enabled: boolean;
  tenant_portal_features: {
    payments: boolean;
    maintenance: boolean;
    documents: boolean;
    communications: boolean;
    amenity_reservations: boolean;
    package_tracking: boolean;
  };
  owner_portal_enabled: boolean;
  owner_portal_features: {
    financial_reports: boolean;
    property_performance: boolean;
    document_access: boolean;
    approval_workflows: boolean;
  };
  vendor_portal_enabled: boolean;
  vendor_portal_features: {
    work_orders: boolean;
    invoicing: boolean;
    documents: boolean;
  };
  custom_branding_enabled: boolean;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  date_format: string;
  default_property_id?: string;
  dashboard_layout: {
    widgets: string[];
    columns: number;
  };
  table_preferences: Record<string, {
    columns: string[];
    page_size: number;
    sort_field?: string;
    sort_direction?: 'asc' | 'desc';
  }>;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    desktop: boolean;
  };
  notification_preferences: Record<string, boolean>;
  email_digest: 'none' | 'daily' | 'weekly';
  two_factor_enabled: boolean;
}

export interface TeamMember {
  id: string;
  user_id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  properties: string[];
  avatar?: string;
  phone?: string;
  status: 'active' | 'invited' | 'inactive';
  last_login?: string;
  created_at: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  is_system: boolean;
  created_at: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

class SettingsApi {
  // ============ ORGANIZATION ============

  async getOrganizationSettings(): Promise<OrganizationSettings> {
    return apiClient.get('/settings/organization');
  }

  async updateOrganizationSettings(data: Partial<OrganizationSettings>): Promise<OrganizationSettings> {
    return apiClient.patch('/settings/organization', data);
  }

  async uploadLogo(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/settings/organization/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  // ============ MODULE SETTINGS ============

  async getLeasingSettings(): Promise<LeasingSettings> {
    return apiClient.get('/settings/leasing');
  }

  async updateLeasingSettings(data: Partial<LeasingSettings>): Promise<LeasingSettings> {
    return apiClient.patch('/settings/leasing', data);
  }

  async getMaintenanceSettings(): Promise<MaintenanceSettings> {
    return apiClient.get('/settings/maintenance');
  }

  async updateMaintenanceSettings(data: Partial<MaintenanceSettings>): Promise<MaintenanceSettings> {
    return apiClient.patch('/settings/maintenance', data);
  }

  async getPaymentSettings(): Promise<PaymentSettings> {
    return apiClient.get('/settings/payments');
  }

  async updatePaymentSettings(data: Partial<PaymentSettings>): Promise<PaymentSettings> {
    return apiClient.patch('/settings/payments', data);
  }

  async getCommunicationSettings(): Promise<CommunicationSettings> {
    return apiClient.get('/settings/communications');
  }

  async updateCommunicationSettings(data: Partial<CommunicationSettings>): Promise<CommunicationSettings> {
    return apiClient.patch('/settings/communications', data);
  }

  async getNotificationSettings(): Promise<NotificationSettings> {
    return apiClient.get('/settings/notifications');
  }

  async updateNotificationSettings(data: Partial<NotificationSettings>): Promise<NotificationSettings> {
    return apiClient.patch('/settings/notifications', data);
  }

  async getIntegrationSettings(): Promise<IntegrationSettings> {
    return apiClient.get('/settings/integrations');
  }

  async updateIntegrationSettings(data: Partial<IntegrationSettings>): Promise<IntegrationSettings> {
    return apiClient.patch('/settings/integrations', data);
  }

  async getPortalSettings(): Promise<PortalSettings> {
    return apiClient.get('/settings/portals');
  }

  async updatePortalSettings(data: Partial<PortalSettings>): Promise<PortalSettings> {
    return apiClient.patch('/settings/portals', data);
  }

  // ============ USER SETTINGS ============

  async getUserSettings(): Promise<UserSettings> {
    return apiClient.get('/settings/user');
  }

  async updateUserSettings(data: Partial<UserSettings>): Promise<UserSettings> {
    return apiClient.patch('/settings/user', data);
  }

  async updatePassword(data: {
    current_password: string;
    new_password: string;
  }): Promise<void> {
    return apiClient.post('/settings/user/password', data);
  }

  async enable2FA(): Promise<{ secret: string; qr_code: string }> {
    return apiClient.post('/settings/user/2fa/enable');
  }

  async verify2FA(code: string): Promise<{ backup_codes: string[] }> {
    return apiClient.post('/settings/user/2fa/verify', { code });
  }

  async disable2FA(code: string): Promise<void> {
    return apiClient.post('/settings/user/2fa/disable', { code });
  }

  // ============ TEAM MANAGEMENT ============

  async getTeamMembers(): Promise<TeamMember[]> {
    return apiClient.get('/settings/team');
  }

  async getTeamMember(id: string): Promise<TeamMember> {
    return apiClient.get(`/settings/team/${id}`);
  }

  async inviteTeamMember(data: {
    email: string;
    name: string;
    role: string;
    properties?: string[];
  }): Promise<TeamMember> {
    return apiClient.post('/settings/team/invite', data);
  }

  async updateTeamMember(id: string, data: Partial<TeamMember>): Promise<TeamMember> {
    return apiClient.patch(`/settings/team/${id}`, data);
  }

  async removeTeamMember(id: string): Promise<void> {
    return apiClient.delete(`/settings/team/${id}`);
  }

  async resendInvitation(id: string): Promise<void> {
    return apiClient.post(`/settings/team/${id}/resend-invite`);
  }

  // ============ ROLES & PERMISSIONS ============

  async getRoles(): Promise<Role[]> {
    return apiClient.get('/settings/roles');
  }

  async getRole(id: string): Promise<Role> {
    return apiClient.get(`/settings/roles/${id}`);
  }

  async createRole(data: Omit<Role, 'id' | 'is_system' | 'created_at'>): Promise<Role> {
    return apiClient.post('/settings/roles', data);
  }

  async updateRole(id: string, data: Partial<Role>): Promise<Role> {
    return apiClient.patch(`/settings/roles/${id}`, data);
  }

  async deleteRole(id: string): Promise<void> {
    return apiClient.delete(`/settings/roles/${id}`);
  }

  async getPermissions(): Promise<Permission[]> {
    return apiClient.get('/settings/permissions');
  }

  // ============ AUDIT LOGS ============

  async getAuditLogs(params?: {
    user_id?: string;
    action?: string;
    entity_type?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    logs: {
      id: string;
      user_name: string;
      action: string;
      entity_type: string;
      entity_id: string;
      changes: any;
      ip_address: string;
      created_at: string;
    }[];
    total: number;
  }> {
    return apiClient.get('/settings/audit-logs', { params });
  }

  // ============ DATA MANAGEMENT ============

  async exportData(entities: string[]): Promise<{ download_url: string }> {
    return apiClient.post('/settings/export', { entities });
  }

  async importData(file: File, entity: string): Promise<{
    imported: number;
    errors: { row: number; message: string }[];
  }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('entity', entity);
    return apiClient.post('/settings/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async getImportTemplate(entity: string): Promise<Blob> {
    return apiClient.get(`/settings/import/template/${entity}`, {
      responseType: 'blob'
    });
  }
}

export const settingsApi = new SettingsApi();
export default settingsApi;
