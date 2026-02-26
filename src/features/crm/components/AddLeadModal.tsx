// Add Lead Modal Component
// src/features/crm/components/AddLeadModal.tsx

import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Home,
  DollarSign,
  Calendar,
  Users,
  Tag,
  Building,
  MapPin,
  Briefcase,
  PawPrint,
  Plus,
  Loader2
} from 'lucide-react';
import { crmApi, CreateLeadData } from '../../../api/crmApi';
import { propertiesApi } from '../../../api/propertiesApi';
import { usersApi } from '../../../api/usersApi';
import { useToast } from '../../../hooks/useToast';

interface Property {
  id: string;
  name: string;
  address: string;
}

interface Agent {
  id: string;
  name: string;
  email: string;
}

interface AddLeadModalProps {
  onClose: () => void;
  onAdd: (lead: any) => void;
  initialStage?: string;
  initialPropertyId?: string;
}

const LEAD_SOURCES = [
  { id: 'zillow', name: 'Zillow', icon: '🏠' },
  { id: 'apartments_com', name: 'Apartments.com', icon: '🏢' },
  { id: 'rent_com', name: 'Rent.com', icon: '🏘️' },
  { id: 'realtor_com', name: 'Realtor.com', icon: '🏡' },
  { id: 'website', name: 'Website', icon: '🌐' },
  { id: 'walk_in', name: 'Walk-in', icon: '🚶' },
  { id: 'referral', name: 'Referral', icon: '👥' },
  { id: 'facebook', name: 'Facebook', icon: '📘' },
  { id: 'instagram', name: 'Instagram', icon: '📸' },
  { id: 'google_ads', name: 'Google Ads', icon: '🔍' },
  { id: 'phone', name: 'Phone Call', icon: '📞' },
  { id: 'email', name: 'Email Inquiry', icon: '📧' },
  { id: 'craigslist', name: 'Craigslist', icon: '📋' },
  { id: 'other', name: 'Other', icon: '📝' }
];

const UNIT_TYPES = [
  { id: 'studio', name: 'Studio' },
  { id: '1br', name: '1 Bedroom' },
  { id: '2br', name: '2 Bedroom' },
  { id: '3br', name: '3 Bedroom' },
  { id: '4br', name: '4+ Bedroom' },
  { id: 'any', name: 'Any' }
];

const MOVE_IN_FLEXIBILITY = [
  { id: 'asap', name: 'ASAP' },
  { id: 'within_30', name: 'Within 30 days' },
  { id: 'within_60', name: 'Within 60 days' },
  { id: 'flexible', name: 'Flexible' },
  { id: 'specific', name: 'Specific date' }
];

export const AddLeadModal: React.FC<AddLeadModalProps> = ({
  onClose,
  onAdd,
  initialStage = 'new',
  initialPropertyId
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [step, setStep] = useState(1);
  const [tagInput, setTagInput] = useState('');

  const [formData, setFormData] = useState<CreateLeadData & {
    secondary_phone?: string;
    move_in_flexibility?: string;
    occupants?: number;
    pets?: boolean;
    pet_type?: string;
    pet_count?: number;
    current_address?: string;
    employment_status?: string;
    employer?: string;
    income_range?: string;
    special_requirements?: string;
    source_detail?: string;
    notes?: string;
  }>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    source: '',
    property_id: initialPropertyId || '',
    unit_type_preference: '',
    budget_min: undefined,
    budget_max: undefined,
    move_in_date: '',
    move_in_flexibility: '',
    bedrooms_min: undefined,
    bedrooms_max: undefined,
    assigned_to: '',
    tags: []
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [propertiesData, agentsData] = await Promise.all([
        propertiesApi.getProperties(),
        usersApi.getLeasingAgents()
      ]);
      setProperties(propertiesData);
      setAgents(agentsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(t => t !== tag)
    }));
  };

  const validateStep = (stepNum: number): boolean => {
    switch (stepNum) {
      case 1:
        return !!(formData.first_name && formData.last_name && formData.email && formData.source);
      case 2:
        return true; // Preferences are optional
      case 3:
        return true; // Additional info is optional
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(1)) {
      showToast('Please fill in required fields', 'error');
      setStep(1);
      return;
    }

    try {
      setLoading(true);
      const lead = await crmApi.createLead(formData);
      onAdd(lead);
    } catch (error: any) {
      showToast(error.message || 'Failed to create lead', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Add New Lead</h2>
            <p className="text-sm text-gray-500">Step {step} of 3</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-4">
          <div className="flex gap-2">
            {[1, 2, 3].map(s => (
              <div
                key={s}
                className={`flex-1 h-1 rounded-full ${
                  s <= step ? 'bg-violet-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span className={step >= 1 ? 'text-violet-600 font-medium' : ''}>Contact Info</span>
            <span className={step >= 2 ? 'text-violet-600 font-medium' : ''}>Preferences</span>
            <span className={step >= 3 ? 'text-violet-600 font-medium' : ''}>Additional</span>
          </div>
        </div>

        {/* Form Content */}
        <div className="px-6 py-4 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Step 1: Contact Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => handleChange('first_name', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      placeholder="John"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => handleChange('last_name', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Primary Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      placeholder="(555) 123-4567"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Phone</label>
                  <input
                    type="tel"
                    value={formData.secondary_phone || ''}
                    onChange={(e) => handleChange('secondary_phone', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    placeholder="(555) 987-6543"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lead Source <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {LEAD_SOURCES.map(source => (
                    <button
                      key={source.id}
                      type="button"
                      onClick={() => handleChange('source', source.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition ${
                        formData.source === source.id
                          ? 'bg-violet-50 border-violet-500 text-violet-700'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <span>{source.icon}</span>
                      <span className="truncate">{source.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {formData.source === 'other' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Source Details</label>
                  <input
                    type="text"
                    value={formData.source_detail || ''}
                    onChange={(e) => handleChange('source_detail', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    placeholder="Where did they hear about us?"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 2: Rental Preferences */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property Interest</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select
                    value={formData.property_id}
                    onChange={(e) => handleChange('property_id', e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 appearance-none"
                  >
                    <option value="">All Properties</option>
                    {properties.map(property => (
                      <option key={property.id} value={property.id}>{property.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Unit Type Preference</label>
                <div className="flex flex-wrap gap-2">
                  {UNIT_TYPES.map(type => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleChange('unit_type_preference', type.id)}
                      className={`px-4 py-2 rounded-lg border text-sm transition ${
                        formData.unit_type_preference === type.id
                          ? 'bg-violet-50 border-violet-500 text-violet-700'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      {type.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Min Budget</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="number"
                      value={formData.budget_min || ''}
                      onChange={(e) => handleChange('budget_min', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      placeholder="1000"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Budget</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="number"
                      value={formData.budget_max || ''}
                      onChange={(e) => handleChange('budget_max', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      placeholder="2000"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Move-in Timeline</label>
                <div className="flex flex-wrap gap-2">
                  {MOVE_IN_FLEXIBILITY.map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChange('move_in_flexibility', opt.id)}
                      className={`px-4 py-2 rounded-lg border text-sm transition ${
                        formData.move_in_flexibility === opt.id
                          ? 'bg-violet-50 border-violet-500 text-violet-700'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>

              {formData.move_in_flexibility === 'specific' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Move-in Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="date"
                      value={formData.move_in_date}
                      onChange={(e) => handleChange('move_in_date', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Number of Occupants</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="number"
                    value={formData.occupants || ''}
                    onChange={(e) => handleChange('occupants', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    placeholder="2"
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.pets || false}
                    onChange={(e) => handleChange('pets', e.target.checked)}
                    className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                  <PawPrint size={16} />
                  Has Pets
                </label>
              </div>

              {formData.pets && (
                <div className="grid grid-cols-2 gap-4 ml-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pet Type</label>
                    <select
                      value={formData.pet_type || ''}
                      onChange={(e) => handleChange('pet_type', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    >
                      <option value="">Select type</option>
                      <option value="dog">Dog</option>
                      <option value="cat">Cat</option>
                      <option value="bird">Bird</option>
                      <option value="fish">Fish</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Pets</label>
                    <input
                      type="number"
                      value={formData.pet_count || ''}
                      onChange={(e) => handleChange('pet_count', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      min="1"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Additional Information */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    value={formData.current_address || ''}
                    onChange={(e) => handleChange('current_address', e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    placeholder="123 Main St, City, State 12345"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employment Status</label>
                  <select
                    value={formData.employment_status || ''}
                    onChange={(e) => handleChange('employment_status', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                  >
                    <option value="">Select status</option>
                    <option value="employed">Employed Full-time</option>
                    <option value="part_time">Employed Part-time</option>
                    <option value="self_employed">Self-Employed</option>
                    <option value="student">Student</option>
                    <option value="retired">Retired</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employer</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={formData.employer || ''}
                      onChange={(e) => handleChange('employer', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      placeholder="Company name"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Income Range</label>
                <select
                  value={formData.income_range || ''}
                  onChange={(e) => handleChange('income_range', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                >
                  <option value="">Prefer not to say</option>
                  <option value="under_30k">Under $30,000</option>
                  <option value="30k_50k">$30,000 - $50,000</option>
                  <option value="50k_75k">$50,000 - $75,000</option>
                  <option value="75k_100k">$75,000 - $100,000</option>
                  <option value="100k_150k">$100,000 - $150,000</option>
                  <option value="over_150k">Over $150,000</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                <select
                  value={formData.assigned_to}
                  onChange={(e) => handleChange('assigned_to', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                >
                  <option value="">Auto-assign</option>
                  {agents.map(agent => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Special Requirements</label>
                <textarea
                  value={formData.special_requirements || ''}
                  onChange={(e) => handleChange('special_requirements', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                  rows={3}
                  placeholder="Any specific needs or requirements..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags?.map(tag => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-violet-100 text-violet-700 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-violet-900"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                      placeholder="Add a tag"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Initial Notes</label>
                <textarea
                  value={formData.notes || ''}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                  rows={3}
                  placeholder="Any additional notes..."
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            {step > 1 ? 'Back' : 'Cancel'}
          </button>
          <div className="flex gap-2">
            {step < 3 ? (
              <button
                onClick={() => {
                  if (validateStep(step)) {
                    setStep(step + 1);
                  } else {
                    showToast('Please fill in required fields', 'error');
                  }
                }}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                Create Lead
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddLeadModal;
