// Lease Renewal Workflow Component
// src/features/leases/LeaseRenewalWorkflow.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calendar,
  DollarSign,
  Check,
  X,
  Clock,
  Send,
  Edit,
  ChevronRight,
  AlertTriangle,
  Users,
  Building,
  TrendingUp,
  ArrowRight,
  Loader2,
  Mail,
  MessageSquare
} from 'lucide-react';
import { format, formatDistanceToNow, addMonths, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Lease {
  id: string;
  property_name: string;
  unit_number: string;
  tenant_name: string;
  tenant_email: string;
  current_rent: number;
  start_date: string;
  end_date: string;
  status: 'active' | 'expiring' | 'expired';
  renewal_status?: 'pending' | 'offer_sent' | 'negotiating' | 'accepted' | 'declined' | 'renewed';
  renewal_offer?: RenewalOffer;
}

interface RenewalOffer {
  id: string;
  new_rent: number;
  rent_increase_percent: number;
  new_term_months: number;
  new_end_date: string;
  incentives?: string[];
  sent_at?: string;
  response_deadline?: string;
  tenant_response?: 'pending' | 'accepted' | 'declined' | 'counter';
  counter_offer?: {
    requested_rent: number;
    requested_term_months: number;
    notes?: string;
  };
}

const leaseRenewalApi = {
  getExpiringLeases: async (daysAhead: number = 90): Promise<Lease[]> => {
    const response = await apiClient.get('/leases/expiring', { params: { days_ahead: daysAhead } });
    return response.data;
  },
  createRenewalOffer: async (leaseId: string, offer: Partial<RenewalOffer>): Promise<RenewalOffer> => {
    const response = await apiClient.post(`/leases/${leaseId}/renewal-offer`, offer);
    return response.data;
  },
  sendRenewalOffer: async (leaseId: string): Promise<void> => {
    await apiClient.post(`/leases/${leaseId}/renewal-offer/send`);
  },
  acceptCounterOffer: async (leaseId: string): Promise<void> => {
    await apiClient.post(`/leases/${leaseId}/renewal-offer/accept-counter`);
  },
  declineRenewal: async (leaseId: string, reason?: string): Promise<void> => {
    await apiClient.post(`/leases/${leaseId}/renewal-offer/decline`, { reason });
  },
  generateRenewalLease: async (leaseId: string): Promise<{ document_url: string }> => {
    const response = await apiClient.post(`/leases/${leaseId}/generate-renewal`);
    return response.data;
  }
};

export const LeaseRenewalWorkflow: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [selectedLease, setSelectedLease] = useState<Lease | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [daysFilter, setDaysFilter] = useState(90);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadLeases();
  }, [daysFilter]);

  const loadLeases = async () => {
    try {
      setLoading(true);
      const data = await leaseRenewalApi.getExpiringLeases(daysFilter);
      setLeases(data);
    } catch (error) {
      showToast('Failed to load expiring leases', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (lease: Lease) => {
    const daysUntilExpiry = differenceInDays(new Date(lease.end_date), new Date());
    
    if (lease.renewal_status === 'renewed') {
      return <Badge className="bg-emerald-100 text-emerald-700">Renewed</Badge>;
    }
    if (lease.renewal_status === 'declined') {
      return <Badge className="bg-red-100 text-red-700">Declined</Badge>;
    }
    if (lease.renewal_status === 'accepted') {
      return <Badge className="bg-blue-100 text-blue-700">Accepted</Badge>;
    }
    if (lease.renewal_status === 'negotiating') {
      return <Badge className="bg-amber-100 text-amber-700">Negotiating</Badge>;
    }
    if (lease.renewal_status === 'offer_sent') {
      return <Badge className="bg-violet-100 text-violet-700">Offer Sent</Badge>;
    }
    if (daysUntilExpiry <= 30) {
      return <Badge className="bg-red-100 text-red-700">Urgent</Badge>;
    }
    if (daysUntilExpiry <= 60) {
      return <Badge className="bg-amber-100 text-amber-700">Expiring Soon</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-700">Upcoming</Badge>;
  };

  const filteredLeases = leases.filter(lease => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return !lease.renewal_status || lease.renewal_status === 'pending';
    return lease.renewal_status === statusFilter;
  });

  const stats = {
    total: leases.length,
    pending: leases.filter(l => !l.renewal_status || l.renewal_status === 'pending').length,
    offersSent: leases.filter(l => l.renewal_status === 'offer_sent').length,
    negotiating: leases.filter(l => l.renewal_status === 'negotiating').length,
    accepted: leases.filter(l => l.renewal_status === 'accepted' || l.renewal_status === 'renewed').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lease Renewals</h1>
          <p className="text-gray-500 mt-1">Manage upcoming lease expirations and renewals</p>
        </div>
        <select
          value={daysFilter}
          onChange={(e) => setDaysFilter(parseInt(e.target.value))}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
        >
          <option value={30}>Next 30 days</option>
          <option value={60}>Next 60 days</option>
          <option value={90}>Next 90 days</option>
          <option value={180}>Next 6 months</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Expiring</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
          <p className="text-sm text-gray-500">Pending Action</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-violet-600">{stats.offersSent}</p>
          <p className="text-sm text-gray-500">Offers Sent</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.negotiating}</p>
          <p className="text-sm text-gray-500">Negotiating</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">{stats.accepted}</p>
          <p className="text-sm text-gray-500">Accepted/Renewed</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {['all', 'pending', 'offer_sent', 'negotiating', 'accepted', 'declined'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              statusFilter === status
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Leases List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredLeases.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Leases Found</h3>
            <p className="text-gray-500 mt-1">No leases match your current filters</p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredLeases.map(lease => {
              const daysUntilExpiry = differenceInDays(new Date(lease.end_date), new Date());
              
              return (
                <div key={lease.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-gray-100 rounded-lg">
                        <FileText className="text-gray-600" size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">{lease.tenant_name}</h3>
                          {getStatusBadge(lease)}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {lease.property_name} • Unit {lease.unit_number}
                        </p>
                        <div className="flex items-center gap-6 mt-2 text-sm">
                          <span className="flex items-center gap-1 text-gray-500">
                            <DollarSign size={14} />
                            ${lease.current_rent.toLocaleString()}/mo
                          </span>
                          <span className="flex items-center gap-1 text-gray-500">
                            <Calendar size={14} />
                            Expires {format(new Date(lease.end_date), 'MMM d, yyyy')}
                          </span>
                          <span className={`flex items-center gap-1 font-medium ${
                            daysUntilExpiry <= 30 ? 'text-red-600' : 
                            daysUntilExpiry <= 60 ? 'text-amber-600' : 'text-gray-600'
                          }`}>
                            <Clock size={14} />
                            {daysUntilExpiry} days left
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!lease.renewal_status || lease.renewal_status === 'pending' ? (
                        <button
                          onClick={() => {
                            setSelectedLease(lease);
                            setShowOfferModal(true);
                          }}
                          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
                        >
                          <Send size={16} />
                          Create Offer
                        </button>
                      ) : lease.renewal_status === 'offer_sent' ? (
                        <button
                          onClick={() => setSelectedLease(lease)}
                          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                        >
                          View Offer
                        </button>
                      ) : lease.renewal_status === 'negotiating' ? (
                        <>
                          <button
                            onClick={() => setSelectedLease(lease)}
                            className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
                          >
                            Review Counter
                          </button>
                        </>
                      ) : lease.renewal_status === 'accepted' ? (
                        <button
                          onClick={async () => {
                            const result = await leaseRenewalApi.generateRenewalLease(lease.id);
                            window.open(result.document_url, '_blank');
                          }}
                          className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 flex items-center gap-2"
                        >
                          <FileText size={16} />
                          Generate Lease
                        </button>
                      ) : null}
                      
                      <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>

                  {/* Renewal Offer Details */}
                  {lease.renewal_offer && (
                    <div className="mt-4 ml-16 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">Renewal Offer</p>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                            <span>
                              New Rent: ${lease.renewal_offer.new_rent.toLocaleString()}/mo
                              <span className={`ml-1 ${lease.renewal_offer.rent_increase_percent > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                ({lease.renewal_offer.rent_increase_percent > 0 ? '+' : ''}{lease.renewal_offer.rent_increase_percent}%)
                              </span>
                            </span>
                            <span>Term: {lease.renewal_offer.new_term_months} months</span>
                          </div>
                        </div>
                        {lease.renewal_offer.counter_offer && (
                          <div className="text-right">
                            <p className="text-sm font-medium text-amber-600">Counter Offer Received</p>
                            <p className="text-sm text-gray-500">
                              Requested: ${lease.renewal_offer.counter_offer.requested_rent.toLocaleString()}/mo
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Renewal Offer Modal */}
      {selectedLease && (
        <RenewalOfferModal
          isOpen={showOfferModal}
          onClose={() => {
            setShowOfferModal(false);
            setSelectedLease(null);
          }}
          lease={selectedLease}
          onOfferSent={() => {
            setShowOfferModal(false);
            setSelectedLease(null);
            loadLeases();
          }}
        />
      )}
    </div>
  );
};

// Renewal Offer Modal
interface RenewalOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  lease: Lease;
  onOfferSent: () => void;
}

const RenewalOfferModal: React.FC<RenewalOfferModalProps> = ({
  isOpen,
  onClose,
  lease,
  onOfferSent
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'configure' | 'preview' | 'send'>('configure');
  const [offer, setOffer] = useState({
    new_rent: Math.round(lease.current_rent * 1.03),
    rent_increase_percent: 3,
    new_term_months: 12,
    incentives: [] as string[],
    response_deadline_days: 14
  });

  const calculateIncrease = (newRent: number) => {
    return Math.round(((newRent - lease.current_rent) / lease.current_rent) * 100 * 10) / 10;
  };

  const handleRentChange = (value: number) => {
    setOffer(prev => ({
      ...prev,
      new_rent: value,
      rent_increase_percent: calculateIncrease(value)
    }));
  };

  const handlePercentChange = (percent: number) => {
    const newRent = Math.round(lease.current_rent * (1 + percent / 100));
    setOffer(prev => ({
      ...prev,
      new_rent: newRent,
      rent_increase_percent: percent
    }));
  };

  const toggleIncentive = (incentive: string) => {
    setOffer(prev => ({
      ...prev,
      incentives: prev.incentives.includes(incentive)
        ? prev.incentives.filter(i => i !== incentive)
        : [...prev.incentives, incentive]
    }));
  };

  const handleSend = async () => {
    try {
      setLoading(true);
      await leaseRenewalApi.createRenewalOffer(lease.id, {
        new_rent: offer.new_rent,
        rent_increase_percent: offer.rent_increase_percent,
        new_term_months: offer.new_term_months,
        incentives: offer.incentives,
        new_end_date: format(addMonths(new Date(lease.end_date), offer.new_term_months), 'yyyy-MM-dd')
      });
      await leaseRenewalApi.sendRenewalOffer(lease.id);
      showToast('Renewal offer sent to tenant', 'success');
      onOfferSent();
    } catch (error) {
      showToast('Failed to send renewal offer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const incentiveOptions = [
    'One month free rent',
    'Free carpet cleaning',
    'Free parking for 6 months',
    'Appliance upgrade',
    'Paint refresh',
    'No rent increase first 6 months'
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Renewal Offer" size="lg">
      <div className="space-y-6">
        {/* Lease Info */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg">
              <Users className="text-gray-600" size={20} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{lease.tenant_name}</p>
              <p className="text-sm text-gray-500">
                {lease.property_name} • Unit {lease.unit_number}
              </p>
            </div>
            <div className="ml-auto text-right">
              <p className="font-semibold text-gray-900">${lease.current_rent.toLocaleString()}/mo</p>
              <p className="text-sm text-gray-500">Current Rent</p>
            </div>
          </div>
        </div>

        {/* Rent Adjustment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            New Monthly Rent
          </label>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="number"
                value={offer.new_rent}
                onChange={(e) => handleRentChange(parseInt(e.target.value))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div className="flex items-center gap-2">
              {[-2, 0, 3, 5].map(percent => (
                <button
                  key={percent}
                  onClick={() => handlePercentChange(percent)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    Math.round(offer.rent_increase_percent) === percent
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {percent > 0 ? '+' : ''}{percent}%
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {offer.rent_increase_percent >= 0 ? 'Increase' : 'Decrease'} of{' '}
            <span className={offer.rent_increase_percent >= 0 ? 'text-red-600' : 'text-emerald-600'}>
              {offer.rent_increase_percent >= 0 ? '+' : ''}{offer.rent_increase_percent}%
            </span>{' '}
            (${Math.abs(offer.new_rent - lease.current_rent).toLocaleString()}/mo)
          </p>
        </div>

        {/* Lease Term */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            New Lease Term
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[6, 12, 18, 24].map(months => (
              <button
                key={months}
                onClick={() => setOffer(prev => ({ ...prev, new_term_months: months }))}
                className={`py-3 rounded-lg text-sm font-medium transition ${
                  offer.new_term_months === months
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {months} months
              </button>
            ))}
          </div>
        </div>

        {/* Incentives */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Incentives (Optional)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {incentiveOptions.map(incentive => (
              <button
                key={incentive}
                onClick={() => toggleIncentive(incentive)}
                className={`p-3 rounded-lg text-sm text-left transition ${
                  offer.incentives.includes(incentive)
                    ? 'bg-violet-100 border-2 border-violet-500 text-violet-700'
                    : 'bg-gray-50 border-2 border-transparent text-gray-600 hover:bg-gray-100'
                }`}
              >
                {incentive}
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-violet-50 rounded-lg p-4">
          <h4 className="font-semibold text-violet-900 mb-2">Offer Summary</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-violet-700">New Monthly Rent:</span>
              <span className="font-medium text-violet-900">${offer.new_rent.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-violet-700">Lease Term:</span>
              <span className="font-medium text-violet-900">{offer.new_term_months} months</span>
            </div>
            <div className="flex justify-between">
              <span className="text-violet-700">New End Date:</span>
              <span className="font-medium text-violet-900">
                {format(addMonths(new Date(lease.end_date), offer.new_term_months), 'MMM d, yyyy')}
              </span>
            </div>
            {offer.incentives.length > 0 && (
              <div className="flex justify-between">
                <span className="text-violet-700">Incentives:</span>
                <span className="font-medium text-violet-900">{offer.incentives.length} included</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            Send Offer
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default LeaseRenewalWorkflow;
