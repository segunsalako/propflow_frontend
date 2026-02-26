// Leasing API Client
// src/api/leasingApi.ts

import { apiClient } from './client';

export interface Lease {
  id: string;
  lease_number: string;
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  status: 'draft' | 'pending_signature' | 'active' | 'expired' | 'terminated' | 'renewed';
  lease_type: 'fixed' | 'month_to_month';
  start_date: string;
  end_date: string;
  rent_amount: number;
  security_deposit: number;
  pet_deposit?: number;
  last_month_rent?: number;
  payment_due_day: number;
  late_fee_amount: number;
  late_fee_grace_days: number;
  tenants: LeaseTenant[];
  occupants: LeaseOccupant[];
  vehicles?: LeaseVehicle[];
  pets?: LeasePet[];
  documents: LeaseDocument[];
  addendums?: string[];
  special_terms?: string;
  renewal_status?: 'pending' | 'offered' | 'accepted' | 'declined';
  renewal_offer?: RenewalOffer;
  signed_date?: string;
  move_in_date?: string;
  move_out_date?: string;
  created_at: string;
  updated_at: string;
}

export interface LeaseTenant {
  id: string;
  tenant_id: string;
  name: string;
  email: string;
  phone: string;
  is_primary: boolean;
  signature?: string;
  signed_at?: string;
}

export interface LeaseOccupant {
  name: string;
  relationship: string;
  date_of_birth?: string;
}

export interface LeaseVehicle {
  make: string;
  model: string;
  year: number;
  color: string;
  license_plate: string;
  state: string;
  parking_space?: string;
}

export interface LeasePet {
  name: string;
  type: string;
  breed?: string;
  weight?: number;
  color?: string;
  license_number?: string;
  vaccination_date?: string;
}

export interface LeaseDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  signed: boolean;
  signed_at?: string;
  created_at: string;
}

export interface RenewalOffer {
  id: string;
  lease_id: string;
  new_rent_amount: number;
  rent_increase_percent: number;
  new_start_date: string;
  new_end_date: string;
  lease_term_months: number;
  offer_date: string;
  expiration_date: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'countered';
  notes?: string;
}

export interface LeaseApplication {
  id: string;
  status: 'pending' | 'in_review' | 'approved' | 'denied' | 'withdrawn';
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  desired_move_in: string;
  lease_term: number;
  monthly_rent: number;
  applicants: Applicant[];
  screening_status?: string;
  screening_results?: any;
  submitted_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  decision_notes?: string;
}

export interface Applicant {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  ssn_last_four: string;
  is_primary: boolean;
  current_address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    landlord_name?: string;
    landlord_phone?: string;
    rent_amount?: number;
    move_in_date?: string;
  };
  employment: {
    employer: string;
    position: string;
    income: number;
    start_date: string;
    supervisor_name?: string;
    supervisor_phone?: string;
  };
  additional_income?: number;
  screening_consent: boolean;
  signature?: string;
}

export interface Tenant {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  secondary_phone?: string;
  date_of_birth?: string;
  ssn_last_four?: string;
  status: 'active' | 'inactive' | 'former';
  current_lease_id?: string;
  current_unit_id?: string;
  current_unit_number?: string;
  current_property_id?: string;
  current_property_name?: string;
  move_in_date?: string;
  balance: number;
  emergency_contact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  vehicles?: LeaseVehicle[];
  pets?: LeasePet[];
  notes?: string;
  created_at: string;
}

class LeasingApi {
  // ============ LEASES CRUD ============

  async getLeases(filters?: {
    status?: string | string[];
    property_id?: string;
    unit_id?: string;
    tenant_id?: string;
    expiring_within_days?: number;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ leases: Lease[]; total: number }> {
    return apiClient.get('/leases', { params: filters });
  }

  async getLease(id: string): Promise<Lease> {
    return apiClient.get(`/leases/${id}`);
  }

  async createLease(data: {
    property_id: string;
    unit_id: string;
    lease_type: string;
    start_date: string;
    end_date: string;
    rent_amount: number;
    security_deposit: number;
    payment_due_day: number;
    late_fee_amount?: number;
    late_fee_grace_days?: number;
    tenants: { tenant_id: string; is_primary: boolean }[];
    occupants?: LeaseOccupant[];
    vehicles?: LeaseVehicle[];
    pets?: LeasePet[];
    special_terms?: string;
  }): Promise<Lease> {
    return apiClient.post('/leases', data);
  }

  async updateLease(id: string, data: Partial<Lease>): Promise<Lease> {
    return apiClient.patch(`/leases/${id}`, data);
  }

  async deleteLease(id: string): Promise<void> {
    return apiClient.delete(`/leases/${id}`);
  }

  // ============ LEASE ACTIONS ============

  async sendForSignature(leaseId: string): Promise<{ signing_urls: { tenant_id: string; url: string }[] }> {
    return apiClient.post(`/leases/${leaseId}/send-for-signature`);
  }

  async recordSignature(leaseId: string, tenantId: string, signature: string): Promise<void> {
    return apiClient.post(`/leases/${leaseId}/signatures`, { tenant_id: tenantId, signature });
  }

  async activateLease(leaseId: string): Promise<Lease> {
    return apiClient.post(`/leases/${leaseId}/activate`);
  }

  async terminateLease(leaseId: string, data: {
    termination_date: string;
    reason: string;
    early_termination_fee?: number;
  }): Promise<Lease> {
    return apiClient.post(`/leases/${leaseId}/terminate`, data);
  }

  async extendLease(leaseId: string, newEndDate: string): Promise<Lease> {
    return apiClient.post(`/leases/${leaseId}/extend`, { new_end_date: newEndDate });
  }

  // ============ RENEWALS ============

  async getExpiringLeases(days: number = 90): Promise<Lease[]> {
    return apiClient.get('/leases/expiring', { params: { days } });
  }

  async createRenewalOffer(leaseId: string, data: {
    new_rent_amount: number;
    new_end_date: string;
    expiration_date: string;
    notes?: string;
  }): Promise<RenewalOffer> {
    return apiClient.post(`/leases/${leaseId}/renewal-offer`, data);
  }

  async acceptRenewal(leaseId: string): Promise<Lease> {
    return apiClient.post(`/leases/${leaseId}/renewal/accept`);
  }

  async declineRenewal(leaseId: string, reason?: string): Promise<void> {
    return apiClient.post(`/leases/${leaseId}/renewal/decline`, { reason });
  }

  async counterRenewal(leaseId: string, data: {
    proposed_rent: number;
    proposed_term?: number;
    notes?: string;
  }): Promise<RenewalOffer> {
    return apiClient.post(`/leases/${leaseId}/renewal/counter`, data);
  }

  // ============ APPLICATIONS ============

  async getApplications(filters?: {
    status?: string;
    property_id?: string;
    unit_id?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ applications: LeaseApplication[]; total: number }> {
    return apiClient.get('/applications', { params: filters });
  }

  async getApplication(id: string): Promise<LeaseApplication> {
    return apiClient.get(`/applications/${id}`);
  }

  async createApplication(data: any): Promise<LeaseApplication> {
    return apiClient.post('/applications', data);
  }

  async updateApplication(id: string, data: Partial<LeaseApplication>): Promise<LeaseApplication> {
    return apiClient.patch(`/applications/${id}`, data);
  }

  async approveApplication(id: string, notes?: string): Promise<LeaseApplication> {
    return apiClient.post(`/applications/${id}/approve`, { notes });
  }

  async denyApplication(id: string, reason: string): Promise<LeaseApplication> {
    return apiClient.post(`/applications/${id}/deny`, { reason });
  }

  async requestScreening(applicationId: string): Promise<{ request_id: string }> {
    return apiClient.post(`/applications/${applicationId}/screening`);
  }

  async convertToLease(applicationId: string): Promise<Lease> {
    return apiClient.post(`/applications/${applicationId}/convert-to-lease`);
  }

  // ============ TENANTS ============

  async getTenants(filters?: {
    status?: string;
    property_id?: string;
    search?: string;
    has_balance?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ tenants: Tenant[]; total: number }> {
    return apiClient.get('/tenants', { params: filters });
  }

  async getTenant(id: string): Promise<Tenant> {
    return apiClient.get(`/tenants/${id}`);
  }

  async createTenant(data: Omit<Tenant, 'id' | 'status' | 'balance' | 'created_at'>): Promise<Tenant> {
    return apiClient.post('/tenants', data);
  }

  async updateTenant(id: string, data: Partial<Tenant>): Promise<Tenant> {
    return apiClient.patch(`/tenants/${id}`, data);
  }

  async getTenantLedger(tenantId: string, params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<{
    transactions: {
      id: string;
      date: string;
      type: string;
      description: string;
      amount: number;
      balance: number;
    }[];
    opening_balance: number;
    closing_balance: number;
  }> {
    return apiClient.get(`/tenants/${tenantId}/ledger`, { params });
  }

  async getTenantLeaseHistory(tenantId: string): Promise<Lease[]> {
    return apiClient.get(`/tenants/${tenantId}/leases`);
  }

  // ============ MOVE IN/OUT ============

  async scheduleMoveIn(leaseId: string, data: {
    move_in_date: string;
    inspection_date?: string;
    key_pickup_time?: string;
    notes?: string;
  }): Promise<void> {
    return apiClient.post(`/leases/${leaseId}/move-in/schedule`, data);
  }

  async completeMoveIn(leaseId: string, data: {
    inspection_completed: boolean;
    keys_provided: boolean;
    utilities_transferred: boolean;
    notes?: string;
  }): Promise<void> {
    return apiClient.post(`/leases/${leaseId}/move-in/complete`, data);
  }

  async scheduleMoveOut(leaseId: string, data: {
    move_out_date: string;
    reason: string;
    forwarding_address?: {
      street: string;
      city: string;
      state: string;
      zip: string;
    };
    notes?: string;
  }): Promise<void> {
    return apiClient.post(`/leases/${leaseId}/move-out/schedule`, data);
  }

  async completeMoveOut(leaseId: string, data: {
    inspection_completed: boolean;
    keys_returned: boolean;
    deposit_disposition: {
      refund_amount: number;
      deductions: { description: string; amount: number }[];
    };
    notes?: string;
  }): Promise<void> {
    return apiClient.post(`/leases/${leaseId}/move-out/complete`, data);
  }

  // ============ DOCUMENTS ============

  async getLeaseDocuments(leaseId: string): Promise<LeaseDocument[]> {
    return apiClient.get(`/leases/${leaseId}/documents`);
  }

  async uploadLeaseDocument(leaseId: string, file: File, type: string): Promise<LeaseDocument> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return apiClient.post(`/leases/${leaseId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async generateLeaseDocument(leaseId: string): Promise<{ url: string }> {
    return apiClient.post(`/leases/${leaseId}/generate-document`);
  }

  async downloadLeaseDocument(leaseId: string, documentId: string): Promise<Blob> {
    return apiClient.get(`/leases/${leaseId}/documents/${documentId}/download`, {
      responseType: 'blob'
    });
  }
}

export const leasingApi = new LeasingApi();
export default leasingApi;
