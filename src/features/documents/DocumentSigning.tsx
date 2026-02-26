// Document Signing Component
// src/features/documents/DocumentSigning.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Send,
  Download,
  Eye,
  CheckCircle,
  Clock,
  AlertTriangle,
  X,
  User,
  Mail,
  Calendar,
  Loader2,
  Pen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Search,
  Filter,
  RefreshCw,
  Link as LinkIcon,
  Copy,
  ExternalLink
} from 'lucide-react';
import { format, parseISO, differenceInDays, differenceInHours } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface SigningRequest {
  id: string;
  document_id: string;
  document_name: string;
  document_type: 'lease' | 'addendum' | 'notice' | 'agreement' | 'other';
  status: 'draft' | 'pending' | 'partially_signed' | 'completed' | 'declined' | 'expired' | 'voided';
  signers: Signer[];
  created_at: string;
  sent_at?: string;
  completed_at?: string;
  expires_at?: string;
  property_id?: string;
  property_name?: string;
  unit_id?: string;
  unit_number?: string;
  message?: string;
  reminder_days: number;
  created_by: string;
}

interface Signer {
  id: string;
  name: string;
  email: string;
  role: 'tenant' | 'landlord' | 'guarantor' | 'witness' | 'other';
  order: number;
  status: 'pending' | 'sent' | 'viewed' | 'signed' | 'declined';
  signed_at?: string;
  viewed_at?: string;
  ip_address?: string;
  signature_data?: string;
}

interface SigningAuditLog {
  id: string;
  action: string;
  actor_name: string;
  actor_email: string;
  timestamp: string;
  ip_address?: string;
  details?: string;
}

const signingApi = {
  getRequests: async (filters?: any): Promise<SigningRequest[]> => {
    const response = await apiClient.get('/signing-requests', { params: filters });
    return response.data;
  },
  getRequest: async (id: string): Promise<SigningRequest> => {
    const response = await apiClient.get(`/signing-requests/${id}`);
    return response.data;
  },
  createRequest: async (data: any): Promise<SigningRequest> => {
    const response = await apiClient.post('/signing-requests', data);
    return response.data;
  },
  sendRequest: async (id: string): Promise<void> => {
    await apiClient.post(`/signing-requests/${id}/send`);
  },
  cancelRequest: async (id: string): Promise<void> => {
    await apiClient.post(`/signing-requests/${id}/cancel`);
  },
  resendToSigner: async (requestId: string, signerId: string): Promise<void> => {
    await apiClient.post(`/signing-requests/${requestId}/signers/${signerId}/resend`);
  },
  downloadDocument: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/signing-requests/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },
  getAuditLog: async (id: string): Promise<SigningAuditLog[]> => {
    const response = await apiClient.get(`/signing-requests/${id}/audit-log`);
    return response.data;
  },
  getSigningLink: async (requestId: string, signerId: string): Promise<string> => {
    const response = await apiClient.get(`/signing-requests/${requestId}/signers/${signerId}/link`);
    return response.data.url;
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700', icon: FileText },
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
  partially_signed: { label: 'Partially Signed', color: 'bg-blue-100 text-blue-700', icon: Pen },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  declined: { label: 'Declined', color: 'bg-red-100 text-red-700', icon: X },
  expired: { label: 'Expired', color: 'bg-gray-100 text-gray-500', icon: AlertTriangle },
  voided: { label: 'Voided', color: 'bg-gray-100 text-gray-500', icon: X }
};

const signerStatusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-600' },
  sent: { label: 'Sent', color: 'bg-blue-100 text-blue-700' },
  viewed: { label: 'Viewed', color: 'bg-amber-100 text-amber-700' },
  signed: { label: 'Signed', color: 'bg-emerald-100 text-emerald-700' },
  declined: { label: 'Declined', color: 'bg-red-100 text-red-700' }
};

export const DocumentSigning: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<SigningRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedRequest, setSelectedRequest] = useState<SigningRequest | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await signingApi.getRequests({
        status: statusFilter || undefined
      });
      setRequests(data);
    } catch (error) {
      showToast('Failed to load signing requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (request: SigningRequest) => {
    try {
      await signingApi.sendRequest(request.id);
      showToast('Document sent for signing', 'success');
      loadRequests();
    } catch (error) {
      showToast('Failed to send document', 'error');
    }
  };

  const handleCancel = async (request: SigningRequest) => {
    if (!confirm('Cancel this signing request? Signers will be notified.')) return;
    
    try {
      await signingApi.cancelRequest(request.id);
      showToast('Signing request cancelled', 'success');
      loadRequests();
    } catch (error) {
      showToast('Failed to cancel request', 'error');
    }
  };

  const handleDownload = async (request: SigningRequest) => {
    try {
      const blob = await signingApi.downloadDocument(request.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${request.document_name}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Download failed', 'error');
    }
  };

  const filteredRequests = requests.filter(request => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        request.document_name.toLowerCase().includes(query) ||
        request.property_name?.toLowerCase().includes(query) ||
        request.signers.some(s => s.name.toLowerCase().includes(query))
      );
    }
    return true;
  });

  const stats = {
    pending: requests.filter(r => r.status === 'pending' || r.status === 'partially_signed').length,
    completed: requests.filter(r => r.status === 'completed').length,
    expiringSoon: requests.filter(r => {
      if (!r.expires_at || r.status === 'completed') return false;
      return differenceInDays(parseISO(r.expires_at), new Date()) <= 3;
    }).length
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
          <h1 className="text-2xl font-bold text-gray-900">Document Signing</h1>
          <p className="text-gray-500 mt-1">Send and track e-signature requests</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Signing Request
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{requests.length}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <FileText className="text-violet-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Awaiting Signature</p>
              <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <Clock className="text-amber-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <CheckCircle className="text-emerald-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Expiring Soon</p>
              <p className="text-2xl font-bold text-red-600">{stats.expiringSoon}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="text-red-600" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['', 'pending', 'partially_signed', 'completed', 'declined'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === '' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Document</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Signers</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Sent</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Expires</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredRequests.map(request => {
              const status = statusConfig[request.status];
              const StatusIcon = status.icon;
              const signedCount = request.signers.filter(s => s.status === 'signed').length;
              const totalSigners = request.signers.length;
              const isExpiringSoon = request.expires_at && 
                differenceInDays(parseISO(request.expires_at), new Date()) <= 3 &&
                request.status !== 'completed';

              return (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{request.document_name}</p>
                      {request.property_name && (
                        <p className="text-sm text-gray-500">
                          {request.property_name}
                          {request.unit_number && ` - Unit ${request.unit_number}`}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {request.signers.slice(0, 3).map((signer, i) => (
                          <div
                            key={signer.id}
                            className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium ${
                              signer.status === 'signed' ? 'bg-emerald-100 text-emerald-700' :
                              signer.status === 'viewed' ? 'bg-amber-100 text-amber-700' :
                              'bg-gray-100 text-gray-600'
                            }`}
                            title={`${signer.name} - ${signerStatusConfig[signer.status].label}`}
                          >
                            {signer.name.charAt(0)}
                          </div>
                        ))}
                      </div>
                      <span className="text-sm text-gray-500">
                        {signedCount}/{totalSigners} signed
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>
                      <StatusIcon size={14} className="mr-1" />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">
                    {request.sent_at ? format(parseISO(request.sent_at), 'MMM d, yyyy') : '-'}
                  </td>
                  <td className="px-4 py-4">
                    {request.expires_at ? (
                      <span className={`text-sm ${isExpiringSoon ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                        {format(parseISO(request.expires_at), 'MMM d, yyyy')}
                        {isExpiringSoon && ' ⚠️'}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowDetailModal(true);
                        }}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      {request.status === 'draft' && (
                        <button
                          onClick={() => handleSend(request)}
                          className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                        >
                          Send
                        </button>
                      )}
                      {request.status === 'completed' && (
                        <button
                          onClick={() => handleDownload(request)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                      )}
                      {['pending', 'partially_signed'].includes(request.status) && (
                        <button
                          onClick={() => handleCancel(request)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Cancel"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredRequests.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Signing Requests</h3>
            <p className="text-gray-500 mt-1">Create a new request to get started</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateSigningModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadRequests();
          }}
        />
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedRequest && (
        <SigningDetailModal
          request={selectedRequest}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedRequest(null);
          }}
          onUpdated={loadRequests}
        />
      )}
    </div>
  );
};

// Create Signing Modal
interface CreateSigningModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateSigningModal: React.FC<CreateSigningModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    document_name: '',
    document_type: 'lease',
    property_id: '',
    unit_id: '',
    message: '',
    expires_in_days: 14,
    reminder_days: 3,
    signers: [{ name: '', email: '', role: 'tenant', order: 1 }]
  });

  const addSigner = () => {
    setFormData(prev => ({
      ...prev,
      signers: [...prev.signers, { 
        name: '', 
        email: '', 
        role: 'tenant', 
        order: prev.signers.length + 1 
      }]
    }));
  };

  const removeSigner = (index: number) => {
    setFormData(prev => ({
      ...prev,
      signers: prev.signers.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await signingApi.createRequest(formData);
      showToast('Signing request created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Signing Request" size="lg">
      <div className="space-y-6">
        {/* Steps */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <button
                onClick={() => setStep(s)}
                className={`w-8 h-8 rounded-full flex items-center justify-center font-medium transition ${
                  step === s
                    ? 'bg-violet-600 text-white'
                    : step > s
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {step > s ? <CheckCircle size={16} /> : s}
              </button>
              {s < 3 && (
                <div className={`flex-1 h-1 rounded ${step > s ? 'bg-emerald-200' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Document */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Document Name</label>
              <input
                type="text"
                value={formData.document_name}
                onChange={(e) => setFormData(prev => ({ ...prev, document_name: e.target.value }))}
                required
                placeholder="e.g., Lease Agreement - Unit 101"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
              <select
                value={formData.document_type}
                onChange={(e) => setFormData(prev => ({ ...prev, document_type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="lease">Lease Agreement</option>
                <option value="addendum">Lease Addendum</option>
                <option value="notice">Notice</option>
                <option value="agreement">Other Agreement</option>
              </select>
            </div>

            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
              <FileText className="mx-auto text-gray-400 mb-2" size={32} />
              <p className="text-sm text-gray-600">Drag & drop document or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">PDF, DOC, or DOCX up to 10MB</p>
            </div>
          </div>
        )}

        {/* Step 2: Signers */}
        {step === 2 && (
          <div className="space-y-4">
            {formData.signers.map((signer, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-900">Signer {index + 1}</span>
                  {formData.signers.length > 1 && (
                    <button
                      onClick={() => removeSigner(index)}
                      className="p-1 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={signer.name}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        signers: prev.signers.map((s, i) => 
                          i === index ? { ...s, name: e.target.value } : s
                        )
                      }));
                    }}
                    placeholder="Name"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                  <input
                    type="email"
                    value={signer.email}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        signers: prev.signers.map((s, i) => 
                          i === index ? { ...s, email: e.target.value } : s
                        )
                      }));
                    }}
                    placeholder="Email"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                  <select
                    value={signer.role}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        signers: prev.signers.map((s, i) => 
                          i === index ? { ...s, role: e.target.value } : s
                        )
                      }));
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="tenant">Tenant</option>
                    <option value="landlord">Landlord</option>
                    <option value="guarantor">Guarantor</option>
                    <option value="witness">Witness</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            ))}
            <button
              onClick={addSigner}
              className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-violet-500 hover:text-violet-500 flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Add Signer
            </button>
          </div>
        )}

        {/* Step 3: Settings */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message to Signers</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                rows={3}
                placeholder="Optional message to include in the signing invitation..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expires In</label>
                <select
                  value={formData.expires_in_days}
                  onChange={(e) => setFormData(prev => ({ ...prev, expires_in_days: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value={7}>7 days</option>
                  <option value={14}>14 days</option>
                  <option value={30}>30 days</option>
                  <option value={60}>60 days</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Send Reminders</label>
                <select
                  value={formData.reminder_days}
                  onChange={(e) => setFormData(prev => ({ ...prev, reminder_days: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value={0}>No reminders</option>
                  <option value={1}>Daily</option>
                  <option value={3}>Every 3 days</option>
                  <option value={7}>Weekly</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={() => step < 3 ? setStep(step + 1) : handleSubmit()}
            disabled={loading || (step === 1 && !formData.document_name)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {step === 3 ? 'Create & Send' : 'Next'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Signing Detail Modal
interface SigningDetailModalProps {
  request: SigningRequest;
  onClose: () => void;
  onUpdated: () => void;
}

const SigningDetailModal: React.FC<SigningDetailModalProps> = ({ request, onClose, onUpdated }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'signers' | 'activity'>('signers');
  const [auditLog, setAuditLog] = useState<SigningAuditLog[]>([]);
  const [loadingLog, setLoadingLog] = useState(false);

  useEffect(() => {
    if (activeTab === 'activity') {
      loadAuditLog();
    }
  }, [activeTab]);

  const loadAuditLog = async () => {
    try {
      setLoadingLog(true);
      const log = await signingApi.getAuditLog(request.id);
      setAuditLog(log);
    } catch (error) {
      // Handle error
    } finally {
      setLoadingLog(false);
    }
  };

  const handleResend = async (signerId: string) => {
    try {
      await signingApi.resendToSigner(request.id, signerId);
      showToast('Reminder sent', 'success');
      onUpdated();
    } catch (error) {
      showToast('Failed to send reminder', 'error');
    }
  };

  const handleCopyLink = async (signerId: string) => {
    try {
      const link = await signingApi.getSigningLink(request.id, signerId);
      await navigator.clipboard.writeText(link);
      showToast('Link copied to clipboard', 'success');
    } catch (error) {
      showToast('Failed to get link', 'error');
    }
  };

  const status = statusConfig[request.status];
  const StatusIcon = status.icon;

  return (
    <Modal isOpen={true} onClose={onClose} title={request.document_name} size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-violet-100 rounded-xl">
              <FileText className="text-violet-600" size={24} />
            </div>
            <div>
              <Badge className={status.color}>
                <StatusIcon size={14} className="mr-1" />
                {status.label}
              </Badge>
              {request.property_name && (
                <p className="text-sm text-gray-500 mt-1">
                  {request.property_name}
                  {request.unit_number && ` - Unit ${request.unit_number}`}
                </p>
              )}
            </div>
          </div>
          <div className="text-right text-sm text-gray-500">
            <p>Created {format(parseISO(request.created_at), 'MMM d, yyyy')}</p>
            {request.expires_at && (
              <p>Expires {format(parseISO(request.expires_at), 'MMM d, yyyy')}</p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {[
            { id: 'signers', label: 'Signers' },
            { id: 'activity', label: 'Activity Log' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Signers Tab */}
        {activeTab === 'signers' && (
          <div className="space-y-3">
            {request.signers.map((signer, index) => {
              const signerStatus = signerStatusConfig[signer.status];

              return (
                <div key={signer.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="text-gray-600" size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">{signer.name}</p>
                        <Badge className={signerStatus.color}>{signerStatus.label}</Badge>
                      </div>
                      <p className="text-sm text-gray-500">{signer.email}</p>
                      {signer.signed_at && (
                        <p className="text-xs text-emerald-600 mt-1">
                          Signed on {format(parseISO(signer.signed_at), 'MMM d, yyyy h:mm a')}
                        </p>
                      )}
                    </div>
                  </div>
                  {['pending', 'sent', 'viewed'].includes(signer.status) && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyLink(signer.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                        title="Copy signing link"
                      >
                        <LinkIcon size={16} />
                      </button>
                      <button
                        onClick={() => handleResend(signer.id)}
                        className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        Resend
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {loadingLog ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-violet-600" size={24} />
              </div>
            ) : (
              auditLog.map(log => (
                <div key={log.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                  <div className="p-1.5 bg-gray-100 rounded-full">
                    <CheckCircle className="text-gray-500" size={14} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{log.action}</p>
                    <p className="text-xs text-gray-500">
                      {log.actor_name} • {format(parseISO(log.timestamp), 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default DocumentSigning;
