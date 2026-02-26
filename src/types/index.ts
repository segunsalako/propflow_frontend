// Types for PropFlow
// src/types/index.ts

export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  phone?: string
  role: UserRole
  avatar_url?: string
  organization: Organization
}

export interface Organization {
  id: string
  name: string
  slug: string
  subscription_tier?: string
}

export type UserRole = 'owner' | 'admin' | 'property_manager' | 'leasing_agent' | 'maintenance_tech' | 'accounting' | 'viewer'

export interface Property {
  id: string
  name: string
  property_type: 'multifamily' | 'single_family' | 'commercial' | 'mixed_use'
  address_line1: string
  address_line2?: string
  city: string
  state: string
  zip: string
  year_built?: number
  total_units: number
  amenities: string[]
  is_active: boolean
  stats?: PropertyStats
  managers?: PropertyManager[]
}

export interface PropertyStats {
  total_units: number
  occupied_units: number
  vacant_units: number
  notice_units: number
  occupancy_rate: number
  avg_rent: number
  potential_rent: number
  current_revenue: number
  open_work_orders: number
}

export interface PropertyManager {
  id: string
  first_name: string
  last_name: string
  email: string
  role: string
  is_primary: boolean
}

export interface Unit {
  id: string
  property_id: string
  unit_number: string
  floor?: number
  building?: string
  unit_type: string
  bedrooms: number
  bathrooms: number
  sqft?: number
  market_rent?: number
  status: UnitStatus
  features: string[]
  amenities: string[]
  is_active: boolean
  property_name?: string
  tenant_name?: string
  tenant_email?: string
  current_rent?: number
  lease_start?: string
  lease_end?: string
}

export type UnitStatus = 'vacant' | 'occupied' | 'notice' | 'maintenance' | 'renovation' | 'model' | 'down'

export interface Tenant {
  id: string
  first_name: string
  last_name: string
  email?: string
  phone?: string
  current_unit_id?: string
  current_lease_id?: string
  balance: number
  autopay_enabled: boolean
  status: 'active' | 'inactive' | 'eviction'
  move_in_date?: string
  move_out_date?: string
  unit_number?: string
  property_name?: string
  lease_end_date?: string
  current_rent?: number
}

export interface Lease {
  id: string
  lease_number: string
  unit_id: string
  property_id: string
  tenant_id: string
  start_date: string
  end_date: string
  rent_amount: number
  security_deposit: number
  status: LeaseStatus
  unit_number?: string
  property_name?: string
  tenant_name?: string
  tenant_email?: string
}

export type LeaseStatus = 'draft' | 'pending_signature' | 'active' | 'expiring' | 'month_to_month' | 'expired' | 'terminated' | 'renewed'

export interface Lead {
  id: string
  first_name: string
  last_name: string
  email?: string
  phone?: string
  source: string
  stage: LeadStage
  interested_property_id?: string
  interested_unit_id?: string
  desired_bedrooms?: number
  desired_move_in?: string
  max_budget?: number
  score: number
  assigned_to?: string
  property_name?: string
  assigned_to_name?: string
  activities?: LeadActivity[]
}

export type LeadStage = 'new' | 'contacted' | 'qualified' | 'tour_scheduled' | 'toured' | 'applied' | 'approved' | 'denied' | 'leased' | 'lost'

export interface LeadActivity {
  id: string
  activity_type: string
  description: string
  performed_by_name?: string
  created_at: string
}

export interface WorkOrder {
  id: string
  work_order_number: string
  property_id: string
  unit_id?: string
  category: string
  priority: 'low' | 'normal' | 'high' | 'emergency'
  title: string
  description?: string
  status: WorkOrderStatus
  assigned_to?: string
  assigned_to_name?: string
  property_name?: string
  unit_number?: string
  created_at: string
}

export type WorkOrderStatus = 'open' | 'assigned' | 'in_progress' | 'pending_parts' | 'pending_vendor' | 'completed' | 'cancelled'

export interface Payment {
  id: string
  tenant_id: string
  amount: number
  payment_date: string
  payment_method: string
  payment_type: string
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded'
  reference_number?: string
  tenant_name?: string
  unit_number?: string
  property_name?: string
}

export interface Task {
  id: string
  title: string
  description?: string
  assigned_to?: string
  assigned_to_name?: string
  due_date?: string
  priority: 'low' | 'normal' | 'high' | 'urgent'
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  property_name?: string
  unit_number?: string
}

export interface DashboardData {
  portfolio: {
    properties: number
    total_units: number
    occupied_units: number
    vacant_units: number
    notice_units: number
    occupancy_rate: number
    potential_rent: number
  }
  financials: {
    collected_this_month: number
    outstanding_balance: number
    tenants_with_balance: number
  }
  operations: {
    active_leases: number
    expiring_leases: number
    open_work_orders: number
    emergency_work_orders: number
    active_leads: number
    pending_tasks: number
    overdue_tasks: number
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  expires_in: number
}
