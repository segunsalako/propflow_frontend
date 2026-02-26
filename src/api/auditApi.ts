// Audit API Client
// src/api/auditApi.ts

import apiClient from './client';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user_id: string;
  user_name: string;
  user_email: string;
  action: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'view' | 'export' | 'import';
  entity_type: string;
  entity_id?: string;
  entity_name?: string;
  description: string;
  ip_address: string;
  user_agent?: string;
  changes?: Record<string, { old?: any; new?: any } | any>;
  metadata?: Record<string, any>;
}

export interface AuditLogFilters {
  search?: string;
  action?: string;
  entity_type?: string;
  entity_id?: string;
  user_id?: string;
  from_date?: string;
  to_date?: string;
  ip_address?: string;
  limit?: number;
  offset?: number;
}

export interface AuditStats {
  total_entries: number;
  entries_by_action: Record<string, number>;
  entries_by_entity: Record<string, number>;
  entries_by_user: { user_id: string; user_name: string; count: number }[];
  entries_by_day: { date: string; count: number }[];
  top_ip_addresses: { ip: string; count: number }[];
}

export const auditApi = {
  /**
   * Get paginated audit log entries
   */
  getAuditLogs: async (
    filters?: AuditLogFilters
  ): Promise<{ entries: AuditLogEntry[]; total: number }> => {
    const response = await apiClient.get('/audit/logs', { params: filters });
    return response.data;
  },

  /**
   * Get a single audit log entry
   */
  getAuditLogEntry: async (id: string): Promise<AuditLogEntry> => {
    const response = await apiClient.get(`/audit/logs/${id}`);
    return response.data;
  },

  /**
   * Get audit logs for a specific entity
   */
  getEntityAuditLogs: async (
    entityType: string,
    entityId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<{ entries: AuditLogEntry[]; total: number }> => {
    const response = await apiClient.get(`/audit/logs/entity/${entityType}/${entityId}`, { params });
    return response.data;
  },

  /**
   * Get audit logs for a specific user
   */
  getUserAuditLogs: async (
    userId: string,
    params?: { limit?: number; offset?: number; from_date?: string; to_date?: string }
  ): Promise<{ entries: AuditLogEntry[]; total: number }> => {
    const response = await apiClient.get(`/audit/logs/user/${userId}`, { params });
    return response.data;
  },

  /**
   * Get audit log statistics
   */
  getAuditStats: async (params?: {
    from_date?: string;
    to_date?: string;
  }): Promise<AuditStats> => {
    const response = await apiClient.get('/audit/stats', { params });
    return response.data;
  },

  /**
   * Export audit logs
   */
  exportAuditLogs: async (params?: {
    from_date?: string;
    to_date?: string;
    format?: 'csv' | 'json';
    filters?: AuditLogFilters;
  }): Promise<Blob> => {
    const response = await apiClient.post('/audit/export', params, {
      responseType: 'blob'
    });
    return response.data;
  },

  /**
   * Get recent login activity
   */
  getLoginActivity: async (params?: {
    user_id?: string;
    success_only?: boolean;
    limit?: number;
  }): Promise<{
    logins: {
      timestamp: string;
      user_name: string;
      ip_address: string;
      location?: string;
      device?: string;
      success: boolean;
    }[];
  }> => {
    const response = await apiClient.get('/audit/logins', { params });
    return response.data;
  },

  /**
   * Get data access logs (GDPR compliance)
   */
  getDataAccessLogs: async (params?: {
    entity_type?: string;
    entity_id?: string;
    from_date?: string;
    to_date?: string;
  }): Promise<{
    entries: {
      timestamp: string;
      user_name: string;
      action: string;
      data_type: string;
      purpose?: string;
    }[];
  }> => {
    const response = await apiClient.get('/audit/data-access', { params });
    return response.data;
  },

  /**
   * Get security events
   */
  getSecurityEvents: async (params?: {
    severity?: 'low' | 'medium' | 'high' | 'critical';
    from_date?: string;
    to_date?: string;
    limit?: number;
  }): Promise<{
    events: {
      id: string;
      timestamp: string;
      severity: string;
      event_type: string;
      description: string;
      ip_address: string;
      resolved: boolean;
      resolved_at?: string;
      resolved_by?: string;
    }[];
  }> => {
    const response = await apiClient.get('/audit/security-events', { params });
    return response.data;
  },

  /**
   * Acknowledge a security event
   */
  acknowledgeSecurityEvent: async (eventId: string, notes?: string): Promise<void> => {
    await apiClient.post(`/audit/security-events/${eventId}/acknowledge`, { notes });
  },

  /**
   * Get change history for a specific field
   */
  getFieldHistory: async (
    entityType: string,
    entityId: string,
    fieldName: string
  ): Promise<{
    changes: {
      timestamp: string;
      user_name: string;
      old_value: any;
      new_value: any;
    }[];
  }> => {
    const response = await apiClient.get(
      `/audit/history/${entityType}/${entityId}/field/${fieldName}`
    );
    return response.data;
  },

  /**
   * Get audit log retention settings
   */
  getRetentionSettings: async (): Promise<{
    retention_days: number;
    auto_archive: boolean;
    archive_location?: string;
  }> => {
    const response = await apiClient.get('/audit/settings/retention');
    return response.data;
  },

  /**
   * Update audit log retention settings (admin only)
   */
  updateRetentionSettings: async (settings: {
    retention_days?: number;
    auto_archive?: boolean;
    archive_location?: string;
  }): Promise<void> => {
    await apiClient.put('/audit/settings/retention', settings);
  }
};

export default auditApi;
