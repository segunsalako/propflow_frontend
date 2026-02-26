// Document Management System Component
// src/features/documents/DocumentManagementSystem.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Folder,
  FolderOpen,
  Upload,
  Download,
  Trash2,
  Edit,
  Search,
  Filter,
  Grid,
  List,
  Plus,
  MoreVertical,
  Eye,
  Share2,
  Lock,
  Clock,
  User,
  Building,
  Tag,
  Star,
  StarOff,
  Copy,
  Move,
  ChevronRight,
  ChevronDown,
  Loader2,
  File,
  FileImage,
  FileSpreadsheet,
  FilePlus,
  X,
  Check,
  AlertCircle
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Document {
  id: string;
  name: string;
  type: string;
  mime_type: string;
  size: number;
  folder_id?: string;
  property_id?: string;
  property_name?: string;
  tenant_id?: string;
  tenant_name?: string;
  category: 'lease' | 'application' | 'inspection' | 'invoice' | 'contract' | 'insurance' | 'tax' | 'correspondence' | 'other';
  tags: string[];
  url: string;
  thumbnail_url?: string;
  is_starred: boolean;
  is_locked: boolean;
  version: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  last_accessed?: string;
  expiration_date?: string;
}

interface Folder {
  id: string;
  name: string;
  parent_id?: string;
  property_id?: string;
  color?: string;
  document_count: number;
  created_at: string;
}

interface DocumentStats {
  total_documents: number;
  total_size: number;
  by_category: Record<string, number>;
  recent_uploads: number;
  expiring_soon: number;
}

const documentApi = {
  getDocuments: async (folderId?: string, category?: string): Promise<Document[]> => {
    const response = await apiClient.get('/documents', {
      params: { folder_id: folderId, category }
    });
    return response.data;
  },
  getDocument: async (id: string): Promise<Document> => {
    const response = await apiClient.get(`/documents/${id}`);
    return response.data;
  },
  uploadDocument: async (file: File, metadata: Partial<Document>): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    Object.entries(metadata).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
    });
    const response = await apiClient.post('/documents', formData);
    return response.data;
  },
  updateDocument: async (id: string, data: Partial<Document>): Promise<Document> => {
    const response = await apiClient.patch(`/documents/${id}`, data);
    return response.data;
  },
  deleteDocument: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/${id}`);
  },
  toggleStar: async (id: string): Promise<void> => {
    await apiClient.post(`/documents/${id}/star`);
  },
  toggleLock: async (id: string): Promise<void> => {
    await apiClient.post(`/documents/${id}/lock`);
  },
  moveDocument: async (id: string, folderId: string): Promise<void> => {
    await apiClient.post(`/documents/${id}/move`, { folder_id: folderId });
  },
  getFolders: async (parentId?: string): Promise<Folder[]> => {
    const response = await apiClient.get('/documents/folders', {
      params: { parent_id: parentId }
    });
    return response.data;
  },
  createFolder: async (data: Partial<Folder>): Promise<Folder> => {
    const response = await apiClient.post('/documents/folders', data);
    return response.data;
  },
  deleteFolder: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/folders/${id}`);
  },
  getStats: async (): Promise<DocumentStats> => {
    const response = await apiClient.get('/documents/stats');
    return response.data;
  }
};

const categoryConfig = {
  lease: { label: 'Leases', color: 'bg-blue-100 text-blue-700', icon: FileText },
  application: { label: 'Applications', color: 'bg-violet-100 text-violet-700', icon: FilePlus },
  inspection: { label: 'Inspections', color: 'bg-emerald-100 text-emerald-700', icon: FileText },
  invoice: { label: 'Invoices', color: 'bg-amber-100 text-amber-700', icon: FileSpreadsheet },
  contract: { label: 'Contracts', color: 'bg-pink-100 text-pink-700', icon: FileText },
  insurance: { label: 'Insurance', color: 'bg-red-100 text-red-700', icon: FileText },
  tax: { label: 'Tax Documents', color: 'bg-gray-100 text-gray-700', icon: FileSpreadsheet },
  correspondence: { label: 'Correspondence', color: 'bg-cyan-100 text-cyan-700', icon: FileText },
  other: { label: 'Other', color: 'bg-slate-100 text-slate-700', icon: File }
};

const getFileIcon = (mimeType: string) => {
  if (mimeType.startsWith('image/')) return FileImage;
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return FileSpreadsheet;
  if (mimeType.includes('pdf')) return FileText;
  return File;
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const DocumentManagementSystem: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [stats, setStats] = useState<DocumentStats | null>(null);
  const [currentFolder, setCurrentFolder] = useState<string | undefined>(undefined);
  const [folderPath, setFolderPath] = useState<Folder[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    loadData();
  }, [currentFolder, categoryFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docsData, foldersData, statsData] = await Promise.all([
        documentApi.getDocuments(currentFolder, categoryFilter !== 'all' ? categoryFilter : undefined),
        documentApi.getFolders(currentFolder),
        documentApi.getStats()
      ]);
      setDocuments(docsData);
      setFolders(foldersData);
      setStats(statsData);
    } catch (error) {
      showToast('Failed to load documents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const navigateToFolder = (folder?: Folder) => {
    if (folder) {
      setCurrentFolder(folder.id);
      setFolderPath(prev => [...prev, folder]);
    } else {
      setCurrentFolder(undefined);
      setFolderPath([]);
    }
    setSelectedDocuments(new Set());
  };

  const navigateUp = (index: number) => {
    if (index < 0) {
      navigateToFolder(undefined);
    } else {
      const folder = folderPath[index];
      setCurrentFolder(folder.id);
      setFolderPath(prev => prev.slice(0, index + 1));
    }
  };

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Delete "${doc.name}"?`)) return;
    
    try {
      await documentApi.deleteDocument(doc.id);
      showToast('Document deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete document', 'error');
    }
  };

  const handleToggleStar = async (doc: Document) => {
    try {
      await documentApi.toggleStar(doc.id);
      loadData();
    } catch (error) {
      showToast('Failed to update document', 'error');
    }
  };

  const handleToggleLock = async (doc: Document) => {
    try {
      await documentApi.toggleLock(doc.id);
      showToast(doc.is_locked ? 'Document unlocked' : 'Document locked', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to update document', 'error');
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedDocuments.size} documents?`)) return;
    
    try {
      await Promise.all(Array.from(selectedDocuments).map(id => documentApi.deleteDocument(id)));
      showToast(`${selectedDocuments.size} documents deleted`, 'success');
      setSelectedDocuments(new Set());
      loadData();
    } catch (error) {
      showToast('Failed to delete documents', 'error');
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    
    for (const file of files) {
      try {
        await documentApi.uploadDocument(file, { folder_id: currentFolder });
      } catch (error) {
        showToast(`Failed to upload ${file.name}`, 'error');
      }
    }
    showToast(`${files.length} file(s) uploaded`, 'success');
    loadData();
  };

  const toggleSelect = (id: string) => {
    setSelectedDocuments(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredDocuments = useMemo(() => {
    if (!searchQuery) return documents;
    const query = searchQuery.toLowerCase();
    return documents.filter(doc => 
      doc.name.toLowerCase().includes(query) ||
      doc.tags.some(tag => tag.toLowerCase().includes(query)) ||
      doc.property_name?.toLowerCase().includes(query)
    );
  }, [documents, searchQuery]);

  if (loading && !stats) {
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
          <h1 className="text-2xl font-bold text-gray-900">Document Management</h1>
          <p className="text-gray-500 mt-1">Organize and manage all property documents</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFolderModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <FolderOpen size={18} />
            New Folder
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Upload size={18} />
            Upload
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Total Documents</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total_documents}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Total Size</p>
            <p className="text-2xl font-bold text-violet-600">{formatFileSize(stats.total_size)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Recent Uploads</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.recent_uploads}</p>
            <p className="text-xs text-gray-400">Last 7 days</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Expiring Soon</p>
            <p className="text-2xl font-bold text-amber-600">{stats.expiring_soon}</p>
            <p className="text-xs text-gray-400">Next 30 days</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Leases</p>
            <p className="text-2xl font-bold text-blue-600">{stats.by_category.lease || 0}</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 text-sm">
              <button
                onClick={() => navigateUp(-1)}
                className="text-gray-500 hover:text-gray-700"
              >
                Documents
              </button>
              {folderPath.map((folder, index) => (
                <React.Fragment key={folder.id}>
                  <ChevronRight size={14} className="text-gray-400" />
                  <button
                    onClick={() => navigateUp(index)}
                    className={index === folderPath.length - 1 ? 'font-medium text-gray-900' : 'text-gray-500 hover:text-gray-700'}
                  >
                    {folder.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 w-64"
              />
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Categories</option>
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>

            {/* View Toggle */}
            <div className="flex items-center gap-1 border rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'text-gray-400'}`}
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'text-gray-400'}`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedDocuments.size > 0 && (
          <div className="mt-4 pt-4 border-t flex items-center justify-between">
            <span className="text-sm text-gray-500">{selectedDocuments.size} selected</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedDocuments(new Set())}
                className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Clear Selection
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1"
              >
                <Trash2 size={14} />
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Drop Zone & Content */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`min-h-[400px] transition ${
          dragOver ? 'ring-2 ring-violet-500 ring-offset-2 rounded-xl' : ''
        }`}
      >
        {dragOver && (
          <div className="absolute inset-0 bg-violet-50 bg-opacity-90 flex items-center justify-center z-10 rounded-xl">
            <div className="text-center">
              <Upload className="mx-auto text-violet-500 mb-2" size={48} />
              <p className="text-violet-700 font-medium">Drop files to upload</p>
            </div>
          </div>
        )}

        {/* Folders */}
        {folders.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Folders</h3>
            <div className="grid grid-cols-6 gap-3">
              {folders.map(folder => (
                <button
                  key={folder.id}
                  onClick={() => navigateToFolder(folder)}
                  className="p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition text-center"
                >
                  <Folder className="mx-auto text-amber-500 mb-2" size={32} />
                  <p className="font-medium text-gray-900 truncate">{folder.name}</p>
                  <p className="text-xs text-gray-500">{folder.document_count} items</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Documents Grid */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-4 gap-4">
            {filteredDocuments.map(doc => {
              const FileIcon = getFileIcon(doc.mime_type);
              const category = categoryConfig[doc.category];

              return (
                <div
                  key={doc.id}
                  className={`bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition ${
                    selectedDocuments.has(doc.id) ? 'ring-2 ring-violet-500' : ''
                  }`}
                >
                  {/* Thumbnail */}
                  <div
                    className="h-32 bg-gray-100 flex items-center justify-center relative cursor-pointer"
                    onClick={() => setSelectedDocument(doc)}
                  >
                    {doc.thumbnail_url ? (
                      <img src={doc.thumbnail_url} alt={doc.name} className="h-full w-full object-cover" />
                    ) : (
                      <FileIcon className="text-gray-400" size={48} />
                    )}
                    
                    {/* Selection Checkbox */}
                    <div className="absolute top-2 left-2">
                      <input
                        type="checkbox"
                        checked={selectedDocuments.has(doc.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleSelect(doc.id);
                        }}
                        className="rounded text-violet-600 focus:ring-violet-500"
                      />
                    </div>

                    {/* Status Icons */}
                    <div className="absolute top-2 right-2 flex items-center gap-1">
                      {doc.is_starred && <Star className="text-amber-500 fill-amber-500" size={16} />}
                      {doc.is_locked && <Lock className="text-gray-500" size={16} />}
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="font-medium text-gray-900 truncate" title={doc.name}>
                      {doc.name}
                    </h4>
                    <div className="flex items-center justify-between mt-2">
                      <Badge className={category.color}>{category.label}</Badge>
                      <span className="text-xs text-gray-500">{formatFileSize(doc.size)}</span>
                    </div>
                    {doc.property_name && (
                      <p className="text-xs text-gray-500 mt-2 truncate">
                        <Building className="inline mr-1" size={12} />
                        {doc.property_name}
                      </p>
                    )}
                  </div>

                  <div className="px-4 py-2 bg-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(parseISO(doc.updated_at), { addSuffix: true })}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleStar(doc)}
                        className={`p-1.5 rounded hover:bg-gray-100 ${doc.is_starred ? 'text-amber-500' : 'text-gray-400'}`}
                      >
                        {doc.is_starred ? <Star size={14} className="fill-current" /> : <StarOff size={14} />}
                      </button>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                      >
                        <Download size={14} />
                      </a>
                      <button
                        onClick={() => handleDelete(doc)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Documents List */
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedDocuments(new Set(filteredDocuments.map(d => d.id)));
                        } else {
                          setSelectedDocuments(new Set());
                        }
                      }}
                      className="rounded text-violet-600 focus:ring-violet-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Size</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Modified</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDocuments.map(doc => {
                  const FileIcon = getFileIcon(doc.mime_type);
                  const category = categoryConfig[doc.category];

                  return (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedDocuments.has(doc.id)}
                          onChange={() => toggleSelect(doc.id)}
                          className="rounded text-violet-600 focus:ring-violet-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <FileIcon className="text-gray-400" size={20} />
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{doc.name}</span>
                            {doc.is_starred && <Star className="text-amber-500 fill-amber-500" size={14} />}
                            {doc.is_locked && <Lock className="text-gray-400" size={14} />}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={category.color}>{category.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {doc.property_name || '-'}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {formatFileSize(doc.size)}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-500">
                        {formatDistanceToNow(parseISO(doc.updated_at), { addSuffix: true })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedDocument(doc)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          >
                            <Eye size={16} />
                          </button>
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          >
                            <Download size={16} />
                          </a>
                          <button
                            onClick={() => handleDelete(doc)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredDocuments.length === 0 && folders.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Documents</h3>
            <p className="text-gray-500 mt-1">Upload your first document or create a folder</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadModal
          folderId={currentFolder}
          onClose={() => setShowUploadModal(false)}
          onUploaded={() => {
            setShowUploadModal(false);
            loadData();
          }}
        />
      )}

      {/* Create Folder Modal */}
      {showFolderModal && (
        <CreateFolderModal
          parentId={currentFolder}
          onClose={() => setShowFolderModal(false)}
          onCreated={() => {
            setShowFolderModal(false);
            loadData();
          }}
        />
      )}

      {/* Document Detail Modal */}
      {selectedDocument && (
        <DocumentDetailModal
          document={selectedDocument}
          onClose={() => setSelectedDocument(null)}
          onUpdated={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Upload Modal
interface UploadModalProps {
  folderId?: string;
  onClose: () => void;
  onUploaded: () => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ folderId, onClose, onUploaded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [category, setCategory] = useState<string>('other');
  const [propertyId, setPropertyId] = useState<string>('');
  const [tags, setTags] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) return;
    
    try {
      setLoading(true);
      for (const file of files) {
        await documentApi.uploadDocument(file, {
          folder_id: folderId,
          category: category as any,
          property_id: propertyId || undefined,
          tags: tags.split(',').map(t => t.trim()).filter(Boolean)
        });
      }
      showToast(`${files.length} file(s) uploaded`, 'success');
      onUploaded();
    } catch (error) {
      showToast('Failed to upload files', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Upload Documents" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Files
          </label>
          <input
            type="file"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          {files.length > 0 && (
            <p className="text-sm text-gray-500 mt-1">{files.length} file(s) selected</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {Object.entries(categoryConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Property (Optional)
          </label>
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">No Property</option>
            <option value="1">Sunset Apartments</option>
            <option value="2">Downtown Plaza</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags (comma separated)
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="e.g., 2024, renewal, important"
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
            disabled={loading || files.length === 0}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Upload {files.length > 0 && `(${files.length})`}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Create Folder Modal
interface CreateFolderModalProps {
  parentId?: string;
  onClose: () => void;
  onCreated: () => void;
}

const CreateFolderModal: React.FC<CreateFolderModalProps> = ({ parentId, onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await documentApi.createFolder({ name, parent_id: parentId });
      showToast('Folder created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create folder', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create Folder" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Folder Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Enter folder name"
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
            Create Folder
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Document Detail Modal
interface DocumentDetailModalProps {
  document: Document;
  onClose: () => void;
  onUpdated: () => void;
}

const DocumentDetailModal: React.FC<DocumentDetailModalProps> = ({ document: doc, onClose, onUpdated }) => {
  const FileIcon = getFileIcon(doc.mime_type);
  const category = categoryConfig[doc.category];

  return (
    <Modal isOpen={true} onClose={onClose} title="Document Details" size="lg">
      <div className="space-y-6">
        {/* Preview */}
        <div className="bg-gray-100 rounded-lg p-8 flex items-center justify-center">
          {doc.thumbnail_url ? (
            <img src={doc.thumbnail_url} alt={doc.name} className="max-h-64 object-contain" />
          ) : (
            <FileIcon className="text-gray-400" size={64} />
          )}
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">File Name</p>
            <p className="font-medium text-gray-900">{doc.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Category</p>
            <Badge className={category.color}>{category.label}</Badge>
          </div>
          <div>
            <p className="text-sm text-gray-500">Size</p>
            <p className="font-medium text-gray-900">{formatFileSize(doc.size)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Type</p>
            <p className="font-medium text-gray-900">{doc.mime_type}</p>
          </div>
          {doc.property_name && (
            <div>
              <p className="text-sm text-gray-500">Property</p>
              <p className="font-medium text-gray-900">{doc.property_name}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-500">Created</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(doc.created_at), 'MMM d, yyyy h:mm a')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Modified</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(doc.updated_at), 'MMM d, yyyy h:mm a')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Version</p>
            <p className="font-medium text-gray-900">v{doc.version}</p>
          </div>
        </div>

        {/* Tags */}
        {doc.tags.length > 0 && (
          <div>
            <p className="text-sm text-gray-500 mb-2">Tags</p>
            <div className="flex flex-wrap gap-2">
              {doc.tags.map(tag => (
                <Badge key={tag} className="bg-gray-100 text-gray-700">{tag}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Download size={16} />
            Download
          </a>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentManagementSystem;
