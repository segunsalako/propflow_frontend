// Custom Fields Settings Component
// src/features/settings/CustomFields.tsx

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Type,
  Hash,
  Calendar,
  ToggleLeft,
  List,
  FileText,
  Loader2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface CustomField {
  id: string;
  name: string;
  label: string;
  field_type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect' | 'textarea';
  entity_type: 'property' | 'tenant' | 'lease' | 'maintenance' | 'vendor';
  required: boolean;
  visible: boolean;
  options?: string[];
  default_value?: string | number | boolean;
  placeholder?: string;
  validation_regex?: string;
  order: number;
  created_at: string;
}

const entityTypes = [
  { id: 'property', label: 'Properties', icon: '🏢' },
  { id: 'tenant', label: 'Tenants', icon: '👤' },
  { id: 'lease', label: 'Leases', icon: '📄' },
  { id: 'maintenance', label: 'Maintenance', icon: '🔧' },
  { id: 'vendor', label: 'Vendors', icon: '🏪' }
];

const fieldTypes = [
  { id: 'text', label: 'Text', icon: Type, description: 'Single line text input' },
  { id: 'textarea', label: 'Long Text', icon: FileText, description: 'Multi-line text area' },
  { id: 'number', label: 'Number', icon: Hash, description: 'Numeric input' },
  { id: 'date', label: 'Date', icon: Calendar, description: 'Date picker' },
  { id: 'boolean', label: 'Yes/No', icon: ToggleLeft, description: 'Toggle switch' },
  { id: 'select', label: 'Dropdown', icon: List, description: 'Single selection from options' },
  { id: 'multiselect', label: 'Multi-select', icon: List, description: 'Multiple selections from options' }
];

const customFieldsApi = {
  getFields: async (entityType?: string): Promise<CustomField[]> => {
    const response = await apiClient.get('/custom-fields', { params: { entity_type: entityType } });
    return response.data;
  },
  createField: async (field: Partial<CustomField>): Promise<CustomField> => {
    const response = await apiClient.post('/custom-fields', field);
    return response.data;
  },
  updateField: async (id: string, field: Partial<CustomField>): Promise<CustomField> => {
    const response = await apiClient.patch(`/custom-fields/${id}`, field);
    return response.data;
  },
  deleteField: async (id: string): Promise<void> => {
    await apiClient.delete(`/custom-fields/${id}`);
  },
  reorderFields: async (entityType: string, fieldIds: string[]): Promise<void> => {
    await apiClient.post('/custom-fields/reorder', { entity_type: entityType, field_ids: fieldIds });
  }
};

export const CustomFields: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [fields, setFields] = useState<CustomField[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<string>('property');
  const [expandedEntities, setExpandedEntities] = useState<Set<string>>(new Set(['property']));
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [editingField, setEditingField] = useState<CustomField | null>(null);

  useEffect(() => {
    loadFields();
  }, []);

  const loadFields = async () => {
    try {
      setLoading(true);
      const data = await customFieldsApi.getFields();
      setFields(data);
    } catch (error) {
      showToast('Failed to load custom fields', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (field: CustomField) => {
    if (!confirm(`Delete custom field "${field.label}"? This will remove all stored values.`)) {
      return;
    }

    try {
      await customFieldsApi.deleteField(field.id);
      setFields(prev => prev.filter(f => f.id !== field.id));
      showToast('Custom field deleted', 'success');
    } catch (error) {
      showToast('Failed to delete custom field', 'error');
    }
  };

  const handleToggleVisibility = async (field: CustomField) => {
    try {
      await customFieldsApi.updateField(field.id, { visible: !field.visible });
      setFields(prev => prev.map(f => 
        f.id === field.id ? { ...f, visible: !f.visible } : f
      ));
    } catch (error) {
      showToast('Failed to update field', 'error');
    }
  };

  const toggleEntityExpanded = (entityType: string) => {
    setExpandedEntities(prev => {
      const next = new Set(prev);
      if (next.has(entityType)) {
        next.delete(entityType);
      } else {
        next.add(entityType);
      }
      return next;
    });
  };

  const getFieldsByEntity = (entityType: string) => {
    return fields.filter(f => f.entity_type === entityType).sort((a, b) => a.order - b.order);
  };

  const getFieldTypeIcon = (type: string) => {
    const fieldType = fieldTypes.find(ft => ft.id === type);
    return fieldType?.icon || Type;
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
          <h2 className="text-xl font-bold text-gray-900">Custom Fields</h2>
          <p className="text-gray-500 mt-1">Add custom data fields to your records</p>
        </div>
        <button
          onClick={() => {
            setEditingField(null);
            setShowFieldModal(true);
          }}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Add Field
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 rounded-xl p-4 flex gap-4">
        <AlertTriangle className="text-blue-600 flex-shrink-0" size={20} />
        <div>
          <p className="text-sm text-blue-800">
            Custom fields allow you to capture additional information specific to your business needs.
            Changes to field structure may affect existing data.
          </p>
        </div>
      </div>

      {/* Fields by Entity */}
      <div className="space-y-4">
        {entityTypes.map(entity => {
          const entityFields = getFieldsByEntity(entity.id);
          const isExpanded = expandedEntities.has(entity.id);

          return (
            <div key={entity.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Entity Header */}
              <button
                onClick={() => toggleEntityExpanded(entity.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{entity.icon}</span>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">{entity.label}</h3>
                    <p className="text-sm text-gray-500">{entityFields.length} custom fields</p>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronDown className="text-gray-400" size={20} />
                ) : (
                  <ChevronRight className="text-gray-400" size={20} />
                )}
              </button>

              {/* Fields List */}
              {isExpanded && (
                <div className="border-t">
                  {entityFields.length === 0 ? (
                    <div className="px-6 py-8 text-center text-gray-500">
                      <p>No custom fields for {entity.label.toLowerCase()}</p>
                      <button
                        onClick={() => {
                          setSelectedEntity(entity.id);
                          setEditingField(null);
                          setShowFieldModal(true);
                        }}
                        className="text-violet-600 hover:text-violet-700 mt-2"
                      >
                        Add your first field
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {entityFields.map(field => {
                        const FieldIcon = getFieldTypeIcon(field.field_type);
                        
                        return (
                          <div 
                            key={field.id} 
                            className={`px-6 py-4 flex items-center justify-between hover:bg-gray-50 ${
                              !field.visible ? 'opacity-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <GripVertical className="text-gray-300 cursor-grab" size={18} />
                              <div className="p-2 bg-gray-100 rounded-lg">
                                <FieldIcon className="text-gray-600" size={18} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-medium text-gray-900">{field.label}</p>
                                  {field.required && (
                                    <Badge className="bg-red-100 text-red-700" size="sm">Required</Badge>
                                  )}
                                  {!field.visible && (
                                    <Badge className="bg-gray-100 text-gray-500" size="sm">Hidden</Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <code className="text-xs text-gray-400">{field.name}</code>
                                  <span className="text-xs text-gray-300">•</span>
                                  <span className="text-xs text-gray-400 capitalize">{field.field_type}</span>
                                  {field.options && (
                                    <>
                                      <span className="text-xs text-gray-300">•</span>
                                      <span className="text-xs text-gray-400">{field.options.length} options</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleToggleVisibility(field)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                                title={field.visible ? 'Hide field' : 'Show field'}
                              >
                                {field.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                              </button>
                              <button
                                onClick={() => {
                                  setEditingField(field);
                                  setSelectedEntity(field.entity_type);
                                  setShowFieldModal(true);
                                }}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => handleDelete(field)}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Field Modal */}
      <CustomFieldModal
        isOpen={showFieldModal}
        onClose={() => {
          setShowFieldModal(false);
          setEditingField(null);
        }}
        field={editingField}
        defaultEntityType={selectedEntity}
        onSave={() => {
          setShowFieldModal(false);
          setEditingField(null);
          loadFields();
        }}
      />
    </div>
  );
};

// Custom Field Modal
interface CustomFieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  field: CustomField | null;
  defaultEntityType: string;
  onSave: () => void;
}

const CustomFieldModal: React.FC<CustomFieldModalProps> = ({
  isOpen,
  onClose,
  field,
  defaultEntityType,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    label: '',
    name: '',
    field_type: 'text' as CustomField['field_type'],
    entity_type: defaultEntityType,
    required: false,
    visible: true,
    options: [] as string[],
    default_value: '',
    placeholder: ''
  });
  const [newOption, setNewOption] = useState('');

  useEffect(() => {
    if (field) {
      setFormData({
        label: field.label,
        name: field.name,
        field_type: field.field_type,
        entity_type: field.entity_type,
        required: field.required,
        visible: field.visible,
        options: field.options || [],
        default_value: String(field.default_value || ''),
        placeholder: field.placeholder || ''
      });
    } else {
      setFormData(prev => ({
        ...prev,
        entity_type: defaultEntityType,
        label: '',
        name: '',
        field_type: 'text',
        required: false,
        visible: true,
        options: [],
        default_value: '',
        placeholder: ''
      }));
    }
  }, [field, defaultEntityType]);

  const generateFieldName = (label: string) => {
    return label
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .substring(0, 50);
  };

  const handleLabelChange = (label: string) => {
    setFormData(prev => ({
      ...prev,
      label,
      name: field ? prev.name : generateFieldName(label)
    }));
  };

  const addOption = () => {
    if (newOption.trim() && !formData.options.includes(newOption.trim())) {
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, newOption.trim()]
      }));
      setNewOption('');
    }
  };

  const removeOption = (option: string) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.filter(o => o !== option)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.label || !formData.name) {
      showToast('Label and name are required', 'error');
      return;
    }

    if ((formData.field_type === 'select' || formData.field_type === 'multiselect') && formData.options.length === 0) {
      showToast('Please add at least one option', 'error');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        options: ['select', 'multiselect'].includes(formData.field_type) ? formData.options : undefined
      };

      if (field) {
        await customFieldsApi.updateField(field.id, payload);
        showToast('Custom field updated', 'success');
      } else {
        await customFieldsApi.createField(payload);
        showToast('Custom field created', 'success');
      }
      onSave();
    } catch (error) {
      showToast('Failed to save custom field', 'error');
    } finally {
      setLoading(false);
    }
  };

  const needsOptions = ['select', 'multiselect'].includes(formData.field_type);

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={field ? 'Edit Custom Field' : 'Create Custom Field'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Entity Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Apply to
          </label>
          <div className="grid grid-cols-5 gap-2">
            {entityTypes.map(entity => (
              <button
                key={entity.id}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, entity_type: entity.id }))}
                disabled={!!field}
                className={`p-3 rounded-lg text-center transition ${
                  formData.entity_type === entity.id
                    ? 'bg-violet-100 border-2 border-violet-500'
                    : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                } ${field ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className="text-xl block mb-1">{entity.icon}</span>
                <span className="text-xs text-gray-600">{entity.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Label & Name */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Field Label
            </label>
            <input
              type="text"
              value={formData.label}
              onChange={(e) => handleLabelChange(e.target.value)}
              placeholder="e.g., Square Footage"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Field Name (API)
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="square_footage"
              required
              disabled={!!field}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 font-mono text-sm disabled:bg-gray-50"
            />
          </div>
        </div>

        {/* Field Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Field Type
          </label>
          <div className="grid grid-cols-4 gap-2">
            {fieldTypes.map(type => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, field_type: type.id as CustomField['field_type'] }))}
                  disabled={!!field}
                  className={`p-3 rounded-lg text-left transition ${
                    formData.field_type === type.id
                      ? 'bg-violet-100 border-2 border-violet-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  } ${field ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Icon size={18} className="mb-1 text-gray-600" />
                  <p className="text-sm font-medium text-gray-900">{type.label}</p>
                  <p className="text-xs text-gray-500">{type.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Options (for select/multiselect) */}
        {needsOptions && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Options
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                placeholder="Add option..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addOption();
                  }
                }}
              />
              <button
                type="button"
                onClick={addOption}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.options.map(option => (
                <span
                  key={option}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm"
                >
                  {option}
                  <button
                    type="button"
                    onClick={() => removeOption(option)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Placeholder */}
        {['text', 'textarea', 'number'].includes(formData.field_type) && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Placeholder Text (Optional)
            </label>
            <input
              type="text"
              value={formData.placeholder}
              onChange={(e) => setFormData(prev => ({ ...prev, placeholder: e.target.value }))}
              placeholder="Enter placeholder text..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        )}

        {/* Toggles */}
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.required}
              onChange={(e) => setFormData(prev => ({ ...prev, required: e.target.checked }))}
              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Required field</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.visible}
              onChange={(e) => setFormData(prev => ({ ...prev, visible: e.target.checked }))}
              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Visible on forms</span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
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
            {field ? 'Save Changes' : 'Create Field'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CustomFields;
