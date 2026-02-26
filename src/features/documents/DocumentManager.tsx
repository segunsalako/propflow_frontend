// Document Management Component
// src/features/documents/DocumentManager.tsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FileText,
  Folder,
  Upload,
  Download,
  Trash2,
  Search,
  Filter,
  Grid,
  List,
  Eye,
  Share2,
  MoreVertical,
  Plus,
  ChevronRight,
  File,
  Image,
  FileSpreadsheet,
  FileArchive,
  Loader2,
  X,
  Edit,
  Clock,
  User
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  folder_id?: string;
  folder_path?: string;
  url: string;
  thumbnail_url?: string;
  uploaded_by: string;
  created_at: string;
  updated_at: string;
  tags: string[];
  linked_to?: {
    type: 'property' | 'tenant' | 'lease' | 'maintenance';
    id: string;
    name: string;
  };
}

interface DocumentFolder {
  id: string;
  name: string;
  parent_id?: string;
  path: string;
  document_count: number;
  created_at: string;
}

const documentApi = {
  getDocuments: async (folderId?: string, search?: string): Promise<Document[]> => {
    const response = await apiClient.get('/documents', {
      params: { folder_id: folderId, search }
    });
    return response.data;
  },
  getFolders: async (parentId?: string): Promise<DocumentFolder[]> => {
    const response = await apiClient.get('/documents/folders', {
      params: { parent_id: parentId }
    });
    return response.data;
  },
  uploadDocument: async (file: File, folderId?: string, linkedTo?: any): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) formData.append('folder_id', folderId);
    if (linkedTo) formData.append('linked_to', JSON.stringify(linkedTo));
    const response = await apiClient.post('/documents', formData);
    return response.data;
  },
  deleteDocument: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/${id}`);
  },
  createFolder: async (name: string, parentId?: string): Promise<DocumentFolder> => {
    const response = await apiClient.post('/documents/folders', { name, parent_id: parentId });
    return response.data;
  },
  deleteFolder: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/folders/${id}`);
  },
  downloadDocument: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/documents/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },
  updateDocument: async (id: string, data: Partial<Document>): Promise<Document> => {
    const response = await apiClient.patch(`/documents/${id}`, data);
    return response.data;
  }
};

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return Image;
  if (type.includes('spreadsheet') || type.includes('excel')) return FileSpreadsheet;
  if (type.includes('zip') || type.includes('archive')) return FileArchive;
  return FileText;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const DocumentManager: React.FC = () => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [folders, setFolders] = useState<DocumentFolder[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string | undefined>();
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id?: string; name: string }>>([
    { name: 'Documents' }
  ]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, [currentFolder, searchQuery]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docsData, foldersData] = await Promise.all([
        documentApi.getDocuments(currentFolder, searchQuery || undefined),
        documentApi.getFolders(currentFolder)
      ]);
      setDocuments(docsData);
      setFolders(foldersData);
    } catch (error) {
      showToast('Failed to load documents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = useCallback(async (files: FileList) => {
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await documentApi.uploadDocument(file, currentFolder);
      }
      showToast(`${files.length} file(s) uploaded`, 'success');
      loadData();
    } catch (error) {
      showToast('Failed to upload files', 'error');
    } finally {
      setUploading(false);
    }
  }, [currentFolder]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  }, [handleFileUpload]);

  const handleDelete = async (ids: string[]) => {
    if (!confirm(`Delete ${ids.length} item(s)?`)) return;
    
    try {
      for (const id of ids) {
        await documentApi.deleteDocument(id);
      }
      showToast(`${ids.length} item(s) deleted`, 'success');
      setSelectedItems(new Set());
      loadData();
    } catch (error) {
      showToast('Failed to delete items', 'error');
    }
  };

  const handleDownload = async (doc: Document) => {
    try {
      const blob = await documentApi.downloadDocument(doc.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to download file', 'error');
    }
  };

  const navigateToFolder = (folderId?: string, folderName?: string) => {
    setCurrentFolder(folderId);
    if (!folderId) {
      setBreadcrumbs([{ name: 'Documents' }]);
    } else {
      setBreadcrumbs(prev => [...prev, { id: folderId, name: folderName || '' }]);
    }
    setSelectedItems(new Set());
  };

  const navigateToBreadcrumb = (index: number) => {
    const crumb = breadcrumbs[index];
    setCurrentFolder(crumb.id);
    setBreadcrumbs(prev => prev.slice(0, index + 1));
    setSelectedItems(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-500 mt-1">Manage and organize your files</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            className="hidden"
          />
          <button
            onClick={() => setShowNewFolderModal(true)}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Plus size={18} />
            New Folder
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            Upload Files
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-1 text-sm">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <ChevronRight size={16} className="text-gray-400" />}
                  <button
                    onClick={() => navigateToBreadcrumb(index)}
                    className={`hover:text-violet-600 ${
                      index === breadcrumbs.length - 1 ? 'font-medium text-gray-900' : 'text-gray-500'
                    }`}
                  >
                    {crumb.name}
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
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-64"
              />
            </div>

            {/* View Toggle */}
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
              >
                <List size={18} />
              </button>
            </div>

            {/* Bulk Actions */}
            {selectedItems.size > 0 && (
              <div className="flex items-center gap-2 pl-4 border-l">
                <span className="text-sm text-gray-500">{selectedItems.size} selected</span>
                <button
                  onClick={() => handleDelete(Array.from(selectedItems))}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          min-h-[400px] bg-white rounded-xl shadow-sm transition
          ${isDragging ? 'ring-2 ring-violet-500 ring-dashed bg-violet-50' : ''}
        `}
      >
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="animate-spin text-violet-600" size={32} />
          </div>
        ) : folders.length === 0 && documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-500">
            <FileText size={48} className="mb-4 text-gray-300" />
            <p className="font-medium">No documents yet</p>
            <p className="text-sm">Upload files or create folders to get started</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="p-6 grid grid-cols-6 gap-4">
            {/* Folders */}
            {folders.map(folder => (
              <div
                key={folder.id}
                onDoubleClick={() => navigateToFolder(folder.id, folder.name)}
                onClick={(e) => e.ctrlKey && toggleSelect(folder.id)}
                className={`
                  p-4 rounded-lg border-2 cursor-pointer transition text-center
                  ${selectedItems.has(folder.id)
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-transparent hover:bg-gray-50'}
                `}
              >
                <Folder className="mx-auto text-amber-500 mb-2" size={40} />
                <p className="font-medium text-gray-900 truncate">{folder.name}</p>
                <p className="text-xs text-gray-500">{folder.document_count} items</p>
              </div>
            ))}

            {/* Documents */}
            {documents.map(doc => {
              const Icon = getFileIcon(doc.type);
              return (
                <div
                  key={doc.id}
                  onClick={(e) => e.ctrlKey ? toggleSelect(doc.id) : setPreviewDocument(doc)}
                  className={`
                    p-4 rounded-lg border-2 cursor-pointer transition text-center group
                    ${selectedItems.has(doc.id)
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-transparent hover:bg-gray-50'}
                  `}
                >
                  {doc.thumbnail_url ? (
                    <img
                      src={doc.thumbnail_url}
                      alt={doc.name}
                      className="w-full h-20 object-cover rounded mb-2"
                    />
                  ) : (
                    <Icon className="mx-auto text-gray-400 mb-2" size={40} />
                  )}
                  <p className="font-medium text-gray-900 truncate text-sm">{doc.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(doc.size)}</p>
                  
                  {/* Hover Actions */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDownload(doc); }}
                      className="p-1 bg-white rounded shadow hover:bg-gray-100"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="w-12 px-4 py-3"></th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Size</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Modified</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Uploaded By</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {/* Folders */}
              {folders.map(folder => (
                <tr
                  key={folder.id}
                  onDoubleClick={() => navigateToFolder(folder.id, folder.name)}
                  className="hover:bg-gray-50 cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(folder.id)}
                      onChange={() => toggleSelect(folder.id)}
                      className="rounded border-gray-300"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Folder className="text-amber-500" size={20} />
                      <span className="font-medium text-gray-900">{folder.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{folder.document_count} items</td>
                  <td className="px-4 py-3 text-gray-500">
                    {format(new Date(folder.created_at), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-3">-</td>
                  <td className="px-4 py-3">
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {/* Documents */}
              {documents.map(doc => {
                const Icon = getFileIcon(doc.type);
                return (
                  <tr key={doc.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedItems.has(doc.id)}
                        onChange={() => toggleSelect(doc.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-3" onClick={() => setPreviewDocument(doc)}>
                      <div className="flex items-center gap-3">
                        <Icon className="text-gray-400" size={20} />
                        <span className="font-medium text-gray-900">{doc.name}</span>
                        {doc.linked_to && (
                          <Badge variant="secondary" size="sm">
                            {doc.linked_to.type}: {doc.linked_to.name}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatFileSize(doc.size)}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatDistanceToNow(new Date(doc.updated_at), { addSuffix: true })}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{doc.uploaded_by}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDownload(doc)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete([doc.id])}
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
        )}
      </div>

      {/* New Folder Modal */}
      {showNewFolderModal && (
        <NewFolderModal
          parentId={currentFolder}
          onClose={() => setShowNewFolderModal(false)}
          onCreated={() => {
            setShowNewFolderModal(false);
            loadData();
          }}
        />
      )}

      {/* Document Preview Modal */}
      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
          onDownload={() => handleDownload(previewDocument)}
          onDelete={() => {
            handleDelete([previewDocument.id]);
            setPreviewDocument(null);
          }}
        />
      )}
    </div>
  );
};

// New Folder Modal
interface NewFolderModalProps {
  parentId?: string;
  onClose: () => void;
  onCreated: () => void;
}

const NewFolderModal: React.FC<NewFolderModalProps> = ({ parentId, onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await documentApi.createFolder(name, parentId);
      showToast('Folder created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create folder', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Folder" size="sm">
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
            autoFocus
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Document Preview Modal
interface DocumentPreviewModalProps {
  document: Document;
  onClose: () => void;
  onDownload: () => void;
  onDelete: () => void;
}

const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  document,
  onClose,
  onDownload,
  onDelete
}) => {
  const Icon = getFileIcon(document.type);

  return (
    <Modal isOpen={true} onClose={onClose} title="Document Details" size="lg">
      <div className="space-y-6">
        {/* Preview */}
        <div className="bg-gray-100 rounded-lg p-8 flex items-center justify-center min-h-[200px]">
          {document.type.startsWith('image/') ? (
            <img
              src={document.url}
              alt={document.name}
              className="max-h-64 rounded-lg"
            />
          ) : (
            <Icon size={64} className="text-gray-400" />
          )}
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-medium text-gray-900">{document.name}</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500">Size</p>
              <p className="font-medium text-gray-900">{formatFileSize(document.size)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Type</p>
              <p className="font-medium text-gray-900">{document.type}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Uploaded</p>
              <p className="font-medium text-gray-900">
                {format(new Date(document.created_at), 'MMM d, yyyy')}
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-500">Uploaded By</p>
            <p className="font-medium text-gray-900">{document.uploaded_by}</p>
          </div>
          {document.linked_to && (
            <div>
              <p className="text-sm text-gray-500">Linked To</p>
              <Badge variant="secondary">
                {document.linked_to.type}: {document.linked_to.name}
              </Badge>
            </div>
          )}
          {document.tags.length > 0 && (
            <div>
              <p className="text-sm text-gray-500">Tags</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {document.tags.map(tag => (
                  <Badge key={tag} variant="secondary" size="sm">{tag}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <button
            onClick={onDelete}
            className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
          >
            <Trash2 size={16} />
            Delete
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Close
            </button>
            <button
              onClick={onDownload}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Download size={16} />
              Download
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentManager;
