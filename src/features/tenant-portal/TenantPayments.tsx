// Tenant Payments Page
// src/features/tenant-portal/TenantPayments.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  DollarSign,
  Calendar,
  Clock,
  Plus,
  Download,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Building,
  Loader2,
  Trash2,
  Star,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { tenantApi } from '../../api/tenantApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY!);

interface Balance {
  total: number;
  charges: number;
  credits: number;
  items: Charge[];
}

interface Charge {
  id: string;
  type: string;
  description: string;
  amount: number;
  balance_due: number;
  due_date: string;
  status: string;
}

interface PaymentMethod {
  id: string;
  type: string;
  last_four: string;
  brand?: string;
  is_default: boolean;
}

interface Payment {
  id: string;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
}

const PaymentForm: React.FC<{
  amount: number;
  chargeIds: string[];
  paymentMethods: PaymentMethod[];
  onSuccess: () => void;
  onCancel: () => void;
}> = ({ amount, chargeIds, paymentMethods, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string>(
    paymentMethods.find(m => m.is_default)?.id || 'new'
  );
  const [saveCard, setSaveCard] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) return;

    setLoading(true);

    try {
      let paymentMethodId = selectedMethod;

      // If using new card, create payment method
      if (selectedMethod === 'new') {
        const cardElement = elements.getElement(CardElement);
        if (!cardElement) throw new Error('Card element not found');

        const { error, paymentMethod } = await stripe.createPaymentMethod({
          type: 'card',
          card: cardElement
        });

        if (error) throw error;
        paymentMethodId = paymentMethod!.id;
      }

      // Process payment
      await tenantApi.makePayment({
        amount,
        payment_method_id: paymentMethodId,
        apply_to_charges: chargeIds,
        save_method: selectedMethod === 'new' && saveCard
      });

      showToast('Payment successful!', 'success');
      onSuccess();
    } catch (error: any) {
      showToast(error.message || 'Payment failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Amount */}
      <div className="bg-violet-50 rounded-xl p-6 text-center">
        <p className="text-sm text-violet-600 mb-1">Payment Amount</p>
        <p className="text-4xl font-bold text-violet-900">{formatCurrency(amount)}</p>
      </div>

      {/* Payment Methods */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Payment Method
        </label>
        <div className="space-y-2">
          {paymentMethods.map(method => (
            <label
              key={method.id}
              className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition ${
                selectedMethod === method.id
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value={method.id}
                checked={selectedMethod === method.id}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className="text-violet-600 focus:ring-violet-500"
              />
              <div className="flex items-center gap-3 flex-1">
                <div className={`p-2 rounded-lg ${
                  method.type === 'card' ? 'bg-blue-100' : 'bg-green-100'
                }`}>
                  {method.type === 'card' ? (
                    <CreditCard size={20} className="text-blue-600" />
                  ) : (
                    <Building size={20} className="text-green-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {method.type === 'card' 
                      ? `${method.brand} •••• ${method.last_four}`
                      : `Bank Account •••• ${method.last_four}`
                    }
                  </p>
                  {method.is_default && (
                    <span className="text-xs text-violet-600">Default</span>
                  )}
                </div>
              </div>
            </label>
          ))}

          {/* New Card Option */}
          <label
            className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition ${
              selectedMethod === 'new'
                ? 'border-violet-500 bg-violet-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value="new"
              checked={selectedMethod === 'new'}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="text-violet-600 focus:ring-violet-500"
            />
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Plus size={20} className="text-gray-600" />
              </div>
              <p className="font-medium text-gray-900">Add New Card</p>
            </div>
          </label>
        </div>
      </div>

      {/* New Card Input */}
      {selectedMethod === 'new' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Card Details
            </label>
            <div className="p-4 border rounded-lg bg-white">
              <CardElement
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#1f2937',
                      '::placeholder': { color: '#9ca3af' }
                    }
                  }
                }}
              />
            </div>
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={saveCard}
              onChange={(e) => setSaveCard(e.target.checked)}
              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Save card for future payments</span>
          </label>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || !stripe}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700 disabled:opacity-50"
        >
          {loading && <Loader2 size={20} className="animate-spin" />}
          Pay {formatCurrency(amount)}
        </button>
      </div>
    </form>
  );
};

export const TenantPayments: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedCharges, setSelectedCharges] = useState<string[]>([]);
  const [paymentAmount, setPaymentAmount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [balanceData, methodsData, historyData] = await Promise.all([
        tenantApi.getBalance(),
        tenantApi.getPaymentMethods(),
        tenantApi.getPaymentHistory()
      ]);
      setBalance(balanceData);
      setPaymentMethods(methodsData);
      setPaymentHistory(historyData);
    } catch (error) {
      showToast('Failed to load payment data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePayAll = () => {
    if (!balance) return;
    setSelectedCharges(balance.items.map(c => c.id));
    setPaymentAmount(balance.total);
    setShowPaymentForm(true);
  };

  const handlePaySelected = () => {
    const selected = balance?.items.filter(c => selectedCharges.includes(c.id)) || [];
    const amount = selected.reduce((sum, c) => sum + parseFloat(String(c.balance_due || c.amount)), 0);
    setPaymentAmount(amount);
    setShowPaymentForm(true);
  };

  const toggleCharge = (chargeId: string) => {
    setSelectedCharges(prev =>
      prev.includes(chargeId)
        ? prev.filter(id => id !== chargeId)
        : [...prev, chargeId]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
              <p className="text-gray-500">Manage your rent and other charges</p>
            </div>
            <button
              onClick={loadData}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {showPaymentForm ? (
          <div className="max-w-md mx-auto">
            <Elements stripe={stripePromise}>
              <PaymentForm
                amount={paymentAmount}
                chargeIds={selectedCharges}
                paymentMethods={paymentMethods}
                onSuccess={() => {
                  setShowPaymentForm(false);
                  loadData();
                }}
                onCancel={() => setShowPaymentForm(false)}
              />
            </Elements>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Balance Summary */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-gray-500">Current Balance</p>
                    <p className={`text-3xl font-bold ${
                      (balance?.total || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {formatCurrency(balance?.total || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Charges</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatCurrency(balance?.charges || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Credits</p>
                    <p className="text-3xl font-bold text-emerald-600">
                      -{formatCurrency(balance?.credits || 0)}
                    </p>
                  </div>
                </div>

                {(balance?.total || 0) > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <button
                      onClick={handlePayAll}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700"
                    >
                      <CreditCard size={20} />
                      Pay Full Balance ({formatCurrency(balance?.total || 0)})
                    </button>
                  </div>
                )}
              </div>

              {/* Outstanding Charges */}
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Outstanding Charges</h2>
                  {selectedCharges.length > 0 && (
                    <button
                      onClick={handlePaySelected}
                      className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700"
                    >
                      Pay Selected ({selectedCharges.length})
                    </button>
                  )}
                </div>

                {balance?.items && balance.items.length > 0 ? (
                  <div className="divide-y">
                    {balance.items.map(charge => (
                      <div
                        key={charge.id}
                        className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCharges.includes(charge.id)}
                          onChange={() => toggleCharge(charge.id)}
                          className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900">{charge.description}</p>
                            <p className="font-semibold text-gray-900">
                              {formatCurrency(charge.balance_due || charge.amount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                            <span>{charge.type}</span>
                            <span>•</span>
                            <span>Due {format(new Date(charge.due_date), 'MMM d, yyyy')}</span>
                            {charge.status === 'partial' && (
                              <>
                                <span>•</span>
                                <span className="text-amber-600">Partial</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <CheckCircle className="mx-auto text-emerald-500 mb-4" size={48} />
                    <h3 className="text-lg font-medium text-gray-900">All Caught Up!</h3>
                    <p className="text-gray-500">You have no outstanding charges</p>
                  </div>
                )}
              </div>

              {/* Payment History */}
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Payment History</h2>
                  <button className="text-violet-600 text-sm font-medium hover:underline flex items-center gap-1">
                    <Download size={16} />
                    Export
                  </button>
                </div>

                {paymentHistory.length > 0 ? (
                  <div className="divide-y">
                    {paymentHistory.map(payment => (
                      <div key={payment.id} className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${
                            payment.status === 'completed'
                              ? 'bg-emerald-100'
                              : payment.status === 'pending'
                              ? 'bg-amber-100'
                              : 'bg-red-100'
                          }`}>
                            {payment.status === 'completed' ? (
                              <CheckCircle size={20} className="text-emerald-600" />
                            ) : payment.status === 'pending' ? (
                              <Clock size={20} className="text-amber-600" />
                            ) : (
                              <AlertCircle size={20} className="text-red-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {formatCurrency(payment.amount)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {format(new Date(payment.created_at), 'MMM d, yyyy h:mm a')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">{payment.payment_method}</p>
                          <p className={`text-sm font-medium ${
                            payment.status === 'completed'
                              ? 'text-emerald-600'
                              : payment.status === 'pending'
                              ? 'text-amber-600'
                              : 'text-red-600'
                          }`}>
                            {payment.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    No payment history yet
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* AutoPay */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <Clock className="text-violet-600" size={20} />
                  </div>
                  <h3 className="font-semibold text-gray-900">AutoPay</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Never miss a payment. Set up automatic payments for your rent.
                </p>
                <Link
                  to="/tenant/payments/autopay"
                  className="block text-center px-4 py-2 bg-violet-100 text-violet-700 rounded-lg font-medium hover:bg-violet-200"
                >
                  Set Up AutoPay
                </Link>
              </div>

              {/* Payment Methods */}
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Payment Methods</h3>
                  <Link to="/tenant/payments/methods" className="text-violet-600 text-sm">
                    Manage
                  </Link>
                </div>
                <div className="p-4 space-y-2">
                  {paymentMethods.map(method => (
                    <div
                      key={method.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <CreditCard size={20} className="text-gray-400" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {method.brand} •••• {method.last_four}
                        </p>
                      </div>
                      {method.is_default && (
                        <Star size={16} className="text-amber-500 fill-current" />
                      )}
                    </div>
                  ))}
                  <Link
                    to="/tenant/payments/methods/add"
                    className="flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg text-gray-500 hover:text-gray-700 hover:border-gray-400"
                  >
                    <Plus size={18} />
                    Add Payment Method
                  </Link>
                </div>
              </div>

              {/* Help */}
              <div className="bg-blue-50 rounded-xl p-6">
                <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
                <p className="text-sm text-blue-700 mb-4">
                  Questions about your charges or payments? Contact our office.
                </p>
                <Link
                  to="/tenant/messages"
                  className="block text-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantPayments;
