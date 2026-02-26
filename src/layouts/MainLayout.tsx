// Main Layout Component
// src/layouts/MainLayout.tsx

import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Building,
  Users,
  FileText,
  Wrench,
  DollarSign,
  BarChart3,
  Settings,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  LogOut,
  User,
  HelpCircle,
  Zap,
  MessageSquare,
  Truck,
  Calendar,
  ClipboardList,
  Target,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from '../components/common';

interface NavItem {
  label: string;
  icon: React.ElementType;
  href?: string;
  children?: { label: string; href: string }[];
}

const navigation: NavItem[] = [
  { label: 'Dashboard', icon: Home, href: '/dashboard' },
  {
    label: 'Properties',
    icon: Building,
    children: [
      { label: 'All Properties', href: '/properties' },
      { label: 'Units', href: '/units' },
      { label: 'Amenities', href: '/amenities' },
      { label: 'Vacancy', href: '/vacancy' }
    ]
  },
  {
    label: 'Tenants',
    icon: Users,
    children: [
      { label: 'All Tenants', href: '/tenants' },
      { label: 'Applications', href: '/applications' },
      { label: 'Screening', href: '/screening' },
      { label: 'Move In/Out', href: '/move-in-out' }
    ]
  },
  {
    label: 'Leases',
    icon: FileText,
    children: [
      { label: 'All Leases', href: '/leases' },
      { label: 'Renewals', href: '/renewals' },
      { label: 'Templates', href: '/templates' },
      { label: 'Violations', href: '/violations' }
    ]
  },
  {
    label: 'Maintenance',
    icon: Wrench,
    children: [
      { label: 'Work Orders', href: '/maintenance' },
      { label: 'Dispatch', href: '/dispatch' },
      { label: 'Preventive', href: '/preventive-maintenance' },
      { label: 'Inspections', href: '/inspections' },
      { label: 'Make Ready', href: '/make-ready' }
    ]
  },
  {
    label: 'Vendors',
    icon: Truck,
    children: [
      { label: 'All Vendors', href: '/vendors' },
      { label: 'Dashboard', href: '/vendors/dashboard' }
    ]
  },
  {
    label: 'Financial',
    icon: DollarSign,
    children: [
      { label: 'Payments', href: '/payments' },
      { label: 'Accounting', href: '/accounting' },
      { label: 'Budgets', href: '/budgets' },
      { label: 'Late Fees', href: '/late-fees' },
      { label: 'Deposits', href: '/deposits' },
      { label: 'Utilities', href: '/utilities' },
      { label: 'Distributions', href: '/distributions' }
    ]
  },
  {
    label: 'CRM',
    icon: Target,
    children: [
      { label: 'Pipeline', href: '/crm' },
      { label: 'Leads', href: '/leads' },
      { label: 'Marketing', href: '/marketing' }
    ]
  },
  {
    label: 'Communications',
    icon: MessageSquare,
    href: '/communications'
  },
  {
    label: 'Reports',
    icon: BarChart3,
    children: [
      { label: 'Dashboard', href: '/reports' },
      { label: 'Analytics', href: '/analytics' }
    ]
  },
  {
    label: 'AI Assistant',
    icon: Zap,
    children: [
      { label: 'Chat', href: '/ai-assistant' },
      { label: 'Command Center', href: '/ai-command' }
    ]
  }
];

export const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev =>
      prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label]
    );
  };

  const isActive = (href: string) => location.pathname === href;
  const isChildActive = (children?: { href: string }[]) =>
    children?.some(child => location.pathname === child.href);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.label);
    const active = item.href ? isActive(item.href) : isChildActive(item.children);

    if (hasChildren) {
      return (
        <div key={item.label}>
          <button
            onClick={() => toggleExpanded(item.label)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition ${
              active
                ? 'bg-violet-50 text-violet-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon size={20} />
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </div>
            {sidebarOpen && (
              <ChevronDown
                size={16}
                className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              />
            )}
          </button>
          {sidebarOpen && isExpanded && (
            <div className="ml-8 mt-1 space-y-1">
              {item.children?.map(child => (
                <Link
                  key={child.href}
                  to={child.href}
                  className={`block px-3 py-2 rounded-lg text-sm transition ${
                    isActive(child.href)
                      ? 'bg-violet-100 text-violet-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.label}
        to={item.href!}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
          active
            ? 'bg-violet-50 text-violet-700'
            : 'text-gray-600 hover:bg-gray-100'
        }`}
      >
        <Icon size={20} />
        {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between">
        <button onClick={() => setMobileMenuOpen(true)}>
          <Menu size={24} className="text-gray-600" />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <Building className="text-white" size={18} />
          </div>
          <span className="font-bold text-gray-900">PropFlow</span>
        </Link>
        <button className="relative">
          <Bell size={24} className="text-gray-600" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            3
          </span>
        </button>
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white">
            <div className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
                  <Building className="text-white" size={18} />
                </div>
                <span className="font-bold text-gray-900">PropFlow</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X size={24} className="text-gray-600" />
              </button>
            </div>
            <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-80px)]">
              {navigation.map(renderNavItem)}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 bottom-0 bg-white border-r z-30 transition-all ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Logo */}
        <div className="h-16 border-b flex items-center justify-between px-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Building className="text-white" size={22} />
            </div>
            {sidebarOpen && (
              <span className="font-bold text-xl text-gray-900">PropFlow</span>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-gray-100 rounded-lg"
          >
            <ChevronRight
              size={20}
              className={`text-gray-400 transition-transform ${
                sidebarOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-64px)]">
          {navigation.map(renderNavItem)}

          {/* Settings at bottom */}
          <div className="pt-4 mt-4 border-t">
            <Link
              to="/settings"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                isActive('/settings')
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Settings size={20} />
              {sidebarOpen && <span className="text-sm font-medium">Settings</span>}
            </Link>
            <Link
              to="/team"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                isActive('/team')
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Users size={20} />
              {sidebarOpen && <span className="text-sm font-medium">Team</span>}
            </Link>
            <Link
              to="/integrations"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                isActive('/integrations')
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Briefcase size={20} />
              {sidebarOpen && <span className="text-sm font-medium">Integrations</span>}
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className={`lg:${sidebarOpen ? 'ml-64' : 'ml-20'} transition-all`}>
        {/* Top Header */}
        <header className="hidden lg:flex h-16 bg-white border-b items-center justify-between px-6">
          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search properties, tenants, work orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg border-0 focus:ring-2 focus:ring-violet-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg">
              <Bell size={20} className="text-gray-600" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>

            {/* Help */}
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <HelpCircle size={20} className="text-gray-600" />
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg"
              >
                <Avatar name={user?.name} size="sm" />
                <div className="text-left hidden xl:block">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
                </div>
                <ChevronDown size={16} className="text-gray-400" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border z-50">
                    <div className="p-4 border-b">
                      <p className="font-medium text-gray-900">{user?.name}</p>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                    </div>
                    <div className="p-2">
                      <Link
                        to="/settings"
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User size={16} />
                        Profile Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-[calc(100vh-64px)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
