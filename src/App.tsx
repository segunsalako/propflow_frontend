// Main App Component - PropFlow V2 Enterprise
// src/App.tsx

import { Routes, Route, Navigate } from 'react-router-dom';
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Layout
import { Layout } from './components/layout/Layout';
import { ToastProvider } from './components/ui/Toast';

// Auth Pages
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';

// Core Pages
import { DashboardPage } from './features/dashboard/DashboardPage';
import { PropertiesPage } from './features/properties/PropertiesPage';
import { PropertyDetailPage } from './features/properties/PropertyDetailPage';
import { TenantsPage } from './features/tenants/TenantsPage';
import { TenantDetailPage } from './features/tenants/TenantDetailPage';
import { LeadsPage } from './features/leads/LeadsPage';
import { LeadDetailPage } from './features/leads/LeadDetailPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { UnitsPage } from './features/units/UnitsPage';
import { UnitDetailPage } from './features/units/UnitDetailPage';
import { LeasesPage } from './features/leases/LeasesPage';
import { LeaseDetailPage } from './features/leases/LeaseDetailPage';
import { MaintenancePage } from './features/maintenance/MaintenancePage';
import { WorkOrderDetailPage } from './features/maintenance/WorkOrderDetailPage';
import { WorkOrderDispatchPage } from './features/maintenance/WorkOrderDispatchPage';
import { PaymentsPage } from './features/payments/PaymentsPage';
import { TasksPage } from './features/tasks/TasksPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { TeamPage } from './features/team/TeamPage';

// Advanced Features
import { AccountingPage } from './features/accounting/AccountingPage';
import { MarketingPage } from './features/marketing/MarketingPage';
import { RentalApplicationPage } from './features/applications/RentalApplicationPage';
import { TenantPortalDashboard } from './features/portal/tenant/TenantPortalDashboard';
import { OwnerPortalDashboard } from './features/portal/owner/OwnerPortalDashboard';
import { AIAssistantPage } from './features/ai/AIAssistantPage';
import { DocumentSigningPage } from './features/documents/DocumentSigningPage';
import { CommunicationsPage } from './features/communications/CommunicationsPage';
import { BudgetsPage } from './features/budgets/BudgetsPage';
import { TenantScreeningPage } from './features/screening/TenantScreeningPage';
import { AmenityReservationsPage } from './features/amenities/AmenityReservationsPage';
import { IntegrationsHubPage } from './features/integrations/IntegrationsHubPage';
import { VendorsPage } from './features/vendors/VendorsPage';
import { InspectionsPage } from './features/inspections/InspectionsPage';

// Enterprise Operations
import { SecurityDepositsPage } from './features/deposits/SecurityDepositsPage';
import { RentIncreaseManagementPage } from './features/rent/RentIncreaseManagementPage';
import { KeyAccessManagementPage } from './features/access/KeyAccessManagementPage';
import { ParkingManagementPage } from './features/parking/ParkingManagementPage';
import { PetManagementPage } from './features/pets/PetManagementPage';
import { CompliancePage } from './features/compliance/CompliancePage';
import { LeaseRenewalPage } from './features/renewals/LeaseRenewalPage';
import { PartsInventoryPage } from './features/inventory/PartsInventoryPage';
import { OwnerStatementsPage } from './features/statements/OwnerStatementsPage';
import { FormsBuilderPage } from './features/forms/FormsBuilderPage';
import { LateFeesPage } from './features/latefees/LateFeesPage';
import { ApplianceTrackingPage } from './features/appliances/ApplianceTrackingPage';
import { FinancialAnalyticsPage } from './features/analytics/FinancialAnalyticsPage';
import { PreventiveMaintenancePage } from './features/preventive/PreventiveMaintenancePage';
import { DocumentTemplatesPage } from './features/templates/DocumentTemplatesPage';
import { CommunityEventsPage } from './features/community/CommunityEventsPage';
import { LeaseViolationsPage } from './features/violations/LeaseViolationsPage';
import { RUBSPage } from './features/rubs/RUBSPage';
import { MakeReadyPage } from './features/makeready/MakeReadyPage';
import { MoveInOutPage } from './features/moveio/MoveInOutPage';
import { InsuranceTrackingPage } from './features/insurance/InsuranceTrackingPage';
import { OwnerDistributionsPage } from './features/distributions/OwnerDistributionsPage';
import { UtilityBillingPage } from './features/utilities/UtilityBillingPage';
import { RentAnalysisPage } from './features/market/RentAnalysisPage';
import { AmenitiesPage } from './features/amenities/AmenitiesPage';
import { KeyTrackingPage } from './features/keys/KeyTrackingPage';

// React Query client
// const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: {
//       staleTime: 5 * 60 * 1000,
//       retry: 1,
//     },
//   },
// });

function App() {
  return (
    // <QueryClientProvider client={queryClient}>
      <ToastProvider>
        {/* <BrowserRouter> */}
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/apply/:propertyId" element={<RentalApplicationPage />} />

            {/* Portals */}
            <Route path="/tenant-portal/*" element={<TenantPortalDashboard />} />
            <Route path="/owner-portal/*" element={<OwnerPortalDashboard />} />

            {/* Protected routes */}
            <Route path="/" element={<Layout />}>
              <Route index element={<DashboardPage />} />
              
              {/* Properties & Units */}
              <Route path="properties" element={<PropertiesPage />} />
              <Route path="properties/:id" element={<PropertyDetailPage />} />
              <Route path="units" element={<UnitsPage />} />
              <Route path="units/:id" element={<UnitDetailPage />} />
              
              {/* Tenants & Leases */}
              <Route path="tenants" element={<TenantsPage />} />
              <Route path="tenants/:id" element={<TenantDetailPage />} />
              <Route path="leases" element={<LeasesPage />} />
              <Route path="leases/:id" element={<LeaseDetailPage />} />
              <Route path="renewals" element={<LeaseRenewalPage />} />
              <Route path="violations" element={<LeaseViolationsPage />} />
              
              {/* Leads & Applications */}
              <Route path="leads" element={<LeadsPage />} />
              <Route path="leads/:id" element={<LeadDetailPage />} />
              <Route path="applications" element={<RentalApplicationPage />} />
              <Route path="screening" element={<TenantScreeningPage />} />
              
              {/* Maintenance Operations */}
              <Route path="maintenance" element={<MaintenancePage />} />
              <Route path="maintenance/:id" element={<WorkOrderDetailPage />} />
              <Route path="dispatch" element={<WorkOrderDispatchPage />} />
              <Route path="preventive-maintenance" element={<PreventiveMaintenancePage />} />
              <Route path="make-ready" element={<MakeReadyPage />} />
              <Route path="vendors" element={<VendorsPage />} />
              <Route path="inspections" element={<InspectionsPage />} />
              <Route path="inventory" element={<PartsInventoryPage />} />
              <Route path="appliances" element={<ApplianceTrackingPage />} />
              
              {/* Financial */}
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="accounting" element={<AccountingPage />} />
              <Route path="budgets" element={<BudgetsPage />} />
              <Route path="late-fees" element={<LateFeesPage />} />
              <Route path="deposits" element={<SecurityDepositsPage />} />
              <Route path="rent-increases" element={<RentIncreaseManagementPage />} />
              <Route path="owner-statements" element={<OwnerStatementsPage />} />
              <Route path="distributions" element={<OwnerDistributionsPage />} />
              <Route path="analytics" element={<FinancialAnalyticsPage />} />
              <Route path="rubs" element={<RUBSPage />} />
              <Route path="utility-billing" element={<UtilityBillingPage />} />
              
              {/* Property Operations */}
              <Route path="move-io" element={<MoveInOutPage />} />
              <Route path="parking" element={<ParkingManagementPage />} />
              <Route path="pets" element={<PetManagementPage />} />
              <Route path="keys" element={<KeyAccessManagementPage />} />
              <Route path="key-tracking" element={<KeyTrackingPage />} />
              <Route path="amenities" element={<AmenitiesPage />} />
              <Route path="reservations" element={<AmenityReservationsPage />} />
              <Route path="insurance" element={<InsuranceTrackingPage />} />
              <Route path="compliance" element={<CompliancePage />} />
              
              {/* Communications & Documents */}
              <Route path="communications" element={<CommunicationsPage />} />
              <Route path="documents" element={<DocumentSigningPage />} />
              <Route path="templates" element={<DocumentTemplatesPage />} />
              <Route path="forms" element={<FormsBuilderPage />} />
              <Route path="community" element={<CommunityEventsPage />} />
              
              {/* Marketing & Analysis */}
              <Route path="marketing" element={<MarketingPage />} />
              <Route path="rent-analysis" element={<RentAnalysisPage />} />
              
              {/* AI & Integrations */}
              <Route path="ai-assistant" element={<AIAssistantPage />} />
              <Route path="integrations" element={<IntegrationsHubPage />} />
              
              {/* Core */}
              <Route path="tasks" element={<TasksPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="team" element={<TeamPage />} />
              <Route path="settings/*" element={<SettingsPage />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        {/* </BrowserRouter> */}
      </ToastProvider>
    
  )
}

export default App;
