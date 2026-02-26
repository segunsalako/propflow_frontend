// Tenant Portal Dashboard Component
// src/features/tenants/TenantPortalDashboard.tsx

import React, { useState, useEffect } from 'react';
import {
  Home,
  CreditCard,
  Wrench,
  FileText,
  MessageSquare,
  Bell,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Plus,
  Download,
  Eye,
  Loader2,
  Building,
  MapPin,
  Phone,
  Mail,
  User,
  Key,
  Thermometer,
  Droplets,
  Zap,
  Wifi
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface TenantDashboardData {
  tenant: TenantInfo;
  lease: LeaseInfo;
  balance: BalanceInfo;
  upcoming_payments: UpcomingPayment[];
  recent_payments: RecentPayment[];
  maintenance_requests: MaintenanceRequest[];
  documents: TenantDocument[];
  announcements: Announcement[];
  amenity_bookings: AmenityBooking[];
}

interface TenantInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar_url?: string;
  move_in_date: string;
}

interface LeaseInfo {
  id: string;
  property_name: string;
  property_address: string;
  unit_number: string;
  unit_type: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  security_deposit: number;
  status: 'active' | 'expiring' | 'month_to_month';
}

interface BalanceInfo {
  current_balance: number;
  next_payment_due: string;
  next_payment_amount: number;
  last_payment_date?: string;
  last_payment_amount?: number;
  autopay_enabled: boolean;
}

interface UpcomingPayment {
  id: string;
  description: string;
  amount: number;
  due_date: string;
  type: 'rent' | 'utility' | 'fee' | 'other';
}

interface RecentPayment {
  id: string;
  description: string;
  amount: number;
  date: string;
  method: string;
  status: 'completed' | 'pending' | 'failed';
}

interface MaintenanceRequest {
  id: string;
  title: string;
  category: string;
  status: 'open' | 'in_progress' | 'completed';
  created_at: string;
  scheduled_date?: string;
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
  content: string;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
}

interface AmenityBooking {
  id: string;
  amenity_name: string;
  date: string;
  start_time: string;
  end_time: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}

const tenantPortalApi = {
  getDashboard: async (): Promise<TenantDashboardData> => {
    const response = await apiClient.get('/tenant-portal/dashboard');
    return response.data;
  },
  makePayment: async (amount: number, method: string): Promise<void> => {
    await apiClient.post('/tenant-portal/payments', { amount, method });
  },
  createMaintenanceRequest: async (data: any): Promise<void> => {
    await apiClient.post('/tenant-portal/maintenance', data);
  },
  toggleAutopay: async (enabled: boolean): Promise<void> => {
    await apiClient.post('/tenant-portal/autopay', { enabled });
  },
  downloadDocument: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/tenant-portal/documents/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

export const TenantPortalDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<TenantDashboardData | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const dashboardData = await tenantPortalApi.getDashboard();
      setData(dashboardData);
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutopay = async () => {
    if (!data) return;
    
    try {
      await tenantPortalApi.toggleAutopay(!data.balance.autopay_enabled);
      showToast(data.balance.autopay_enabled ? 'AutoPay disabled' : 'AutoPay enabled', 'success');
      loadDashboard();
    } catch (error) {
      showToast('Failed to update AutoPay', 'error');
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  const daysUntilDue = differenceInDays(parseISO(data.balance.next_payment_due), new Date());
  const daysUntilLeaseEnd = differenceInDays(parseISO(data.lease.end_date), new Date());

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-violet-600 to-violet-700 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {data.tenant.name.split(' ')[0]}!</h1>
            <p className="text-violet-200 mt-1">
              {data.lease.property_name} • Unit {data.lease.unit_number}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowMaintenanceModal(true)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg flex items-center gap-2"
            >
              <Wrench size={18} />
              Request Maintenance
            </button>
            <button
              onClick={() => setShowPaymentModal(true)}
              className="px-4 py-2 bg-white text-violet-600 font-medium rounded-lg hover:bg-violet-50 flex items-center gap-2"
            >
              <CreditCard size={18} />
              Make Payment
            </button>
          </div>
        </div>
      </div>

      {/* Announcements */}
      {data.announcements.length > 0 && (
        <div className="space-y-2">
          {data.announcements.filter(a => a.priority === 'high').map(announcement => (
            <div
              key={announcement.id}
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3"
            >
              <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
              <div>
                <h4 className="font-medium text-amber-800">{announcement.title}</h4>
                <p className="text-sm text-amber-700 mt-1">{announcement.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Balance & Payments */}
        <div className="col-span-2 space-y-6">
          {/* Balance Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Balance</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">Current Balance</p>
                <p className={`text-2xl font-bold mt-1 ${
                  data.balance.current_balance > 0 ? 'text-red-600' : 'text-emerald-600'
                }`}>
                  ${Math.abs(data.balance.current_balance).toFixed(2)}
                </p>
                {data.balance.current_balance > 0 && (
                  <p className="text-sm text-red-500 mt-1">Balance due</p>
                )}
                {data.balance.current_balance < 0 && (
                  <p className="text-sm text-emerald-500 mt-1">Credit</p>
                )}
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">Next Payment</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  ${data.balance.next_payment_amount.toFixed(2)}
                </p>
                <p className={`text-sm mt-1 ${daysUntilDue <= 5 ? 'text-red-500' : 'text-gray-500'}`}>
                  Due {format(parseISO(data.balance.next_payment_due), 'MMM d')}
                  {daysUntilDue <= 5 && ` (${daysUntilDue} days)`}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">AutoPay</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={handleToggleAutopay}
                    className={`relative w-12 h-6 rounded-full transition ${
                      data.balance.autopay_enabled ? 'bg-violet-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                        data.balance.autopay_enabled ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                  <span className="text-sm text-gray-600">
                    {data.balance.autopay_enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>

            {/* Upcoming Payments */}
            {data.upcoming_payments.length > 0 && (
              <div className="mt-6">
                <h3 className="font-medium text-gray-900 mb-3">Upcoming Charges</h3>
                <div className="space-y-2">
                  {data.upcoming_payments.map(payment => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <DollarSign className="text-gray-400" size={18} />
                        <div>
                          <p className="font-medium text-gray-900">{payment.description}</p>
                          <p className="text-sm text-gray-500">
                            Due {format(parseISO(payment.due_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-gray-900">${payment.amount.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent Payments */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Payment History</h2>
              <button className="text-sm text-violet-600 hover:text-violet-700">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {data.recent_payments.map(payment => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      payment.status === 'completed' ? 'bg-emerald-100' :
                      payment.status === 'pending' ? 'bg-amber-100' : 'bg-red-100'
                    }`}>
                      {payment.status === 'completed' ? (
                        <CheckCircle className="text-emerald-600" size={18} />
                      ) : payment.status === 'pending' ? (
                        <Clock className="text-amber-600" size={18} />
                      ) : (
                        <AlertTriangle className="text-red-600" size={18} />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{payment.description}</p>
                      <p className="text-sm text-gray-500">
                        {format(parseISO(payment.date), 'MMM d, yyyy')} • {payment.method}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">${payment.amount.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Maintenance Requests */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Maintenance Requests</h2>
              <button
                onClick={() => setShowMaintenanceModal(true)}
                className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
              >
                <Plus size={16} />
                New Request
              </button>
            </div>
            {data.maintenance_requests.length > 0 ? (
              <div className="space-y-3">
                {data.maintenance_requests.map(request => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Wrench className="text-gray-400" size={18} />
                      <div>
                        <p className="font-medium text-gray-900">{request.title}</p>
                        <p className="text-sm text-gray-500">
                          {request.category} • {format(parseISO(request.created_at), 'MMM d')}
                        </p>
                      </div>
                    </div>
                    <Badge className={
                      request.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                      request.status === 'in_progress' ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }>
                      {request.status === 'in_progress' ? 'In Progress' : 
                       request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">No maintenance requests</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Lease Info */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Lease</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Building className="text-gray-400" size={20} />
                <div>
                  <p className="font-medium text-gray-900">{data.lease.property_name}</p>
                  <p className="text-sm text-gray-500">Unit {data.lease.unit_number}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="text-gray-400" size={20} />
                <p className="text-sm text-gray-600">{data.lease.property_address}</p>
              </div>
              <div className="flex items-center gap-3">
                <Home className="text-gray-400" size={20} />
                <p className="text-sm text-gray-600">
                  {data.lease.bedrooms} bed • {data.lease.bathrooms} bath • {data.lease.sqft} sqft
                </p>
              </div>
              <hr />
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Monthly Rent</span>
                <span className="font-semibold text-gray-900">${data.lease.monthly_rent}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Lease Ends</span>
                <span className="font-medium text-gray-900">
                  {format(parseISO(data.lease.end_date), 'MMM d, yyyy')}
                </span>
              </div>
              {daysUntilLeaseEnd <= 90 && (
                <div className={`p-3 rounded-lg ${
                  daysUntilLeaseEnd <= 30 ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'
                }`}>
                  <p className={`text-sm font-medium ${
                    daysUntilLeaseEnd <= 30 ? 'text-red-700' : 'text-amber-700'
                  }`}>
                    {daysUntilLeaseEnd} days until lease expires
                  </p>
                  <button className="text-sm text-violet-600 hover:text-violet-700 mt-1">
                    Request Renewal →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Documents</h2>
            <div className="space-y-2">
              {data.documents.slice(0, 5).map(doc => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="text-gray-400" size={16} />
                    <span className="text-sm text-gray-700">{doc.name}</span>
                  </div>
                  <button className="p-1 text-gray-400 hover:text-violet-600">
                    <Download size={16} />
                  </button>
                </div>
              ))}
            </div>
            <button className="w-full mt-3 text-sm text-violet-600 hover:text-violet-700">
              View All Documents
            </button>
          </div>

          {/* Amenity Bookings */}
          {data.amenity_bookings.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Bookings</h2>
              <div className="space-y-3">
                {data.amenity_bookings.map(booking => (
                  <div key={booking.id} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{booking.amenity_name}</p>
                    <p className="text-sm text-gray-500">
                      {format(parseISO(booking.date), 'MMM d')} • {booking.start_time} - {booking.end_time}
                    </p>
                  </div>
                ))}
              </div>
              <button className="w-full mt-3 text-sm text-violet-600 hover:text-violet-700">
                Book Amenity
              </button>
            </div>
          )}

          {/* Quick Contacts */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact</h2>
            <div className="space-y-3">
              <a
                href="tel:555-0100"
                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg"
              >
                <Phone className="text-gray-400" size={18} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Property Office</p>
                  <p className="text-sm text-gray-500">(555) 010-0100</p>
                </div>
              </a>
              <a
                href="tel:555-0199"
                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg"
              >
                <AlertTriangle className="text-red-400" size={18} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Emergency Line</p>
                  <p className="text-sm text-gray-500">(555) 010-0199</p>
                </div>
              </a>
              <button className="w-full flex items-center justify-center gap-2 p-2 bg-violet-50 text-violet-600 rounded-lg hover:bg-violet-100">
                <MessageSquare size={18} />
                Send Message
              </button>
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

      {/* Maintenance Modal */}
      {showMaintenanceModal && (
        <MaintenanceRequestModal
          onClose={() => setShowMaintenanceModal(false)}
          onCreated={() => {
            setShowMaintenanceModal(false);
            loadDashboard();
          }}
        />
      )}
    </div>
  );
};

// Payment Modal
interface PaymentModalProps {
  balance: BalanceInfo;
  onClose: () => void;
  onPayment: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ balance, onClose, onPayment }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState(balance.current_balance > 0 ? balance.current_balance.toString() : balance.next_payment_amount.toString());
  const [paymentMethod, setPaymentMethod] = useState('card');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await tenantPortalApi.makePayment(parseFloat(amount), paymentMethod);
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
              min="0.01"
              step="0.01"
              required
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
            {balance.current_balance > 0 && (
              <button
                type="button"
                onClick={() => setAmount(balance.current_balance.toString())}
                className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Full Balance (${balance.current_balance})
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="method"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-violet-600"
              />
              <CreditCard className="text-gray-400" size={20} />
              <div>
                <p className="font-medium text-gray-900">Credit/Debit Card</p>
                <p className="text-sm text-gray-500">Visa ending in 4242</p>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="method"
                value="bank"
                checked={paymentMethod === 'bank'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-violet-600"
              />
              <Building className="text-gray-400" size={20} />
              <div>
                <p className="font-medium text-gray-900">Bank Account (ACH)</p>
                <p className="text-sm text-gray-500">Chase ending in 6789</p>
              </div>
            </label>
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
            Pay ${parseFloat(amount || '0').toFixed(2)}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Maintenance Request Modal
interface MaintenanceRequestModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const MaintenanceRequestModal: React.FC<MaintenanceRequestModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'general',
    priority: 'medium',
    description: '',
    permission_to_enter: false,
    preferred_time: ''
  });

  const categories = [
    { value: 'plumbing', label: '🚿 Plumbing' },
    { value: 'electrical', label: '⚡ Electrical' },
    { value: 'hvac', label: '❄️ HVAC' },
    { value: 'appliance', label: '🔧 Appliance' },
    { value: 'pest', label: '🐜 Pest Control' },
    { value: 'general', label: '🔨 General' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await tenantPortalApi.createMaintenanceRequest(formData);
      showToast('Maintenance request submitted', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to submit request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Maintenance Request" size="md">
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
            placeholder="e.g., Leaky faucet in bathroom"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <div className="grid grid-cols-3 gap-2">
            {categories.map(cat => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, category: cat.value }))}
                className={`p-2 text-sm rounded-lg border transition ${
                  formData.category === cat.value
                    ? 'border-violet-500 bg-violet-50 text-violet-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={formData.priority}
            onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="low">Low - Can wait a few days</option>
            <option value="medium">Medium - Should be fixed soon</option>
            <option value="high">High - Urgent issue</option>
            <option value="emergency">Emergency - Immediate attention needed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            required
            placeholder="Please describe the issue in detail..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Preferred Time for Visit
          </label>
          <input
            type="text"
            value={formData.preferred_time}
            onChange={(e) => setFormData(prev => ({ ...prev, preferred_time: e.target.value }))}
            placeholder="e.g., Weekday mornings, After 5pm"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            checked={formData.permission_to_enter}
            onChange={(e) => setFormData(prev => ({ ...prev, permission_to_enter: e.target.checked }))}
            className="rounded text-violet-600"
          />
          <span className="text-sm text-gray-700">
            Permission to enter if I'm not home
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

export default TenantPortalDashboard;
