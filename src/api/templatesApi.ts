// Document Templates API Client
// src/api/templatesApi.ts

import api from './api';

// Types
export interface DocumentTemplate {
  id: string;
  name: string;
  description?: string;
  category: 'lease' | 'notice' | 'application' | 'inspection' | 'vendor' | 'financial' | 'other';
  type: 'pdf' | 'docx' | 'html';
  content?: string;
  variables: TemplateVariable[];
  is_active: boolean;
  is_default: boolean;
  version: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  usage_count: number;
}

export interface TemplateVariable {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'select' | 'tenant' | 'property' | 'unit';
  required: boolean;
  default_value?: any;
  options?: { label: string; value: string }[];
  description?: string;
}

export interface GeneratedDocument {
  id: string;
  template_id: string;
  template_name: string;
  name: string;
  status: 'generating' | 'ready' | 'error';
  download_url?: string;
  error_message?: string;
  variables_used: Record<string, any>;
  generated_by: string;
  generated_at: string;
  file_size?: number;
  expires_at?: string;
}

export interface TemplateFilters {
  category?: string;
  type?: string;
  is_active?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

// API Functions
export const templatesApi = {
  // Get all templates
  getTemplates: async (filters?: TemplateFilters): Promise<{
    templates: DocumentTemplate[];
    total: number;
  }> => {
    const response = await api.get('/templates', { params: filters });
    return response.data;
  },

  // Get single template
  getTemplate: async (id: string): Promise<DocumentTemplate> => {
    const response = await api.get(`/templates/${id}`);
    return response.data;
  },

  // Create new template
  createTemplate: async (data: Partial<DocumentTemplate>): Promise<DocumentTemplate> => {
    const response = await api.post('/templates', data);
    return response.data;
  },

  // Update template
  updateTemplate: async (id: string, data: Partial<DocumentTemplate>): Promise<DocumentTemplate> => {
    const response = await api.put(`/templates/${id}`, data);
    return response.data;
  },

  // Delete template
  deleteTemplate: async (id: string): Promise<void> => {
    await api.delete(`/templates/${id}`);
  },

  // Duplicate template
  duplicateTemplate: async (id: string, newName: string): Promise<DocumentTemplate> => {
    const response = await api.post(`/templates/${id}/duplicate`, { name: newName });
    return response.data;
  },

  // Set as default template for category
  setAsDefault: async (id: string): Promise<void> => {
    await api.post(`/templates/${id}/set-default`);
  },

  // Preview template with variables
  previewTemplate: async (id: string, variables: Record<string, any>): Promise<{
    preview_url: string;
    html_content?: string;
  }> => {
    const response = await api.post(`/templates/${id}/preview`, { variables });
    return response.data;
  },

  // Generate document from template
  generateDocument: async (
    templateId: string,
    variables: Record<string, any>,
    options?: {
      name?: string;
      format?: 'pdf' | 'docx';
      send_to?: string[];
    }
  ): Promise<GeneratedDocument> => {
    const response = await api.post(`/templates/${templateId}/generate`, {
      variables,
      ...options
    });
    return response.data;
  },

  // Get generated documents
  getGeneratedDocuments: async (filters?: {
    template_id?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    documents: GeneratedDocument[];
    total: number;
  }> => {
    const response = await api.get('/templates/documents', { params: filters });
    return response.data;
  },

  // Get single generated document
  getGeneratedDocument: async (id: string): Promise<GeneratedDocument> => {
    const response = await api.get(`/templates/documents/${id}`);
    return response.data;
  },

  // Delete generated document
  deleteGeneratedDocument: async (id: string): Promise<void> => {
    await api.delete(`/templates/documents/${id}`);
  },

  // Download generated document
  downloadDocument: async (id: string): Promise<Blob> => {
    const response = await api.get(`/templates/documents/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Upload template file
  uploadTemplate: async (file: File, category: string): Promise<DocumentTemplate> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    
    const response = await api.post('/templates/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Get template categories
  getCategories: async (): Promise<{
    id: string;
    name: string;
    description: string;
    template_count: number;
  }[]> => {
    const response = await api.get('/templates/categories');
    return response.data;
  },

  // Get available variables for auto-fill
  getAvailableVariables: async (context?: {
    property_id?: string;
    unit_id?: string;
    tenant_id?: string;
    lease_id?: string;
  }): Promise<Record<string, any>> => {
    const response = await api.get('/templates/variables', { params: context });
    return response.data;
  },

  // Validate template variables
  validateVariables: async (
    templateId: string,
    variables: Record<string, any>
  ): Promise<{
    valid: boolean;
    errors: { key: string; message: string }[];
    warnings: { key: string; message: string }[];
  }> => {
    const response = await api.post(`/templates/${templateId}/validate`, { variables });
    return response.data;
  },

  // Get template versions
  getTemplateVersions: async (id: string): Promise<{
    version: number;
    updated_at: string;
    updated_by: string;
    changes: string;
  }[]> => {
    const response = await api.get(`/templates/${id}/versions`);
    return response.data;
  },

  // Restore template version
  restoreVersion: async (id: string, version: number): Promise<DocumentTemplate> => {
    const response = await api.post(`/templates/${id}/versions/${version}/restore`);
    return response.data;
  },

  // Bulk generate documents
  bulkGenerate: async (
    templateId: string,
    records: { id: string; variables: Record<string, any> }[],
    options?: {
      format?: 'pdf' | 'docx';
      merge_into_single?: boolean;
      send_emails?: boolean;
    }
  ): Promise<{
    job_id: string;
    status: 'queued' | 'processing' | 'completed' | 'error';
    total: number;
    completed: number;
    errors: number;
  }> => {
    const response = await api.post(`/templates/${templateId}/bulk-generate`, {
      records,
      ...options
    });
    return response.data;
  },

  // Get bulk generation job status
  getBulkJobStatus: async (jobId: string): Promise<{
    job_id: string;
    status: 'queued' | 'processing' | 'completed' | 'error';
    total: number;
    completed: number;
    errors: number;
    documents?: GeneratedDocument[];
    error_message?: string;
  }> => {
    const response = await api.get(`/templates/bulk-jobs/${jobId}`);
    return response.data;
  }
};

export default templatesApi;
