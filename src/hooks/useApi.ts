// React Query Hooks
// src/hooks/useApi.ts

import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import {
  propertiesApi,
  unitsApi,
  tenantsApi,
  leasesApi,
  paymentsApi,
  leadsApi,
  workOrdersApi,
  tasksApi,
  teamApi,
  dashboardApi,
  reportsApi,
} from '../api/endpoints';
import type { Property, Unit, Tenant, Lease, Payment, Lead, WorkOrder, Task, User } from '../types';

// Query Keys
export const queryKeys = {
  // Properties
  properties: ['properties'] as const,
  property: (id: string) => ['properties', id] as const,
  propertyStats: (id: string) => ['properties', id, 'stats'] as const,

  // Units
  units: ['units'] as const,
  unit: (id: string) => ['units', id] as const,
  vacantUnits: ['units', 'vacant'] as const,

  // Tenants
  tenants: ['tenants'] as const,
  tenant: (id: string) => ['tenants', id] as const,
  tenantLedger: (id: string) => ['tenants', id, 'ledger'] as const,
  overdueTenants: ['tenants', 'overdue'] as const,

  // Leases
  leases: ['leases'] as const,
  lease: (id: string) => ['leases', id] as const,
  expiringLeases: ['leases', 'expiring'] as const,

  // Payments
  payments: ['payments'] as const,
  payment: (id: string) => ['payments', id] as const,
  paymentStats: ['payments', 'stats'] as const,

  // Leads
  leads: ['leads'] as const,
  lead: (id: string) => ['leads', id] as const,
  leadsPipeline: ['leads', 'pipeline'] as const,

  // Work Orders
  workOrders: ['workOrders'] as const,
  workOrder: (id: string) => ['workOrders', id] as const,
  workOrderStats: ['workOrders', 'stats'] as const,

  // Tasks
  tasks: ['tasks'] as const,
  task: (id: string) => ['tasks', id] as const,
  myTasks: ['tasks', 'my'] as const,

  // Team
  team: ['team'] as const,
  teamMember: (id: string) => ['team', id] as const,

  // Dashboard
  dashboard: ['dashboard'] as const,
  dashboardCharts: ['dashboard', 'charts'] as const,

  // Reports
  rentRoll: ['reports', 'rent-roll'] as const,
  collections: ['reports', 'collections'] as const,
  occupancy: ['reports', 'occupancy'] as const,
};

// ==================== Properties ====================

export function useProperties(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.properties, params],
    queryFn: () => propertiesApi.getAll(params),
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: queryKeys.property(id),
    queryFn: () => propertiesApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Property>) => propertiesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Property> }) =>
      propertiesApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties });
      queryClient.invalidateQueries({ queryKey: queryKeys.property(id) });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertiesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties });
    },
  });
}

// ==================== Units ====================

export function useUnits(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.units, params],
    queryFn: () => unitsApi.getAll(params),
  });
}

export function useUnit(id: string) {
  return useQuery({
    queryKey: queryKeys.unit(id),
    queryFn: () => unitsApi.getById(id),
    enabled: !!id,
  });
}

export function useVacantUnits() {
  return useQuery({
    queryKey: queryKeys.vacantUnits,
    queryFn: () => unitsApi.getVacant(),
  });
}

export function useCreateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Unit>) => unitsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.units });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties });
    },
  });
}

export function useUpdateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Unit> }) =>
      unitsApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.units });
      queryClient.invalidateQueries({ queryKey: queryKeys.unit(id) });
    },
  });
}

// ==================== Tenants ====================

export function useTenants(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.tenants, params],
    queryFn: () => tenantsApi.getAll(params),
  });
}

export function useTenant(id: string) {
  return useQuery({
    queryKey: queryKeys.tenant(id),
    queryFn: () => tenantsApi.getById(id),
    enabled: !!id,
  });
}

export function useTenantLedger(id: string) {
  return useQuery({
    queryKey: queryKeys.tenantLedger(id),
    queryFn: () => tenantsApi.getLedger(id),
    enabled: !!id,
  });
}

export function useOverdueTenants() {
  return useQuery({
    queryKey: queryKeys.overdueTenants,
    queryFn: () => tenantsApi.getOverdue(),
  });
}

export function useCreateTenant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Tenant>) => tenantsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants });
    },
  });
}

export function useUpdateTenant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Tenant> }) =>
      tenantsApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenant(id) });
    },
  });
}

// ==================== Leases ====================

export function useLeases(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.leases, params],
    queryFn: () => leasesApi.getAll(params),
  });
}

export function useLease(id: string) {
  return useQuery({
    queryKey: queryKeys.lease(id),
    queryFn: () => leasesApi.getById(id),
    enabled: !!id,
  });
}

export function useExpiringLeases(days = 60) {
  return useQuery({
    queryKey: [...queryKeys.expiringLeases, days],
    queryFn: () => leasesApi.getExpiring(days),
  });
}

export function useCreateLease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Lease>) => leasesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leases });
      queryClient.invalidateQueries({ queryKey: queryKeys.units });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants });
    },
  });
}

export function useActivateLease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => leasesApi.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leases });
      queryClient.invalidateQueries({ queryKey: queryKeys.units });
    },
  });
}

export function useRenewLease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => leasesApi.renew(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leases });
    },
  });
}

export function useTerminateLease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => leasesApi.terminate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leases });
      queryClient.invalidateQueries({ queryKey: queryKeys.units });
    },
  });
}

// ==================== Payments ====================

export function usePayments(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.payments, params],
    queryFn: () => paymentsApi.getAll(params),
  });
}

export function usePaymentStats() {
  return useQuery({
    queryKey: queryKeys.paymentStats,
    queryFn: () => paymentsApi.getStats(),
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Payment>) => paymentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payments });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

// ==================== Leads ====================

export function useLeads(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.leads, params],
    queryFn: () => leadsApi.getAll(params),
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: queryKeys.lead(id),
    queryFn: () => leadsApi.getById(id),
    enabled: !!id,
  });
}

export function useLeadsPipeline() {
  return useQuery({
    queryKey: queryKeys.leadsPipeline,
    queryFn: () => leadsApi.getPipeline(),
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Lead>) => leadsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads });
    },
  });
}

export function useUpdateLeadStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) =>
      leadsApi.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads });
    },
  });
}

export function useConvertLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => leadsApi.convert(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants });
      queryClient.invalidateQueries({ queryKey: queryKeys.leases });
    },
  });
}

// ==================== Work Orders ====================

export function useWorkOrders(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.workOrders, params],
    queryFn: () => workOrdersApi.getAll(params),
  });
}

export function useWorkOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.workOrder(id),
    queryFn: () => workOrdersApi.getById(id),
    enabled: !!id,
  });
}

export function useWorkOrderStats() {
  return useQuery({
    queryKey: queryKeys.workOrderStats,
    queryFn: () => workOrdersApi.getStats(),
  });
}

export function useCreateWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<WorkOrder>) => workOrdersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workOrders });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useAssignWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) =>
      workOrdersApi.assign(id, userId),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workOrders });
      queryClient.invalidateQueries({ queryKey: queryKeys.workOrder(id) });
    },
  });
}

export function useCompleteWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      workOrdersApi.complete(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workOrders });
      queryClient.invalidateQueries({ queryKey: queryKeys.workOrder(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

// ==================== Tasks ====================

export function useTasks(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.tasks, params],
    queryFn: () => tasksApi.getAll(params),
  });
}

export function useMyTasks() {
  return useQuery({
    queryKey: queryKeys.myTasks,
    queryFn: () => tasksApi.getMyTasks(),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Task>) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
  });
}

export function useCompleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.complete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

// ==================== Team ====================

export function useTeam(params?: Record<string, any>) {
  return useQuery({
    queryKey: [...queryKeys.team, params],
    queryFn: () => teamApi.getAll(params),
  });
}

export function useInviteTeamMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { email: string; role: string; property_ids?: string[] }) =>
      teamApi.invite(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team });
    },
  });
}

export function useUpdateTeamMemberRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      teamApi.updateRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team });
    },
  });
}

// ==================== Dashboard ====================

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => dashboardApi.getSummary(),
    refetchInterval: 60000, // Refetch every minute
  });
}

export function useDashboardCharts() {
  return useQuery({
    queryKey: queryKeys.dashboardCharts,
    queryFn: () => dashboardApi.getCharts(),
  });
}

// ==================== Reports ====================

export function useRentRollReport(params?: { property_id?: string }) {
  return useQuery({
    queryKey: [...queryKeys.rentRoll, params],
    queryFn: () => reportsApi.getRentRoll(params),
  });
}

export function useCollectionsReport(params?: { start_date?: string; end_date?: string }) {
  return useQuery({
    queryKey: [...queryKeys.collections, params],
    queryFn: () => reportsApi.getCollections(params),
  });
}

export function useOccupancyReport(params?: { property_id?: string }) {
  return useQuery({
    queryKey: [...queryKeys.occupancy, params],
    queryFn: () => reportsApi.getOccupancy(params),
  });
}
