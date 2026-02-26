// Tenant Portal API Client
// src/api/tenantApi.ts

import { apiClient } from './client';

export interface DashboardData {
  tenant: {
    id: string;
    name: string;
    email: string;
    phone: string;
    move_in_date: string;
  };
  lease: {
    start_date: string;
    end_date: string;
    rent_amount: number;
    status: string;
  };
  unit: {
    unit_number: string;
    bedrooms: number;
    bathrooms: number;
    sqft: number;
  };
  property: {
    name: string;
    address: string;
    phone: string;
    email: string;
    emergency_phone: string;
  };
  financial: {
    current_balance: number;
    next_payment_due: string;
    next_payment_amount: number;
  };
  stats: {
    open_work_orders: number;
    unread_messages: number;
  };
  events: any[];
  announcements: any[];
}

export interface Balance {
  total: number;
  charges: number;
  credits: number;
  items: Charge[];
}

export interface Charge {
  id: string;
  type: string;
  description: string;
  amount: number;
  balance_due: number;
  due_date: string;
  status: string;
}

export interface PaymentMethod {
  id: string;
  type: string;
  last_four: string;
  brand?: string;
  is_default: boolean;
}

export interface Payment {
  id: string;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
}

export interface WorkOrder {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  location: string;
  created_at: string;
  updated_at: string;
  scheduled_date?: string;
  completed_at?: string;
  photos?: { url: string; description?: string }[];
  updates?: { comment: string; user_name: string; created_at: string }[];
  assigned_technician?: { name: string; phone: string };
}

export interface MaintenanceRequestData {
  title: string;
  description: string;
  category: string;
  location: string;
  permission_to_enter: boolean;
  preferred_times: string[];
  has_pets: boolean;
  pet_instructions?: string;
  photos?: { url: string }[];
}

export interface Message {
  id: string;
  subject: string;
  body: string;
  sender_id: string;
  sender_type: string;
  sender_name?: string;
  read: boolean;
  created_at: string;
}

export interface Lease {
  id: string;
  start_date: string;
  end_date: string;
  rent_amount: number;
  security_deposit: number;
  status: string;
  documents: { id: string; name: string; type: string }[];
  renewal_offer?: {
    id: string;
    new_rent: number;
    new_start_date: string;
    new_end_date: string;
    status: string;
  };
}

export interface Document {
  id: string;
  name: string;
  type: string;
  file_path: string;
  created_at: string;
}

export interface Amenity {
  id: string;
  name: string;
  description: string;
  location: string;
  open_time: string;
  close_time: string;
  max_reservations_per_week: number;
  rules?: string;
  images?: string[];
}

export interface Reservation {
  id: string;
  amenity_id: string;
  amenity_name: string;
  start_time: string;
  end_time: string;
  status: string;
  guests?: number;
}

export interface Package {
  id: string;
  carrier: string;
  tracking_number: string;
  description?: string;
  received_at: string;
  picked_up_at?: string;
  status: string;
}

class TenantApi {
  // ============ DASHBOARD ============

  async getDashboard(): Promise<DashboardData> {
    return apiClient.get('/tenant/dashboard');
  }

  // ============ PAYMENTS ============

  async getBalance(): Promise<Balance> {
    return apiClient.get('/tenant/balance');
  }

  async getUpcomingCharges(): Promise<Charge[]> {
    return apiClient.get('/tenant/charges/upcoming');
  }

  async getPaymentHistory(filters?: { year?: number; limit?: number }): Promise<Payment[]> {
    const params = new URLSearchParams();
    if (filters?.year) params.append('year', String(filters.year));
    if (filters?.limit) params.append('limit', String(filters.limit));
    return apiClient.get(`/tenant/payments?${params.toString()}`);
  }

  async makePayment(data: {
    amount: number;
    payment_method_id?: string;
    apply_to_charges?: string[];
    save_method?: boolean;
    method_details?: any;
  }): Promise<Payment> {
    return apiClient.post('/tenant/payments', data);
  }

  async getPaymentMethods(): Promise<PaymentMethod[]> {
    return apiClient.get('/tenant/payment-methods');
  }

  async addPaymentMethod(data: {
    stripe_token: string;
    is_default?: boolean;
  }): Promise<PaymentMethod> {
    return apiClient.post('/tenant/payment-methods', data);
  }

  async deletePaymentMethod(id: string): Promise<void> {
    return apiClient.delete(`/tenant/payment-methods/${id}`);
  }

  async setDefaultPaymentMethod(id: string): Promise<void> {
    return apiClient.post(`/tenant/payment-methods/${id}/default`);
  }

  async setupAutopay(data: {
    payment_method_id: string;
    amount_type: 'full_balance' | 'rent_only' | 'fixed';
    fixed_amount?: number;
    day_of_month?: number;
  }): Promise<void> {
    return apiClient.post('/tenant/autopay', data);
  }

  async getAutopaySettings(): Promise<any> {
    return apiClient.get('/tenant/autopay');
  }

  async cancelAutopay(): Promise<void> {
    return apiClient.delete('/tenant/autopay');
  }

  // ============ MAINTENANCE ============

  async getMaintenanceRequests(filters?: { status?: string }): Promise<WorkOrder[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    return apiClient.get(`/tenant/maintenance?${params.toString()}`);
  }

  async getMaintenanceRequest(id: string): Promise<WorkOrder> {
    return apiClient.get(`/tenant/maintenance/${id}`);
  }

  async createMaintenanceRequest(data: MaintenanceRequestData): Promise<WorkOrder> {
    return apiClient.post('/tenant/maintenance', data);
  }

  async addMaintenanceComment(id: string, comment: string): Promise<void> {
    return apiClient.post(`/tenant/maintenance/${id}/comments`, { comment });
  }

  async uploadPhoto(formData: FormData): Promise<{ url: string }> {
    return apiClient.post('/tenant/uploads/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  // ============ LEASE & DOCUMENTS ============

  async getLeaseDetails(): Promise<Lease> {
    return apiClient.get('/tenant/lease');
  }

  async getDocuments(): Promise<Document[]> {
    return apiClient.get('/tenant/documents');
  }

  async downloadDocument(id: string): Promise<Blob> {
    return apiClient.get(`/tenant/documents/${id}/download`, {
      responseType: 'blob'
    });
  }

  async acceptRenewalOffer(offerId: string): Promise<void> {
    return apiClient.post(`/tenant/lease/renewal/${offerId}/accept`);
  }

  async declineRenewalOffer(offerId: string, reason?: string): Promise<void> {
    return apiClient.post(`/tenant/lease/renewal/${offerId}/decline`, { reason });
  }

  // ============ MESSAGES ============

  async getMessages(filters?: { unread_only?: boolean }): Promise<Message[]> {
    const params = new URLSearchParams();
    if (filters?.unread_only) params.append('unread_only', 'true');
    return apiClient.get(`/tenant/messages?${params.toString()}`);
  }

  async getMessage(id: string): Promise<Message> {
    return apiClient.get(`/tenant/messages/${id}`);
  }

  async sendMessage(data: {
    subject: string;
    body: string;
    category?: string;
  }): Promise<Message> {
    return apiClient.post('/tenant/messages', data);
  }

  async markMessageRead(id: string): Promise<void> {
    return apiClient.post(`/tenant/messages/${id}/read`);
  }

  // ============ AMENITIES ============

  async getAmenities(): Promise<Amenity[]> {
    return apiClient.get('/tenant/amenities');
  }

  async getAmenityAvailability(amenityId: string, date: string): Promise<{
    amenity: Amenity;
    date: string;
    slots: { start: string; end: string; available: boolean }[];
  }> {
    return apiClient.get(`/tenant/amenities/${amenityId}/availability?date=${date}`);
  }

  async createReservation(data: {
    amenity_id: string;
    start_time: string;
    end_time: string;
    guests?: number;
    notes?: string;
  }): Promise<Reservation> {
    return apiClient.post('/tenant/reservations', data);
  }

  async getMyReservations(): Promise<Reservation[]> {
    return apiClient.get('/tenant/reservations');
  }

  async cancelReservation(id: string): Promise<void> {
    return apiClient.delete(`/tenant/reservations/${id}`);
  }

  // ============ PACKAGES ============

  async getPackages(): Promise<Package[]> {
    return apiClient.get('/tenant/packages');
  }

  async markPackagePickedUp(id: string, signature?: string): Promise<void> {
    return apiClient.post(`/tenant/packages/${id}/pickup`, { signature });
  }

  // ============ PROFILE ============

  async getProfile(): Promise<any> {
    return apiClient.get('/tenant/profile');
  }

  async updateProfile(updates: {
    phone?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    notification_preferences?: any;
  }): Promise<any> {
    return apiClient.patch('/tenant/profile', updates);
  }

  async addVehicle(data: {
    make: string;
    model: string;
    year: number;
    color: string;
    license_plate: string;
    state: string;
  }): Promise<any> {
    return apiClient.post('/tenant/vehicles', data);
  }

  async updateInsurance(data: {
    provider: string;
    policy_number: string;
    coverage_amount: number;
    start_date: string;
    end_date: string;
    document_id?: string;
  }): Promise<void> {
    return apiClient.post('/tenant/insurance', data);
  }

  // ============ COMMUNITY ============

  async getAnnouncements(): Promise<any[]> {
    return apiClient.get('/tenant/announcements');
  }

  async getEvents(): Promise<any[]> {
    return apiClient.get('/tenant/events');
  }

  async rsvpEvent(eventId: string, attending: boolean): Promise<void> {
    return apiClient.post(`/tenant/events/${eventId}/rsvp`, { attending });
  }
}

export const tenantApi = new TenantApi();
export default tenantApi;
