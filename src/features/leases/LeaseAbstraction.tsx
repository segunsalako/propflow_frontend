// Lease Abstraction Component
// src/features/leases/LeaseAbstraction.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Upload,
  Download,
  Eye,
  Edit,
  CheckCircle,
  AlertTriangle,
  Clock,
  Calendar,
  DollarSign,
  User,
  Building,
  Tag,
  Filter,
  RefreshCw,
  Loader2,
  ChevronRight,
  ChevronDown,
  Copy,
  Sparkles,
  FileCheck,
  AlertCircle,
  Info,
  X
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface LeaseAbstract {
  id: string;
  lease_id: string;
  property_name: string;
  unit_number: string;
  tenant_name: string;
  status: 'pending' | 'processing' | 'review' | 'approved' | 'error';
  document_url: string;
  document_name: string;
  uploaded_at: string;
  processed_at?: string;
  approved_at?: string;
  approved_by?: string;
  extracted_data: ExtractedLeaseData;
  confidence_scores: Record<string, number>;
  flags: AbstractFlag[];
  notes?: string;
}

interface ExtractedLeaseData {
  // Parties
  landlord_name: string;
  landlord_address: string;
  tenant_names: string[];
  guarantor_name?: string;
  
  // Property
  property_address: string;
  unit_description: string;
  square_footage?: number;
  parking_spaces?: number;
  storage_unit?: string;
  
  // Term
  lease_type: 'fixed' | 'month_to_month' | 'year_to_year';
  start_date: string;
  end_date: string;
  renewal_terms?: string;
  notice_period_days: number;
  
  // Financial
  base_rent: number;
  rent_due_day: number;
  security_deposit: number;
  pet_deposit?: number;
  last_month_rent?: number;
  rent_escalation?: string;
  late_fee_amount: number;
  late_fee_grace_period: number;
  nsf_fee?: number;
  
  // Utilities
  utilities_included: string[];
  utilities_tenant_responsible: string[];
  
  // Rules & Restrictions
  occupancy_limit: number;
  pets_allowed: boolean;
  pet_restrictions?: string;
  smoking_allowed: boolean;
  subletting_allowed: boolean;
  alterations_allowed: boolean;
  
  // Maintenance
  tenant_maintenance_responsibilities: string[];
  landlord_maintenance_responsibilities: string[];
  
  // Insurance
  renters_insurance_required: boolean;
  minimum_coverage?: number;
  
  // Special Clauses
  special_provisions: string[];
  addenda: string[];
}

interface AbstractFlag {
  id: string;
  field: string;
  type: 'missing' | 'low_confidence' | 'unusual' | 'requires_review';
  message: string;
  severity: 'info' | 'warning' | 'error';
}

const abstractApi = {
  getAbstracts: async (status?: string): Promise<LeaseAbstract[]> => {
    const response = await apiClient.get('/lease-abstracts', { params: { status } });
    return response.data;
  },
  getAbstract: async (id: string): Promise<LeaseAbstract> => {
    const response = await apiClient.get(`/lease-abstracts/${id}`);
    return response.data;
  },
  uploadDocument: async (leaseId: string, file: File): Promise<LeaseAbstract> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('lease_id', leaseId);
    const response = await apiClient.post('/lease-abstracts/upload', formData);
    return response.data;
  },
  processDocument: async (id: string): Promise<LeaseAbstract> => {
    const response = await apiClient.post(`/lease-abstracts/${id}/process`);
    return response.data;
  },
  updateAbstract: async (id: string, data: Partial<ExtractedLeaseData>): Promise<LeaseAbstract> => {
    const response = await apiClient.patch(`/lease-abstracts/${id}`, data);
    return response.data;
  },
  approveAbstract: async (id: string): Promise<void> => {
    await apiClient.post(`/lease-abstracts/${id}/approve`);
  },
  exportAbstract: async (id: string, format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get(`/lease-abstracts/${id}/export`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: Loader2 },
  review: { label: 'Needs Review', color: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
  approved: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  error: { label: 'Error', color: 'bg-red-100 text-red-700', icon: AlertCircle }
};

export const LeaseAbstraction: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [abstracts, setAbstracts] = useState<LeaseAbstract[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAbstract, setSelectedAbstract] = useState<LeaseAbstract | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    loadAbstracts();
  }, [statusFilter]);

  const loadAbstracts = async () => {
    try {
      setLoading(true);
      const data = await abstractApi.getAbstracts(
        statusFilter !== 'all' ? statusFilter : undefined
      );
      setAbstracts(data);
    } catch (error) {
      showToast('Failed to load abstracts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (abstract: LeaseAbstract) => {
    try {
      await abstractApi.processDocument(abstract.id);
      showToast('Processing started', 'success');
      loadAbstracts();
    } catch (error) {
      showToast('Failed to process document', 'error');
    }
  };

  const handleApprove = async (abstract: LeaseAbstract) => {
    try {
      await abstractApi.approveAbstract(abstract.id);
      showToast('Abstract approved', 'success');
      loadAbstracts();
      setSelectedAbstract(null);
    } catch (error) {
      showToast('Failed to approve abstract', 'error');
    }
  };

  const handleExport = async (abstract: LeaseAbstract, format: 'pdf' | 'xlsx') => {
    try {
      const blob = await abstractApi.exportAbstract(abstract.id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lease-abstract-${abstract.unit_number}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Abstract exported', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const filteredAbstracts = abstracts.filter(abstract => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        abstract.tenant_name.toLowerCase().includes(query) ||
        abstract.property_name.toLowerCase().includes(query) ||
        abstract.unit_number.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: abstracts.length,
    pending: abstracts.filter(a => a.status === 'pending').length,
    review: abstracts.filter(a => a.status === 'review').length,
    approved: abstracts.filter(a => a.status === 'approved').length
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
          <h1 className="text-2xl font-bold text-gray-900">Lease Abstraction</h1>
          <p className="text-gray-500 mt-1">AI-powered lease document analysis</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Upload size={18} />
          Upload Document
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Abstracts</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <FileText className="text-violet-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-gray-600">{stats.pending}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-xl">
              <Clock className="text-gray-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Needs Review</p>
              <p className="text-2xl font-bold text-amber-600">{stats.review}</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <AlertTriangle className="text-amber-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Approved</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.approved}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <CheckCircle className="text-emerald-600" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by tenant, property, or unit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'pending', 'processing', 'review', 'approved'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Abstracts List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property / Unit</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tenant</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Document</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Flags</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredAbstracts.map(abstract => {
              const status = statusConfig[abstract.status];
              const StatusIcon = status.icon;
              const errorFlags = abstract.flags.filter(f => f.severity === 'error').length;
              const warningFlags = abstract.flags.filter(f => f.severity === 'warning').length;

              return (
                <tr key={abstract.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{abstract.property_name}</p>
                      <p className="text-sm text-gray-500">Unit {abstract.unit_number}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900">{abstract.tenant_name}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <FileText className="text-gray-400" size={16} />
                      <span className="text-sm text-gray-600 truncate max-w-[200px]">
                        {abstract.document_name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>
                      <StatusIcon size={14} className={`mr-1 ${abstract.status === 'processing' ? 'animate-spin' : ''}`} />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {errorFlags > 0 && (
                        <Badge className="bg-red-100 text-red-700">
                          {errorFlags} errors
                        </Badge>
                      )}
                      {warningFlags > 0 && (
                        <Badge className="bg-amber-100 text-amber-700">
                          {warningFlags} warnings
                        </Badge>
                      )}
                      {errorFlags === 0 && warningFlags === 0 && abstract.status === 'approved' && (
                        <CheckCircle className="text-emerald-500" size={18} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {abstract.status === 'pending' && (
                        <button
                          onClick={() => handleProcess(abstract)}
                          className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700 flex items-center gap-1"
                        >
                          <Sparkles size={14} />
                          Process
                        </button>
                      )}
                      {(abstract.status === 'review' || abstract.status === 'approved') && (
                        <>
                          <button
                            onClick={() => setSelectedAbstract(abstract)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleExport(abstract, 'pdf')}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                            title="Export PDF"
                          >
                            <Download size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredAbstracts.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Abstracts Found</h3>
            <p className="text-gray-500 mt-1">Upload lease documents to get started</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadDocumentModal
          onClose={() => setShowUploadModal(false)}
          onUploaded={() => {
            setShowUploadModal(false);
            loadAbstracts();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedAbstract && (
        <AbstractDetailModal
          abstract={selectedAbstract}
          onClose={() => setSelectedAbstract(null)}
          onApprove={() => handleApprove(selectedAbstract)}
          onSaved={() => {
            loadAbstracts();
          }}
        />
      )}
    </div>
  );
};

// Upload Document Modal
interface UploadDocumentModalProps {
  onClose: () => void;
  onUploaded: () => void;
}

const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({ onClose, onUploaded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [leaseId, setLeaseId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
    } else {
      showToast('Please upload a PDF file', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !leaseId) return;
    
    try {
      setLoading(true);
      await abstractApi.uploadDocument(leaseId, file);
      showToast('Document uploaded', 'success');
      onUploaded();
    } catch (error) {
      showToast('Failed to upload document', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Upload Lease Document" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Lease
          </label>
          <select
            value={leaseId}
            onChange={(e) => setLeaseId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select a lease...</option>
            <option value="1">Sunset Apartments #101 - John Smith</option>
            <option value="2">Downtown Plaza #205 - Jane Doe</option>
            <option value="3">Harbor View #302 - Bob Johnson</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lease Document (PDF)
          </label>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
              dragOver ? 'border-violet-500 bg-violet-50' : 'border-gray-300'
            }`}
          >
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileCheck className="text-emerald-500" size={24} />
                <span className="font-medium text-gray-900">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="p-1 text-gray-400 hover:text-red-500"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                <p className="text-gray-600">Drag and drop PDF here, or</p>
                <label className="mt-2 inline-block px-4 py-2 bg-violet-100 text-violet-700 rounded-lg cursor-pointer hover:bg-violet-200">
                  Browse Files
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </>
            )}
          </div>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg flex items-start gap-3">
          <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-blue-700">
            <p className="font-medium">AI-Powered Extraction</p>
            <p className="mt-1">
              Our AI will automatically extract key lease terms including rent amounts,
              dates, parties, and special provisions. Review and approve before finalizing.
            </p>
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
            disabled={loading || !file || !leaseId}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <Sparkles size={16} />
            Upload & Process
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Abstract Detail Modal
interface AbstractDetailModalProps {
  abstract: LeaseAbstract;
  onClose: () => void;
  onApprove: () => void;
  onSaved: () => void;
}

const AbstractDetailModal: React.FC<AbstractDetailModalProps> = ({
  abstract,
  onClose,
  onApprove,
  onSaved
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'parties' | 'terms' | 'financial' | 'rules' | 'flags'>('parties');
  const [editing, setEditing] = useState(false);
  const [data, setData] = useState(abstract.extracted_data);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getConfidenceColor = (field: string) => {
    const score = abstract.confidence_scores[field] || 0;
    if (score >= 0.9) return 'text-emerald-600';
    if (score >= 0.7) return 'text-amber-600';
    return 'text-red-600';
  };

  const renderField = (label: string, value: any, field: string) => {
    const confidence = abstract.confidence_scores[field];
    
    return (
      <div className="flex items-start justify-between py-2">
        <div className="flex-1">
          <p className="text-sm text-gray-500">{label}</p>
          {editing ? (
            <input
              type="text"
              value={value || ''}
              onChange={(e) => setData(prev => ({ ...prev, [field]: e.target.value }))}
              className="mt-1 w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-violet-500"
            />
          ) : (
            <p className="font-medium text-gray-900">
              {value || <span className="text-gray-400 italic">Not found</span>}
            </p>
          )}
        </div>
        {confidence !== undefined && (
          <span className={`text-xs font-medium ${getConfidenceColor(field)}`}>
            {Math.round(confidence * 100)}%
          </span>
        )}
      </div>
    );
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Lease Abstract" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900">{abstract.property_name} - Unit {abstract.unit_number}</h3>
            <p className="text-gray-500">{abstract.tenant_name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusConfig[abstract.status].color}>
              {statusConfig[abstract.status].label}
            </Badge>
            <button
              onClick={() => setEditing(!editing)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Edit size={18} />
            </button>
          </div>
        </div>

        {/* Flags Alert */}
        {abstract.flags.length > 0 && (
          <div className="space-y-2">
            {abstract.flags.filter(f => f.severity === 'error').map(flag => (
              <div key={flag.id} className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="text-red-500 flex-shrink-0" size={18} />
                <div>
                  <p className="font-medium text-red-800">{flag.field}</p>
                  <p className="text-sm text-red-600">{flag.message}</p>
                </div>
              </div>
            ))}
            {abstract.flags.filter(f => f.severity === 'warning').map(flag => (
              <div key={flag.id} className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3">
                <AlertTriangle className="text-amber-500 flex-shrink-0" size={18} />
                <div>
                  <p className="font-medium text-amber-800">{flag.field}</p>
                  <p className="text-sm text-amber-600">{flag.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {[
            { id: 'parties', label: 'Parties', icon: User },
            { id: 'terms', label: 'Term', icon: Calendar },
            { id: 'financial', label: 'Financial', icon: DollarSign },
            { id: 'rules', label: 'Rules', icon: FileText },
            { id: 'flags', label: `Flags (${abstract.flags.length})`, icon: AlertTriangle }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Parties Tab */}
        {activeTab === 'parties' && (
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Landlord</h4>
              {renderField('Name', data.landlord_name, 'landlord_name')}
              {renderField('Address', data.landlord_address, 'landlord_address')}
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Tenant(s)</h4>
              {data.tenant_names.map((name, i) => (
                <p key={i} className="font-medium text-gray-900">{name}</p>
              ))}
              {data.guarantor_name && renderField('Guarantor', data.guarantor_name, 'guarantor_name')}
            </div>
            <div className="col-span-2 space-y-2">
              <h4 className="font-medium text-gray-900">Property</h4>
              <div className="grid grid-cols-2 gap-4">
                {renderField('Address', data.property_address, 'property_address')}
                {renderField('Unit Description', data.unit_description, 'unit_description')}
                {renderField('Square Footage', data.square_footage, 'square_footage')}
                {renderField('Parking Spaces', data.parking_spaces, 'parking_spaces')}
              </div>
            </div>
          </div>
        )}

        {/* Terms Tab */}
        {activeTab === 'terms' && (
          <div className="grid grid-cols-2 gap-6">
            {renderField('Lease Type', data.lease_type, 'lease_type')}
            {renderField('Start Date', data.start_date ? format(parseISO(data.start_date), 'MMMM d, yyyy') : null, 'start_date')}
            {renderField('End Date', data.end_date ? format(parseISO(data.end_date), 'MMMM d, yyyy') : null, 'end_date')}
            {renderField('Notice Period', `${data.notice_period_days} days`, 'notice_period_days')}
            {renderField('Renewal Terms', data.renewal_terms, 'renewal_terms')}
          </div>
        )}

        {/* Financial Tab */}
        {activeTab === 'financial' && (
          <div className="grid grid-cols-2 gap-6">
            {renderField('Base Rent', formatCurrency(data.base_rent), 'base_rent')}
            {renderField('Rent Due Day', `Day ${data.rent_due_day}`, 'rent_due_day')}
            {renderField('Security Deposit', formatCurrency(data.security_deposit), 'security_deposit')}
            {renderField('Pet Deposit', data.pet_deposit ? formatCurrency(data.pet_deposit) : 'N/A', 'pet_deposit')}
            {renderField('Late Fee', formatCurrency(data.late_fee_amount), 'late_fee_amount')}
            {renderField('Grace Period', `${data.late_fee_grace_period} days`, 'late_fee_grace_period')}
            {renderField('NSF Fee', data.nsf_fee ? formatCurrency(data.nsf_fee) : 'N/A', 'nsf_fee')}
            {renderField('Rent Escalation', data.rent_escalation || 'None', 'rent_escalation')}
          </div>
        )}

        {/* Rules Tab */}
        {activeTab === 'rules' && (
          <div className="grid grid-cols-2 gap-6">
            {renderField('Occupancy Limit', `${data.occupancy_limit} persons`, 'occupancy_limit')}
            {renderField('Pets Allowed', data.pets_allowed ? 'Yes' : 'No', 'pets_allowed')}
            {data.pets_allowed && renderField('Pet Restrictions', data.pet_restrictions, 'pet_restrictions')}
            {renderField('Smoking Allowed', data.smoking_allowed ? 'Yes' : 'No', 'smoking_allowed')}
            {renderField('Subletting Allowed', data.subletting_allowed ? 'Yes' : 'No', 'subletting_allowed')}
            {renderField('Renters Insurance Required', data.renters_insurance_required ? 'Yes' : 'No', 'renters_insurance_required')}
            {data.renters_insurance_required && renderField('Minimum Coverage', data.minimum_coverage ? formatCurrency(data.minimum_coverage) : null, 'minimum_coverage')}
            <div className="col-span-2">
              <h4 className="font-medium text-gray-900 mb-2">Special Provisions</h4>
              {data.special_provisions.length > 0 ? (
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  {data.special_provisions.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              ) : (
                <p className="text-gray-400 italic">No special provisions</p>
              )}
            </div>
          </div>
        )}

        {/* Flags Tab */}
        {activeTab === 'flags' && (
          <div className="space-y-3">
            {abstract.flags.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="mx-auto text-emerald-500 mb-2" size={32} />
                <p className="text-gray-500">No issues found</p>
              </div>
            ) : (
              abstract.flags.map(flag => (
                <div
                  key={flag.id}
                  className={`p-4 rounded-lg border ${
                    flag.severity === 'error' ? 'bg-red-50 border-red-200' :
                    flag.severity === 'warning' ? 'bg-amber-50 border-amber-200' :
                    'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge className={
                        flag.severity === 'error' ? 'bg-red-100 text-red-700' :
                        flag.severity === 'warning' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }>
                        {flag.type.replace('_', ' ')}
                      </Badge>
                      <p className="font-medium text-gray-900 mt-2">{flag.field}</p>
                      <p className="text-sm text-gray-600">{flag.message}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          <div className="flex items-center gap-3">
            {editing && (
              <button
                onClick={() => {
                  setEditing(false);
                  // Save changes
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Save Changes
              </button>
            )}
            {abstract.status === 'review' && (
              <button
                onClick={onApprove}
                className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 flex items-center gap-2"
              >
                <CheckCircle size={18} />
                Approve Abstract
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default LeaseAbstraction;
