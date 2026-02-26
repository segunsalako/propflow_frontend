// Billing Settings Component
// src/features/settings/BillingSettings.tsx

import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Building,
  Download,
  Check,
  AlertTriangle,
  Loader2,
  Plus,
  Calendar,
  DollarSign,
  Zap,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { settingsApi, BillingInfo } from '../../api/settingsApi';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import { formatCurrency } from '../../utils/formatters';

const planFeatures: Record<string, string[]> = {
  starter: [
    'Up to 50 units',
    'Basic reporting',
    'Email support',
    'Online payments'
  ],
  professional: [
    'Up to 250 units',
    'Advanced reporting',
    'Priority support',
    'Online payments',
    'Owner portal',
    'API access'
  ],
  enterprise: [
    'Unlimited units',
    'Custom reporting',
    'Dedicated support',
    'Online payments',
    'Owner & tenant portals',
    'API access',
    'Custom integrations',
    'SLA guarantee'
  ]
};

export const BillingSettings: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [billing, setBilling] = useState<BillingInfo | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    loadBilling();
  }, []);

  const loadBilling = async () => {
    try {
      setLoading(true);
      const data = await settingsApi.getBillingInfo();
      setBilling(data);
    } catch (error) {
      showToast('Failed to load billing information', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    try {
      const blob = await settingsApi.downloadInvoice(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to download invoice', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!billing) return null;

  const statusBadgeClasses: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    failed: 'bg-red-100 text-red-700'
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">Billing & Subscription</h2>
        <p className="text-gray-500 mt-1">Manage your subscription and payment methods</p>
      </div>

      {/* Current Plan */}
      <div className="bg-gradient-to-r from-violet-600 to-violet-700 rounded-xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-violet-200">Current Plan</p>
            <h3 className="text-2xl font-bold mt-1">{billing.plan.name}</h3>
            <p className="mt-2">
              <span className="text-3xl font-bold">{formatCurrency(billing.plan.price)}</span>
              <span className="text-violet-200">/{billing.plan.interval === 'monthly' ? 'mo' : 'yr'}</span>
            </p>
          </div>
          <button
            onClick={() => setShowPlanModal(true)}
            className="px-4 py-2 bg-white text-violet-600 font-medium rounded-lg hover:bg-violet-50"
          >
            Change Plan
          </button>
        </div>
        
        <div className="mt-6 pt-6 border-t border-violet-500/50">
          <div className="grid grid-cols-2 gap-4">
            {billing.plan.features.slice(0, 4).map((feature, i) => (
              <div key={i} className="flex items-center gap-2">
                <Check size={16} className="text-violet-200" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Next Billing */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-violet-100 rounded-lg">
              <Calendar className="text-violet-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Next Billing Date</h3>
              <p className="text-gray-500">
                {format(new Date(billing.next_billing_date), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(billing.plan.price)}
            </p>
            <p className="text-sm text-gray-500">
              {billing.plan.interval === 'monthly' ? 'Monthly' : 'Annual'} billing
            </p>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Payment Method</h3>
          <button
            onClick={() => setShowPaymentModal(true)}
            className="text-violet-600 hover:text-violet-700 font-medium text-sm"
          >
            {billing.payment_method ? 'Update' : 'Add Payment Method'}
          </button>
        </div>
        
        {billing.payment_method ? (
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <CreditCard className="text-gray-600" size={24} />
            </div>
            <div>
              <p className="font-medium text-gray-900">
                {billing.payment_method.brand} •••• {billing.payment_method.last4}
              </p>
              <p className="text-sm text-gray-500">
                Expires {billing.payment_method.exp_month}/{billing.payment_method.exp_year}
              </p>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowPaymentModal(true)}
            className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-violet-500 hover:text-violet-600 flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Add Payment Method
          </button>
        )}
      </div>

      {/* Billing Address */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Billing Address</h3>
          <button
            onClick={() => setShowAddressModal(true)}
            className="text-violet-600 hover:text-violet-700 font-medium text-sm"
          >
            {billing.billing_address ? 'Edit' : 'Add Address'}
          </button>
        </div>
        
        {billing.billing_address ? (
          <div className="flex items-start gap-4">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Building className="text-gray-600" size={20} />
            </div>
            <div className="text-gray-700">
              <p>{billing.billing_address.name}</p>
              <p>{billing.billing_address.street}</p>
              <p>{billing.billing_address.city}, {billing.billing_address.state} {billing.billing_address.zip}</p>
              <p>{billing.billing_address.country}</p>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">No billing address on file</p>
        )}
      </div>

      {/* Invoice History */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="font-semibold text-gray-900">Invoice History</h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Invoice</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {billing.invoices.map(invoice => (
              <tr key={invoice.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{invoice.number}</td>
                <td className="px-6 py-4 text-gray-500">
                  {format(new Date(invoice.date), 'MMM d, yyyy')}
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">
                  {formatCurrency(invoice.amount)}
                </td>
                <td className="px-6 py-4">
                  <Badge className={statusBadgeClasses[invoice.status]}>
                    {invoice.status}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDownloadInvoice(invoice.id)}
                    className="text-violet-600 hover:text-violet-700"
                  >
                    <Download size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cancel Subscription */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Cancel Subscription</h3>
            <p className="text-sm text-gray-500">
              Cancel your subscription. You'll still have access until the end of your billing period.
            </p>
          </div>
          <button
            onClick={() => setShowCancelModal(true)}
            className="px-4 py-2 text-red-600 hover:bg-red-50 font-medium rounded-lg"
          >
            Cancel Subscription
          </button>
        </div>
      </div>

      {/* Modals */}
      <PaymentMethodModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={() => {
          setShowPaymentModal(false);
          loadBilling();
        }}
      />

      <BillingAddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        currentAddress={billing.billing_address}
        onSuccess={() => {
          setShowAddressModal(false);
          loadBilling();
        }}
      />

      <ChangePlanModal
        isOpen={showPlanModal}
        onClose={() => setShowPlanModal(false)}
        currentPlan={billing.plan.id}
        onSuccess={() => {
          setShowPlanModal(false);
          loadBilling();
        }}
      />

      <CancelSubscriptionModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onSuccess={() => {
          setShowCancelModal(false);
          showToast('Subscription cancelled', 'success');
        }}
      />
    </div>
  );
};

// Payment Method Modal
const PaymentMethodModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ isOpen, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  // In real app, integrate with Stripe Elements
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Mock token - in real app, get from Stripe
      await settingsApi.updatePaymentMethod({ token: 'tok_mock', type: 'card' });
      showToast('Payment method updated', 'success');
      onSuccess();
    } catch (error) {
      showToast('Failed to update payment method', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Update Payment Method">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 text-center text-gray-500">
          Stripe Elements would be integrated here
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Billing Address Modal
const BillingAddressModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  currentAddress?: BillingInfo['billing_address'];
  onSuccess: () => void;
}> = ({ isOpen, onClose, currentAddress, onSuccess }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(currentAddress || {
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'US'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await settingsApi.updateBillingAddress(address);
      showToast('Billing address updated', 'success');
      onSuccess();
    } catch (error) {
      showToast('Failed to update address', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Billing Address">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            value={address.name}
            onChange={(e) => setAddress(prev => ({ ...prev, name: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
          <input
            type="text"
            value={address.street}
            onChange={(e) => setAddress(prev => ({ ...prev, street: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input
              type="text"
              value={address.city}
              onChange={(e) => setAddress(prev => ({ ...prev, city: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input
              type="text"
              value={address.state}
              onChange={(e) => setAddress(prev => ({ ...prev, state: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
            <input
              type="text"
              value={address.zip}
              onChange={(e) => setAddress(prev => ({ ...prev, zip: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
            <select
              value={address.country}
              onChange={(e) => setAddress(prev => ({ ...prev, country: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="US">United States</option>
              <option value="CA">Canada</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Change Plan Modal
const ChangePlanModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  currentPlan: string;
  onSuccess: () => void;
}> = ({ isOpen, onClose, currentPlan, onSuccess }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(currentPlan);

  const plans = [
    { id: 'starter', name: 'Starter', price: 49 },
    { id: 'professional', name: 'Professional', price: 149 },
    { id: 'enterprise', name: 'Enterprise', price: 399 }
  ];

  const handleSubmit = async () => {
    if (selectedPlan === currentPlan) return;
    try {
      setLoading(true);
      await settingsApi.changePlan(selectedPlan);
      showToast('Plan updated successfully', 'success');
      onSuccess();
    } catch (error) {
      showToast('Failed to change plan', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Plan" size="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {plans.map(plan => (
            <button
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`p-4 border-2 rounded-xl text-left transition ${
                selectedPlan === plan.id
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-gray-200 hover:border-gray-300'
              } ${plan.id === currentPlan ? 'ring-2 ring-violet-200' : ''}`}
            >
              <h4 className="font-semibold text-gray-900">{plan.name}</h4>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                ${plan.price}<span className="text-sm font-normal text-gray-500">/mo</span>
              </p>
              <ul className="mt-4 space-y-2">
                {planFeatures[plan.id]?.slice(0, 4).map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <Check size={14} className="text-emerald-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.id === currentPlan && (
                <Badge variant="primary" className="mt-4">Current Plan</Badge>
              )}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || selectedPlan === currentPlan}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            Change Plan
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Cancel Subscription Modal
const CancelSubscriptionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ isOpen, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');

  const handleCancel = async () => {
    try {
      setLoading(true);
      await settingsApi.cancelSubscription(reason);
      onSuccess();
    } catch (error) {
      showToast('Failed to cancel subscription', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cancel Subscription">
      <div className="space-y-4">
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex gap-3">
            <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-amber-800">Are you sure?</p>
              <p className="text-sm text-amber-700 mt-1">
                Your subscription will remain active until the end of your current billing period.
                After that, you'll lose access to premium features.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Why are you cancelling? (optional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Help us improve by sharing your feedback..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Keep Subscription
          </button>
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            Cancel Subscription
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default BillingSettings;
