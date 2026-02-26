// Owner Layout Component
// src/layouts/OwnerLayout.tsx

import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Building,
  DollarSign,
  FileText,
  BarChart3,
  MessageSquare,
  Settings,
  Menu,
  X,
  Bell,
  LogOut,
  User,
  ChevronDown,
  HelpCircle,
  CheckSquare,
  Wrench,
  TrendingUp,
  Download
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from '../components/common';

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  badge?: number;
}

const navigation: NavItem[] = [
  { label: 'Dashboard', icon: Home, href: '/owner' },
  { label: 'Properties', icon: Building, href: '/owner/properties' },
  { label: 'Financial', icon: DollarSign, href: '/owner/financial' },
  { label: 'Reports', icon: BarChart3, href: '/owner/reports' },
  { label: 'Statements', icon: FileText, href: '/owner/statements' },
  { label: 'Approvals', icon: CheckSquare, href: '/owner/approvals' },
  { label: 'Maintenance', icon: Wrench, href: '/owner/maintenance' },
  { label: 'Messages', icon: MessageSquare, href: '/owner/messages' }
];

export const OwnerLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isActive = (href: string) => location.pathname === href;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>

            {/* Logo */}
            <Link to="/owner" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Building className="text-white" size={22} />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-xl text-gray-900">PropFlow</span>
                <span className="ml-2 text-sm text-gray-500">Owner Portal</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navigation.slice(0, 6).map(item => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive(item.href)
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-3">
              {/* Download Statement Quick Action */}
              <button className="hidden md:flex items-center gap-2 px-3 py-2 text-sm font-medium text-violet-600 bg-violet-50 hover:bg-violet-100 rounded-lg transition">
                <Download size={18} />
                Download Statement
              </button>

              {/* Notifications */}
              <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                <Bell size={20} className="text-gray-600" />
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  1
                </span>
              </button>

              {/* Help */}
              <button className="hidden sm:block p-2 hover:bg-gray-100 rounded-lg">
                <HelpCircle size={20} className="text-gray-600" />
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Avatar name={user?.name} size="sm" />
                  <ChevronDown size={16} className="text-gray-400 hidden sm:block" />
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
                        <div className="mt-2 flex items-center gap-2">
                          <TrendingUp size={14} className="text-emerald-500" />
                          <span className="text-xs text-emerald-600">Portfolio: 12 Properties</span>
                        </div>
                      </div>
                      <div className="p-2">
                        <Link
                          to="/owner/profile"
                          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User size={16} />
                          Profile Settings
                        </Link>
                        <Link
                          to="/owner/settings"
                          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings size={16} />
                          Preferences
                        </Link>
                        <Link
                          to="/owner/tax"
                          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <FileText size={16} />
                          Tax Documents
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
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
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
            <nav className="p-4 space-y-1">
              {navigation.map(item => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg transition ${
                    isActive(item.href)
                      ? 'bg-violet-50 text-violet-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-auto px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}

              <div className="pt-4 mt-4 border-t">
                <Link
                  to="/owner/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  <User size={20} />
                  <span className="font-medium">Profile</span>
                </Link>
                <Link
                  to="/owner/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  <Settings size={20} />
                  <span className="font-medium">Settings</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <LogOut size={20} />
                  <span className="font-medium">Sign Out</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-500">
              © 2024 PropFlow. All rights reserved.
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="text-gray-500 hover:text-gray-700">Privacy Policy</a>
              <a href="#" className="text-gray-500 hover:text-gray-700">Terms of Service</a>
              <a href="#" className="text-gray-500 hover:text-gray-700">Contact Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default OwnerLayout;
