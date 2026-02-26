// App Router Configuration
// src/router/AppRouter.tsx

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import MainLayout from '../layouts/MainLayout';
import TenantLayout from '../layouts/TenantLayout';
import OwnerLayout from '../layouts/OwnerLayout';
import VendorLayout from '../layouts/VendorLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Lazy load pages for code splitting
// Auth
const LoginPage = lazy(() => import('../features/auth/LoginPage'));
const RegisterPage = lazy(() => import('../features/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../features/auth/ForgotPasswordPage'));

// Dashboard
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'));

// Properties & Units
const PropertiesPage = lazy(() => import('../features/properties/PropertiesPage'));
const PropertyDetailPage = lazy(() => import('../features/properties/PropertyDetailPage'));
const UnitsPage = lazy(() => import('../features/units/UnitsPage'));
const UnitDetailPage = lazy(() => import('../features/units/UnitDetailPage'));

// Tenants
const TenantsPage = lazy(() => import('../features/tenants/TenantsPage'));
const TenantDetailPage = lazy(() => import('../features/tenants/TenantDetailPage'));

// Leases
const LeasesPage = lazy(() => import('../features/leases/LeasesPage'));
const LeaseDetailPage = lazy(() => import('../features/leases/LeaseDetailPage'));
const LeaseRenewalPage = lazy(() => import('../features/renewals/LeaseRenewalPage'));

// Maintenance
const MaintenancePage = lazy(() => import('../features/maintenance/MaintenancePage'));
const WorkOrderDetailPage = lazy(() => import('../features/maintenance/WorkOrderDetailPage'));
const WorkOrderDispatchPage = lazy(() => import('../features/maintenance/WorkOrderDispatchPage'));
const PreventiveMaintenancePage = lazy(() => import('../features/preventive/PreventiveMaintenancePage'));
const MaintenanceSLAPage = lazy(() => import('../features/sla/MaintenanceSLAPage'));

// Vendors
const VendorsPage = lazy(() => import('../features/vendors/VendorsPage'));
const VendorsDashboard = lazy(() => import('../features/vendors/VendorsDashboard'));

// Financial
const PaymentsPage = lazy(() => import('../features/payments/PaymentsPage'));
const AccountingDashboard = lazy(() => import('../features/accounting/AccountingDashboard'));
const AccountingPage = lazy(() => import('../features/accounting/AccountingPage'));
const BudgetsPage = lazy(() => import('../features/budgets/BudgetsPage'));
const LateFeesPage = lazy(() => import('../features/latefees/LateFeesPage'));

// CRM & Leads
const CRMPage = lazy(() => import('../features/crm/CRMPage'));
const LeadsPage = lazy(() => import('../features/leads/LeadsPage'));
const LeadDetailPage = lazy(() => import('../features/leads/LeadDetailPage'));

// Applications
const ApplicationsDashboard = lazy(() => import('../features/applications/ApplicationsDashboard'));
const RentalApplicationPage = lazy(() => import('../features/applications/RentalApplicationPage'));
const TenantScreeningPage = lazy(() => import('../features/screening/TenantScreeningPage'));

// Communications
const CommunicationsPage = lazy(() => import('../features/communications/CommunicationsPage'));
const CommunicationsDashboard = lazy(() => import('../features/communications/CommunicationsDashboard'));

// Reports
const ReportsDashboard = lazy(() => import('../features/reports/ReportsDashboard'));
const ReportingDashboard = lazy(() => import('../features/reports/ReportingDashboard'));
const FinancialAnalyticsPage = lazy(() => import('../features/analytics/FinancialAnalyticsPage'));

// Documents
const DocumentTemplatesPage = lazy(() => import('../features/templates/DocumentTemplatesPage'));
const DocumentSigningPage = lazy(() => import('../features/documents/DocumentSigningPage'));

// Owner Features
const OwnerDistributionsPage = lazy(() => import('../features/distributions/OwnerDistributionsPage'));
const OwnerStatementsPage = lazy(() => import('../features/statements/OwnerStatementsPage'));

// Utilities
const UtilityBillingPage = lazy(() => import('../features/utilities/UtilityBillingPage'));
const UtilityBillingDashboard = lazy(() => import('../features/utilities/UtilityBillingDashboard'));
const RUBSPage = lazy(() => import('../features/rubs/RUBSPage'));

// Operations
const InspectionsPage = lazy(() => import('../features/inspections/InspectionsPage'));
const InspectionsDashboard = lazy(() => import('../features/inspections/InspectionsDashboard'));
const MakeReadyPage = lazy(() => import('../features/makeready/MakeReadyPage'));
const MoveInOutPage = lazy(() => import('../features/moveio/MoveInOutPage'));
const VacancyTrackingPage = lazy(() => import('../features/vacancy/VacancyTrackingPage'));

// Compliance
const CompliancePage = lazy(() => import('../features/compliance/CompliancePage'));
const InsuranceTrackingPage = lazy(() => import('../features/insurance/InsuranceTrackingPage'));
const LeaseViolationsPage = lazy(() => import('../features/violations/LeaseViolationsPage'));

// Community
const AmenitiesPage = lazy(() => import('../features/amenities/AmenitiesPage'));
const AmenityReservationsPage = lazy(() => import('../features/amenities/AmenityReservationsPage'));
const CommunityEventsPage = lazy(() => import('../features/community/CommunityEventsPage'));
const PetManagementPage = lazy(() => import('../features/pets/PetManagementPage'));
const ParkingManagementPage = lazy(() => import('../features/parking/ParkingManagementPage'));

// Settings
const SettingsPage = lazy(() => import('../features/settings/SettingsPage'));
const TeamPage = lazy(() => import('../features/team/TeamPage'));
const IntegrationsHubPage = lazy(() => import('../features/integrations/IntegrationsHubPage'));

// AI Features
const AIAssistantPage = lazy(() => import('../features/ai/AIAssistantPage'));
const AICommandCenter = lazy(() => import('../features/ai/AICommandCenter'));

// Tenant Portal
const TenantDashboard = lazy(() => import('../features/tenant-portal/TenantDashboard'));
const TenantPayments = lazy(() => import('../features/tenant-portal/TenantPayments'));
const TenantMaintenance = lazy(() => import('../features/tenant-portal/TenantMaintenance'));

// Owner Portal
const OwnerDashboard = lazy(() => import('../features/owner-portal/OwnerDashboard'));
const OwnerPortal = lazy(() => import('../features/portals/OwnerPortal'));

// Other
const TasksPage = lazy(() => import('../features/tasks/TasksPage'));
const FormsBuilderPage = lazy(() => import('../features/forms/FormsBuilderPage'));
const MarketingDashboard = lazy(() => import('../features/marketing/MarketingDashboard'));
const MarketingPage = lazy(() => import('../features/marketing/MarketingPage'));
const RentAnalysisPage = lazy(() => import('../features/market/RentAnalysisPage'));
const RentIncreaseManagementPage = lazy(() => import('../features/rent/RentIncreaseManagementPage'));
const SecurityDepositsPage = lazy(() => import('../features/deposits/SecurityDepositsPage'));
const TaxFormsPage = lazy(() => import('../features/tax/TaxFormsPage'));
const ReferralProgramPage = lazy(() => import('../features/referrals/ReferralProgramPage'));
const SmartHomeControlPanel = lazy(() => import('../features/smartHome/SmartHomeControlPanel'));
const KeyTrackingPage = lazy(() => import('../features/keys/KeyTrackingPage'));
const KeyAccessManagementPage = lazy(() => import('../features/access/KeyAccessManagementPage'));
const ApplianceTrackingPage = lazy(() => import('../features/appliances/ApplianceTrackingPage'));
const PartsInventoryPage = lazy(() => import('../features/inventory/PartsInventoryPage'));

// Protected Route Component
const ProtectedRoute: React.FC<{
  allowedRoles?: string[];
}> = ({ allowedRoles }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

// Public Route (redirect if authenticated)
const PublicRoute: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (user) {
    // Redirect based on role
    switch (user.role) {
      case 'tenant':
        return <Navigate to="/tenant" replace />;
      case 'owner':
        return <Navigate to="/owner" replace />;
      case 'vendor':
        return <Navigate to="/vendor" replace />;
      default:
        return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
};

// Suspense Wrapper
const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense fallback={<LoadingSpinner fullScreen />}>
    {children}
  </Suspense>
);

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<SuspenseWrapper><LoginPage /></SuspenseWrapper>} />
          <Route path="/register" element={<SuspenseWrapper><RegisterPage /></SuspenseWrapper>} />
          <Route path="/forgot-password" element={<SuspenseWrapper><ForgotPasswordPage /></SuspenseWrapper>} />
        </Route>

        {/* Property Manager / Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'property_manager', 'staff']} />}>
          <Route element={<MainLayout />}>
            {/* Dashboard */}
            <Route path="/dashboard" element={<SuspenseWrapper><DashboardPage /></SuspenseWrapper>} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Properties */}
            <Route path="/properties" element={<SuspenseWrapper><PropertiesPage /></SuspenseWrapper>} />
            <Route path="/properties/:id" element={<SuspenseWrapper><PropertyDetailPage /></SuspenseWrapper>} />
            
            {/* Units */}
            <Route path="/units" element={<SuspenseWrapper><UnitsPage /></SuspenseWrapper>} />
            <Route path="/units/:id" element={<SuspenseWrapper><UnitDetailPage /></SuspenseWrapper>} />

            {/* Tenants */}
            <Route path="/tenants" element={<SuspenseWrapper><TenantsPage /></SuspenseWrapper>} />
            <Route path="/tenants/:id" element={<SuspenseWrapper><TenantDetailPage /></SuspenseWrapper>} />

            {/* Leases */}
            <Route path="/leases" element={<SuspenseWrapper><LeasesPage /></SuspenseWrapper>} />
            <Route path="/leases/:id" element={<SuspenseWrapper><LeaseDetailPage /></SuspenseWrapper>} />
            <Route path="/renewals" element={<SuspenseWrapper><LeaseRenewalPage /></SuspenseWrapper>} />

            {/* Maintenance */}
            <Route path="/maintenance" element={<SuspenseWrapper><MaintenancePage /></SuspenseWrapper>} />
            <Route path="/maintenance/:id" element={<SuspenseWrapper><WorkOrderDetailPage /></SuspenseWrapper>} />
            <Route path="/dispatch" element={<SuspenseWrapper><WorkOrderDispatchPage /></SuspenseWrapper>} />
            <Route path="/preventive-maintenance" element={<SuspenseWrapper><PreventiveMaintenancePage /></SuspenseWrapper>} />
            <Route path="/maintenance-sla" element={<SuspenseWrapper><MaintenanceSLAPage /></SuspenseWrapper>} />

            {/* Vendors */}
            <Route path="/vendors" element={<SuspenseWrapper><VendorsPage /></SuspenseWrapper>} />
            <Route path="/vendors/dashboard" element={<SuspenseWrapper><VendorsDashboard /></SuspenseWrapper>} />

            {/* Financial */}
            <Route path="/payments" element={<SuspenseWrapper><PaymentsPage /></SuspenseWrapper>} />
            <Route path="/accounting" element={<SuspenseWrapper><AccountingPage /></SuspenseWrapper>} />
            <Route path="/accounting/dashboard" element={<SuspenseWrapper><AccountingDashboard /></SuspenseWrapper>} />
            <Route path="/budgets" element={<SuspenseWrapper><BudgetsPage /></SuspenseWrapper>} />
            <Route path="/late-fees" element={<SuspenseWrapper><LateFeesPage /></SuspenseWrapper>} />
            <Route path="/deposits" element={<SuspenseWrapper><SecurityDepositsPage /></SuspenseWrapper>} />

            {/* CRM & Leads */}
            <Route path="/crm" element={<SuspenseWrapper><CRMPage /></SuspenseWrapper>} />
            <Route path="/leads" element={<SuspenseWrapper><LeadsPage /></SuspenseWrapper>} />
            <Route path="/leads/:id" element={<SuspenseWrapper><LeadDetailPage /></SuspenseWrapper>} />

            {/* Applications */}
            <Route path="/applications" element={<SuspenseWrapper><ApplicationsDashboard /></SuspenseWrapper>} />
            <Route path="/applications/:id" element={<SuspenseWrapper><RentalApplicationPage /></SuspenseWrapper>} />
            <Route path="/screening" element={<SuspenseWrapper><TenantScreeningPage /></SuspenseWrapper>} />

            {/* Communications */}
            <Route path="/communications" element={<SuspenseWrapper><CommunicationsPage /></SuspenseWrapper>} />
            <Route path="/communications/dashboard" element={<SuspenseWrapper><CommunicationsDashboard /></SuspenseWrapper>} />

            {/* Reports & Analytics */}
            <Route path="/reports" element={<SuspenseWrapper><ReportsDashboard /></SuspenseWrapper>} />
            <Route path="/reports/dashboard" element={<SuspenseWrapper><ReportingDashboard /></SuspenseWrapper>} />
            <Route path="/analytics" element={<SuspenseWrapper><FinancialAnalyticsPage /></SuspenseWrapper>} />

            {/* Documents */}
            <Route path="/templates" element={<SuspenseWrapper><DocumentTemplatesPage /></SuspenseWrapper>} />
            <Route path="/documents/signing" element={<SuspenseWrapper><DocumentSigningPage /></SuspenseWrapper>} />

            {/* Owner Management */}
            <Route path="/distributions" element={<SuspenseWrapper><OwnerDistributionsPage /></SuspenseWrapper>} />
            <Route path="/statements" element={<SuspenseWrapper><OwnerStatementsPage /></SuspenseWrapper>} />

            {/* Utilities */}
            <Route path="/utilities" element={<SuspenseWrapper><UtilityBillingPage /></SuspenseWrapper>} />
            <Route path="/utilities/dashboard" element={<SuspenseWrapper><UtilityBillingDashboard /></SuspenseWrapper>} />
            <Route path="/rubs" element={<SuspenseWrapper><RUBSPage /></SuspenseWrapper>} />

            {/* Operations */}
            <Route path="/inspections" element={<SuspenseWrapper><InspectionsPage /></SuspenseWrapper>} />
            <Route path="/inspections/dashboard" element={<SuspenseWrapper><InspectionsDashboard /></SuspenseWrapper>} />
            <Route path="/make-ready" element={<SuspenseWrapper><MakeReadyPage /></SuspenseWrapper>} />
            <Route path="/move-in-out" element={<SuspenseWrapper><MoveInOutPage /></SuspenseWrapper>} />
            <Route path="/vacancy" element={<SuspenseWrapper><VacancyTrackingPage /></SuspenseWrapper>} />

            {/* Compliance */}
            <Route path="/compliance" element={<SuspenseWrapper><CompliancePage /></SuspenseWrapper>} />
            <Route path="/insurance" element={<SuspenseWrapper><InsuranceTrackingPage /></SuspenseWrapper>} />
            <Route path="/violations" element={<SuspenseWrapper><LeaseViolationsPage /></SuspenseWrapper>} />

            {/* Community */}
            <Route path="/amenities" element={<SuspenseWrapper><AmenitiesPage /></SuspenseWrapper>} />
            <Route path="/reservations" element={<SuspenseWrapper><AmenityReservationsPage /></SuspenseWrapper>} />
            <Route path="/events" element={<SuspenseWrapper><CommunityEventsPage /></SuspenseWrapper>} />
            <Route path="/pets" element={<SuspenseWrapper><PetManagementPage /></SuspenseWrapper>} />
            <Route path="/parking" element={<SuspenseWrapper><ParkingManagementPage /></SuspenseWrapper>} />

            {/* Marketing */}
            <Route path="/marketing" element={<SuspenseWrapper><MarketingPage /></SuspenseWrapper>} />
            <Route path="/marketing/dashboard" element={<SuspenseWrapper><MarketingDashboard /></SuspenseWrapper>} />
            <Route path="/rent-analysis" element={<SuspenseWrapper><RentAnalysisPage /></SuspenseWrapper>} />
            <Route path="/rent-increases" element={<SuspenseWrapper><RentIncreaseManagementPage /></SuspenseWrapper>} />
            <Route path="/referrals" element={<SuspenseWrapper><ReferralProgramPage /></SuspenseWrapper>} />

            {/* AI */}
            <Route path="/ai-assistant" element={<SuspenseWrapper><AIAssistantPage /></SuspenseWrapper>} />
            <Route path="/ai-command" element={<SuspenseWrapper><AICommandCenter /></SuspenseWrapper>} />

            {/* Other */}
            <Route path="/tasks" element={<SuspenseWrapper><TasksPage /></SuspenseWrapper>} />
            <Route path="/forms" element={<SuspenseWrapper><FormsBuilderPage /></SuspenseWrapper>} />
            <Route path="/tax" element={<SuspenseWrapper><TaxFormsPage /></SuspenseWrapper>} />
            <Route path="/smart-home" element={<SuspenseWrapper><SmartHomeControlPanel /></SuspenseWrapper>} />
            <Route path="/keys" element={<SuspenseWrapper><KeyTrackingPage /></SuspenseWrapper>} />
            <Route path="/access" element={<SuspenseWrapper><KeyAccessManagementPage /></SuspenseWrapper>} />
            <Route path="/appliances" element={<SuspenseWrapper><ApplianceTrackingPage /></SuspenseWrapper>} />
            <Route path="/inventory" element={<SuspenseWrapper><PartsInventoryPage /></SuspenseWrapper>} />

            {/* Settings */}
            <Route path="/settings" element={<SuspenseWrapper><SettingsPage /></SuspenseWrapper>} />
            <Route path="/team" element={<SuspenseWrapper><TeamPage /></SuspenseWrapper>} />
            <Route path="/integrations" element={<SuspenseWrapper><IntegrationsHubPage /></SuspenseWrapper>} />
          </Route>
        </Route>

        {/* Tenant Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={['tenant']} />}>
          <Route element={<TenantLayout />}>
            <Route path="/tenant" element={<SuspenseWrapper><TenantDashboard /></SuspenseWrapper>} />
            <Route path="/tenant/payments" element={<SuspenseWrapper><TenantPayments /></SuspenseWrapper>} />
            <Route path="/tenant/maintenance" element={<SuspenseWrapper><TenantMaintenance /></SuspenseWrapper>} />
            {/* Add more tenant routes as needed */}
          </Route>
        </Route>

        {/* Owner Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
          <Route element={<OwnerLayout />}>
            <Route path="/owner" element={<SuspenseWrapper><OwnerDashboard /></SuspenseWrapper>} />
            <Route path="/owner/portal" element={<SuspenseWrapper><OwnerPortal /></SuspenseWrapper>} />
            {/* Add more owner routes as needed */}
          </Route>
        </Route>

        {/* Vendor Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={['vendor']} />}>
          <Route element={<VendorLayout />}>
            {/* Add vendor routes */}
          </Route>
        </Route>

        {/* Error Routes */}
        <Route path="/unauthorized" element={<div>Unauthorized Access</div>} />
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
