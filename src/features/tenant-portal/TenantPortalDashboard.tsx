// Tenant Portal Dashboard Component
// src/features/tenant-portal/TenantPortalDashboard.tsx

import React, { useState, useEffect } from 'react';
import {
  Home,
  DollarSign,
  Calendar,
  Wrench,
  FileText,
  MessageSquare,
  Bell,
  CreditCard,
  Clock,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Plus,
  Download,
  Eye,
  Send,
  Loader2,
  MapPin,
  Phone,
  Mail,
  User,
  Building,
  Key,
  Shield,
  Star
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface TenantDashboardData {
  lease: {
    id: string;
    property_name: string;
    unit_number: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    start_date: string;
    end_date: string;
    monthly_rent: number;
    security_deposit: number;
    lease_status: 'active' | 'pending' | 'expired' | 'month_to_month';
  };
  balance: {
    current_balance: number;
    next_payment_date: string;
    next_payment_amount: number;
    auto_pay_enabled: boolean;
    payment_method?: string;
  };
  maintenance_requests: MaintenanceRequest[];
  recent_payments: Payment[];
  documents: TenantDocument[];
  announcements: Announcement[];
  property_manager: {
    name: string;
    email: string;
    phone: string;
    office_hours: string;
  };
}

interface MaintenanceRequest {
  id: string;
  title: string;
  category: string;
  status: 'open' | 'in_progress' | 'scheduled' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'emergency';
  created_at: string;
  scheduled_date?: string;
}

interface Payment {
  id: string;
  amount: number;
  type: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  method: string;
}

interface TenantDocument {
  id: string;
  name: string;
  type: 'lease' | 'notice' | 'receipt' | 'other';
  uploaded_at: string;
  url: string;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: 'normal' | 'important' | 'urgent';
  created_at: string;
  read: boolean;
}

const tenantApi = {
  getDashboard: async (): Promise<TenantDashboardData> => {
    const response = await apiClient.get('/tenant/dashboard');
    return response.data;
  },
  makePayment: async (amount: number, method: string): Promise<void> => {
    await apiClient.post('/tenant/payments', { amount, method });
  },
  submitMaintenanceRequest: async (data: Partial<MaintenanceRequest>): Promise<MaintenanceRequest> => {
    const response = await apiClient.post('/tenant/maintenance', data);
    return response.data;
  },
  setupAutoPay: async (enabled: boolean, method?: string): Promise<void> => {
    await apiClient.post('/tenant/auto-pay', { enabled, method });
  },
  markAnnouncementRead: async (id: string): Promise<void> => {
    await apiClient.post(`/tenant/announcements/${id}/read`);
  },
  sendMessage: async (subject: string, message: string): Promise<void> => {
    await apiClient.post('/tenant/messages', { subject, message });
  }
};

const statusConfig = {
  open: { label: 'Open', color: 'bg-blue-100 text-blue-700' },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700' },
  scheduled: { label: 'Scheduled', color: 'bg-violet-100 text-violet-700' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700' }
};

export const TenantPortalDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<TenantDashboardData | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const dashboardData = await tenantApi.getDashboard();
      setData(dashboardData);
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAnnouncementRead = async (id: string) => {
    try {
      await tenantApi.markAnnouncementRead(id);
      loadDashboard();
    } catch (error) {
      // Silently handle
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  const daysUntilRent = differenceInDays(parseISO(data.balance.next_payment_date), new Date());
  const daysUntilLeaseEnd = differenceInDays(parseISO(data.lease.end_date), new Date());
  const unreadAnnouncements = data.announcements.filter(a => !a.read).length;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-violet-600 to-violet-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome Home</h1>
        <div className="flex items-center gap-2 mt-2 opacity-90">
          <MapPin size={16} />
          <span>{data.lease.address}, {data.lease.city}, {data.lease.state} {data.lease.zip}</span>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-2">
            <Building size={16} />
            <span>{data.lease.property_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Key size={16} />
            <span>Unit {data.lease.unit_number}</span>
          </div>
        </div>
      </div>

      {/* Urgent Announcements */}
      {data.announcements.filter(a => a.priority === 'urgent' && !a.read).map(announcement => (
        <div
          key={announcement.id}
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-4"
        >
          <AlertTriangle className="text-red-600 flex-shrink-0" size={24} />
          <div className="flex-1">
            <h3 className="font-semibold text-red-900">{announcement.title}</h3>
            <p className="text-red-700 mt-1">{announcement.message}</p>
          </div>
          <button
            onClick={() => handleMarkAnnouncementRead(announcement.id)}
            className="text-red-600 hover:text-red-800"
          >
            Dismiss
          </button>
        </div>
      ))}

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-4">
        <button
          onClick={() => setShowPaymentModal(true)}
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-emerald-100 rounded-xl">
              <DollarSign className="text-emerald-600" size={24} />
            </div>
            {daysUntilRent <= 5 && daysUntilRent >= 0 && (
              <Badge className="bg-amber-100 text-amber-700">Due Soon</Badge>
            )}
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-4">
            ${data.balance.next_payment_amount.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">
            Due {format(parseISO(data.balance.next_payment_date), 'MMM d')}
          </p>
          <p className="text-violet-600 font-medium mt-2 flex items-center gap-1">
            Make Payment <ChevronRight size={16} />
          </p>
        </button>

        <button
          onClick={() => setShowMaintenanceModal(true)}
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
        >
          <div className="p-3 bg-amber-100 rounded-xl w-fit">
            <Wrench className="text-amber-600" size={24} />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-4">
            {data.maintenance_requests.filter(r => r.status !== 'completed').length}
          </p>
          <p className="text-sm text-gray-500">Open Requests</p>
          <p className="text-violet-600 font-medium mt-2 flex items-center gap-1">
            New Request <ChevronRight size={16} />
          </p>
        </button>

        <button
          onClick={() => setShowMessageModal(true)}
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition text-left"
        >
          <div className="p-3 bg-blue-100 rounded-xl w-fit">
            <MessageSquare className="text-blue-600" size={24} />
          </div>
          <p className="font-semibold text-gray-900 mt-4">Contact Management</p>
          <p className="text-sm text-gray-500 mt-1">Send a message</p>
          <p className="text-violet-600 font-medium mt-2 flex items-center gap-1">
            Message <ChevronRight size={16} />
          </p>
        </button>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-violet-100 rounded-xl">
              <Calendar className="text-violet-600" size={24} />
            </div>
            {daysUntilLeaseEnd <= 60 && (
              <Badge className="bg-amber-100 text-amber-700">Expiring</Badge>
            )}
          </div>
          <p className="font-semibold text-gray-900 mt-4">Lease Ends</p>
          <p className="text-sm text-gray-500">
            {format(parseISO(data.lease.end_date), 'MMMM d, yyyy')}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {daysUntilLeaseEnd} days remaining
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Balance & Payment Info */}
        <div className="col-span-2 space-y-6">
          {/* Current Balance Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Account Balance</h2>
              {data.balance.auto_pay_enabled && (
                <Badge className="bg-emerald-100 text-emerald-700">
                  <CheckCircle size={14} className="mr-1" />
                  Auto-Pay Active
                </Badge>
              )}
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Current Balance</p>
                <p className={`text-3xl font-bold ${
                  data.balance.current_balance > 0 ? 'text-red-600' : 'text-emerald-600'
                }`}>
                  ${Math.abs(data.balance.current_balance).toLocaleString()}
                  {data.balance.current_balance < 0 && ' CR'}
                </p>
              </div>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="px-6 py-3 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                Pay Now
              </button>
            </div>

            {/* Recent Payments */}
            <div className="mt-6">
              <h3 className="font-medium text-gray-900 mb-3">Recent Payments</h3>
              <div className="space-y-3">
                {data.recent_payments.slice(0, 5).map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        payment.status === 'completed' ? 'bg-emerald-100' : 'bg-amber-100'
                      }`}>
                        <CreditCard className={
                          payment.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'
                        } size={16} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{payment.type}</p>
                        <p className="text-sm text-gray-500">
                          {format(parseISO(payment.date), 'MMM d, yyyy')} • {payment.method}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${payment.amount.toLocaleString()}</p>
                      <Badge className={
                        payment.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }>
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Maintenance Requests */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Maintenance Requests</h2>
              <button
                onClick={() => setShowMaintenanceModal(true)}
                className="px-4 py-2 text-violet-600 font-medium hover:bg-violet-50 rounded-lg flex items-center gap-1"
              >
                <Plus size={16} />
                New Request
              </button>
            </div>

            <div className="space-y-3">
              {data.maintenance_requests.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Wrench className="mx-auto mb-2 text-gray-300" size={32} />
                  <p>No maintenance requests</p>
                </div>
              ) : (
                data.maintenance_requests.map(request => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900">{request.title}</h4>
                        <Badge className={statusConfig[request.status].color}>
                          {statusConfig[request.status].label}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        Submitted {format(parseISO(request.created_at), 'MMM d, yyyy')}
                        {request.scheduled_date && (
                          <> • Scheduled for {format(parseISO(request.scheduled_date), 'MMM d')}</>
                        )}
                      </p>
                    </div>
                    <ChevronRight className="text-gray-400" size={20} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Property Manager */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Property Manager</h2>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center">
                <User className="text-violet-600" size={24} />
              </div>
              <div>
                <p className="font-medium text-gray-900">{data.property_manager.name}</p>
                <p className="text-sm text-gray-500">{data.property_manager.office_hours}</p>
              </div>
            </div>
            <div className="space-y-2">
              <a
                href={`mailto:${data.property_manager.email}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-violet-600"
              >
                <Mail size={14} />
                {data.property_manager.email}
              </a>
              <a
                href={`tel:${data.property_manager.phone}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-violet-600"
              >
                <Phone size={14} />
                {data.property_manager.phone}
              </a>
            </div>
            <button
              onClick={() => setShowMessageModal(true)}
              className="w-full mt-4 px-4 py-2 border border-violet-600 text-violet-600 rounded-lg hover:bg-violet-50"
            >
              Send Message
            </button>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Documents</h2>
            <div className="space-y-2">
              {data.documents.map(doc => (
                <a
                  key={doc.id}
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="text-gray-400" size={18} />
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{doc.name}</p>
                      <p className="text-xs text-gray-500">
                        {format(parseISO(doc.uploaded_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <Download className="text-gray-400" size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Announcements */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Announcements</h2>
              {unreadAnnouncements > 0 && (
                <Badge className="bg-violet-100 text-violet-700">{unreadAnnouncements} new</Badge>
              )}
            </div>
            <div className="space-y-3">
              {data.announcements.slice(0, 3).map(announcement => (
                <div
                  key={announcement.id}
                  className={`p-3 rounded-lg ${announcement.read ? 'bg-gray-50' : 'bg-violet-50'}`}
                >
                  <div className="flex items-start justify-between">
                    <h4 className={`font-medium ${announcement.read ? 'text-gray-700' : 'text-gray-900'}`}>
                      {announcement.title}
                    </h4>
                    {announcement.priority === 'important' && (
                      <Star className="text-amber-500 fill-amber-500" size={14} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{announcement.message}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {format(parseISO(announcement.created_at), 'MMM d')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          balance={data.balance}
          onClose={() => setShowPaymentModal(false)}
          onPayment={() => {
            setShowPaymentModal(false);
            loadDashboard();
          }}
        />
      )}

      {/* Maintenance Request Modal */}
      {showMaintenanceModal && (
        <MaintenanceRequestModal
          onClose={() => setShowMaintenanceModal(false)}
          onSubmit={() => {
            setShowMaintenanceModal(false);
            loadDashboard();
          }}
        />
      )}

      {/* Message Modal */}
      {showMessageModal && (
        <MessageModal
          propertyManager={data.property_manager}
          onClose={() => setShowMessageModal(false)}
          onSent={() => {
            setShowMessageModal(false);
            showToast('Message sent', 'success');
          }}
        />
      )}
    </div>
  );
};

// Payment Modal
interface PaymentModalProps {
  balance: TenantDashboardData['balance'];
  onClose: () => void;
  onPayment: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ balance, onClose, onPayment }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState(balance.next_payment_amount.toString());
  const [paymentMethod, setPaymentMethod] = useState('bank');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await tenantApi.makePayment(parseFloat(amount), paymentMethod);
      showToast('Payment submitted successfully', 'success');
      onPayment();
    } catch (error) {
      showToast('Payment failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Make a Payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Current Balance</p>
          <p className="text-2xl font-bold text-gray-900">
            ${balance.current_balance.toLocaleString()}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              min="1"
              step="0.01"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div className="flex gap-2 mt-2">
            <button
              type="button"
              onClick={() => setAmount(balance.next_payment_amount.toString())}
              className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Rent Due (${balance.next_payment_amount})
            </button>
            <button
              type="button"
              onClick={() => setAmount(balance.current_balance.toString())}
              className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Full Balance (${balance.current_balance})
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <div className="space-y-2">
            {[
              { id: 'bank', label: 'Bank Account (ACH)', icon: Building, fee: 'No fee' },
              { id: 'card', label: 'Credit/Debit Card', icon: CreditCard, fee: '2.9% fee' }
            ].map(method => (
              <label
                key={method.id}
                className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition ${
                  paymentMethod === method.id ? 'border-violet-600 bg-violet-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-violet-600 focus:ring-violet-500"
                  />
                  <method.icon size={20} className="text-gray-500" />
                  <span className="font-medium text-gray-900">{method.label}</span>
                </div>
                <span className="text-sm text-gray-500">{method.fee}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Pay ${parseFloat(amount || '0').toLocaleString()}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Maintenance Request Modal
interface MaintenanceRequestModalProps {
  onClose: () => void;
  onSubmit: () => void;
}

const MaintenanceRequestModal: React.FC<MaintenanceRequestModalProps> = ({ onClose, onSubmit }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    priority: 'medium',
    permission_to_enter: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await tenantApi.submitMaintenanceRequest(formData);
      showToast('Request submitted', 'success');
      onSubmit();
    } catch (error) {
      showToast('Failed to submit request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Submit Maintenance Request" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Issue Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
            placeholder="Brief description of the issue"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="plumbing">🚿 Plumbing</option>
            <option value="electrical">⚡ Electrical</option>
            <option value="hvac">❄️ HVAC / Heating / Cooling</option>
            <option value="appliance">🔧 Appliance</option>
            <option value="pest">🐜 Pest Control</option>
            <option value="general">🔨 General</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={4}
            required
            placeholder="Please provide details about the issue..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <div className="flex gap-2">
            {[
              { id: 'low', label: 'Low' },
              { id: 'medium', label: 'Medium' },
              { id: 'high', label: 'High' },
              { id: 'emergency', label: '🚨 Emergency' }
            ].map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, priority: p.id }))}
                className={`flex-1 px-3 py-2 text-sm rounded-lg border-2 transition ${
                  formData.priority === p.id
                    ? 'border-violet-600 bg-violet-50 text-violet-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            checked={formData.permission_to_enter}
            onChange={(e) => setFormData(prev => ({ ...prev, permission_to_enter: e.target.checked }))}
            className="rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-sm text-gray-700">
            Permission to enter unit if I'm not home
          </span>
        </label>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Submit Request
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Message Modal
interface MessageModalProps {
  propertyManager: TenantDashboardData['property_manager'];
  onClose: () => void;
  onSent: () => void;
}

const MessageModal: React.FC<MessageModalProps> = ({ propertyManager, onClose, onSent }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await tenantApi.sendMessage(subject, message);
      onSent();
    } catch (error) {
      showToast('Failed to send message', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Contact Property Manager" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
          <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
            <User className="text-violet-600" size={20} />
          </div>
          <div>
            <p className="font-medium text-gray-900">{propertyManager.name}</p>
            <p className="text-sm text-gray-500">{propertyManager.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            placeholder="What is this regarding?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            required
            placeholder="Type your message..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <Send size={16} />
            Send Message
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TenantPortalDashboard;
