// Onboarding Wizard Component
// src/features/onboarding/OnboardingWizard.tsx

import React, { useState, useEffect } from 'react';
import {
  Building,
  Users,
  FileText,
  CreditCard,
  Settings,
  Check,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Upload,
  Plus,
  Sparkles,
  Home,
  User,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { onboardingApi } from '../../api/onboardingApi';
import { useToast } from '../../hooks/useToast';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  completed: boolean;
}

interface PropertyData {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  type: 'single_family' | 'multi_family' | 'condo' | 'apartment' | 'commercial';
  units: number;
}

interface UnitData {
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent: number;
}

interface TenantData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  unit_id: string;
  lease_start: string;
  lease_end: string;
  rent: number;
}

export const OnboardingWizard: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);
  
  // Form data
  const [property, setProperty] = useState<PropertyData>({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    type: 'multi_family',
    units: 1
  });
  
  const [units, setUnits] = useState<UnitData[]>([]);
  const [tenants, setTenants] = useState<TenantData[]>([]);
  const [paymentSetup, setPaymentSetup] = useState({
    bank_connected: false,
    payment_processor: ''
  });
  const [preferences, setPreferences] = useState({
    late_fee_enabled: true,
    late_fee_days: 5,
    late_fee_amount: 50,
    auto_reminders: true,
    reminder_days: [3, 1]
  });

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: 'Welcome',
      description: 'Get started with PropFlow',
      icon: Sparkles,
      completed: currentStep > 0
    },
    {
      id: 'property',
      title: 'Add Property',
      description: 'Enter your property details',
      icon: Building,
      completed: currentStep > 1
    },
    {
      id: 'units',
      title: 'Add Units',
      description: 'Configure your rental units',
      icon: Home,
      completed: currentStep > 2
    },
    {
      id: 'tenants',
      title: 'Add Tenants',
      description: 'Import or add your tenants',
      icon: Users,
      completed: currentStep > 3
    },
    {
      id: 'payments',
      title: 'Payment Setup',
      description: 'Connect your bank account',
      icon: CreditCard,
      completed: currentStep > 4
    },
    {
      id: 'preferences',
      title: 'Preferences',
      description: 'Configure your settings',
      icon: Settings,
      completed: currentStep > 5
    }
  ];

  const handleNext = async () => {
    if (currentStep === steps.length - 1) {
      await completeOnboarding();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const completeOnboarding = async () => {
    try {
      setCompleting(true);
      await onboardingApi.completeOnboarding({
        property,
        units,
        tenants,
        payment_setup: paymentSetup,
        preferences
      });
      showToast('Welcome to PropFlow! Your account is ready.', 'success');
      navigate('/dashboard');
    } catch (error) {
      showToast('Failed to complete setup', 'error');
    } finally {
      setCompleting(false);
    }
  };

  const addUnit = () => {
    setUnits(prev => [...prev, {
      unit_number: `${prev.length + 1}`,
      bedrooms: 1,
      bathrooms: 1,
      sqft: 800,
      rent: 1200
    }]);
  };

  const updateUnit = (index: number, updates: Partial<UnitData>) => {
    setUnits(prev => prev.map((u, i) => i === index ? { ...u, ...updates } : u));
  };

  const removeUnit = (index: number) => {
    setUnits(prev => prev.filter((_, i) => i !== index));
  };

  const addTenant = () => {
    setTenants(prev => [...prev, {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      unit_id: '',
      lease_start: '',
      lease_end: '',
      rent: 0
    }]);
  };

  const updateTenant = (index: number, updates: Partial<TenantData>) => {
    setTenants(prev => prev.map((t, i) => i === index ? { ...t, ...updates } : t));
  };

  const removeTenant = (index: number) => {
    setTenants(prev => prev.filter((_, i) => i !== index));
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <WelcomeStep onNext={handleNext} />;
      case 1:
        return (
          <PropertyStep
            data={property}
            onChange={setProperty}
          />
        );
      case 2:
        return (
          <UnitsStep
            units={units}
            onAdd={addUnit}
            onUpdate={updateUnit}
            onRemove={removeUnit}
            propertyUnits={property.units}
          />
        );
      case 3:
        return (
          <TenantsStep
            tenants={tenants}
            units={units}
            onAdd={addTenant}
            onUpdate={updateTenant}
            onRemove={removeTenant}
          />
        );
      case 4:
        return (
          <PaymentStep
            data={paymentSetup}
            onChange={setPaymentSetup}
          />
        );
      case 5:
        return (
          <PreferencesStep
            data={preferences}
            onChange={setPreferences}
          />
        );
      default:
        return null;
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return true;
      case 1:
        return property.name && property.address && property.city && property.state && property.zip;
      case 2:
        return units.length > 0;
      case 3:
        return true; // Tenants are optional
      case 4:
        return true; // Can skip payment setup
      case 5:
        return true;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-600 rounded-lg flex items-center justify-center">
              <Building className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold text-gray-900">PropFlow</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar Progress */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Setup Progress</h2>
              <div className="space-y-2">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index === currentStep;
                  const isCompleted = step.completed;

                  return (
                    <div
                      key={step.id}
                      className={`
                        flex items-center gap-3 p-2 rounded-lg
                        ${isActive ? 'bg-violet-50' : ''}
                      `}
                    >
                      <div className={`
                        w-8 h-8 rounded-lg flex items-center justify-center
                        ${isCompleted ? 'bg-emerald-100' : isActive ? 'bg-violet-100' : 'bg-gray-100'}
                      `}>
                        {isCompleted ? (
                          <Check size={16} className="text-emerald-600" />
                        ) : (
                          <Icon size={16} className={isActive ? 'text-violet-600' : 'text-gray-400'} />
                        )}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${isActive ? 'text-violet-600' : 'text-gray-700'}`}>
                          {step.title}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Skip Option */}
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full mt-4 px-4 py-2 text-gray-500 hover:text-gray-700 text-sm"
            >
              Skip setup and explore
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-xl shadow-sm p-8">
              {renderStepContent()}

              {/* Navigation */}
              {currentStep > 0 && (
                <div className="flex items-center justify-between mt-8 pt-6 border-t">
                  <button
                    onClick={handleBack}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900 flex items-center gap-2"
                  >
                    <ChevronLeft size={18} />
                    Back
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={!isStepValid() || completing}
                    className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    {completing ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : currentStep === steps.length - 1 ? (
                      <>
                        Complete Setup
                        <Check size={18} />
                      </>
                    ) : (
                      <>
                        Continue
                        <ChevronRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Welcome Step
const WelcomeStep: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  return (
    <div className="text-center py-8">
      <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Sparkles className="text-violet-600" size={40} />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to PropFlow</h1>
      <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
        Let's get you set up in just a few minutes. We'll help you add your first property,
        configure units, and import your tenants.
      </p>
      <button
        onClick={onNext}
        className="px-8 py-3 bg-violet-600 text-white font-semibold rounded-lg hover:bg-violet-700 text-lg"
      >
        Get Started
      </button>
    </div>
  );
};

// Property Step
const PropertyStep: React.FC<{
  data: PropertyData;
  onChange: (data: PropertyData) => void;
}> = ({ data, onChange }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Your First Property</h2>
      <p className="text-gray-600 mb-6">Enter the details of your rental property.</p>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property Name</label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => onChange({ ...data, name: e.target.value })}
            placeholder="e.g., Sunset Apartments"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
          <select
            value={data.type}
            onChange={(e) => onChange({ ...data, type: e.target.value as any })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="single_family">Single Family Home</option>
            <option value="multi_family">Multi-Family</option>
            <option value="apartment">Apartment Building</option>
            <option value="condo">Condo</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
          <input
            type="text"
            value={data.address}
            onChange={(e) => onChange({ ...data, address: e.target.value })}
            placeholder="123 Main Street"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input
              type="text"
              value={data.city}
              onChange={(e) => onChange({ ...data, city: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input
              type="text"
              value={data.state}
              onChange={(e) => onChange({ ...data, state: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
            <input
              type="text"
              value={data.zip}
              onChange={(e) => onChange({ ...data, zip: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Number of Units</label>
          <input
            type="number"
            value={data.units}
            onChange={(e) => onChange({ ...data, units: parseInt(e.target.value) || 1 })}
            min={1}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>
    </div>
  );
};

// Units Step
const UnitsStep: React.FC<{
  units: UnitData[];
  onAdd: () => void;
  onUpdate: (index: number, updates: Partial<UnitData>) => void;
  onRemove: (index: number) => void;
  propertyUnits: number;
}> = ({ units, onAdd, onUpdate, onRemove, propertyUnits }) => {
  useEffect(() => {
    // Auto-generate units if empty
    if (units.length === 0 && propertyUnits > 0) {
      for (let i = 0; i < Math.min(propertyUnits, 10); i++) {
        onAdd();
      }
    }
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Configure Units</h2>
      <p className="text-gray-600 mb-6">Set up each rental unit with its details.</p>

      <div className="space-y-4">
        {units.map((unit, index) => (
          <div key={index} className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Unit {unit.unit_number}</h3>
              {units.length > 1 && (
                <button
                  onClick={() => onRemove(index)}
                  className="text-red-500 hover:text-red-600 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-5 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Unit #</label>
                <input
                  type="text"
                  value={unit.unit_number}
                  onChange={(e) => onUpdate(index, { unit_number: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Beds</label>
                <input
                  type="number"
                  value={unit.bedrooms}
                  onChange={(e) => onUpdate(index, { bedrooms: parseInt(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Baths</label>
                <input
                  type="number"
                  value={unit.bathrooms}
                  onChange={(e) => onUpdate(index, { bathrooms: parseFloat(e.target.value) })}
                  min={0}
                  step={0.5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Sq Ft</label>
                <input
                  type="number"
                  value={unit.sqft}
                  onChange={(e) => onUpdate(index, { sqft: parseInt(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Rent</label>
                <input
                  type="number"
                  value={unit.rent}
                  onChange={(e) => onUpdate(index, { rent: parseInt(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onAdd}
        className="mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2"
      >
        <Plus size={18} />
        Add Unit
      </button>
    </div>
  );
};

// Tenants Step
const TenantsStep: React.FC<{
  tenants: TenantData[];
  units: UnitData[];
  onAdd: () => void;
  onUpdate: (index: number, updates: Partial<TenantData>) => void;
  onRemove: (index: number) => void;
}> = ({ tenants, units, onAdd, onUpdate, onRemove }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Tenants</h2>
      <p className="text-gray-600 mb-6">Add your current tenants or import them from a file.</p>

      {/* Import Option */}
      <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
        <Upload className="mx-auto text-gray-400 mb-2" size={32} />
        <p className="text-gray-600">Import tenants from CSV or Excel</p>
        <button className="mt-2 text-violet-600 hover:text-violet-700 font-medium">
          Browse files
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="px-4 bg-white text-sm text-gray-500">or add manually</span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {tenants.map((tenant, index) => (
          <div key={index} className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Tenant {index + 1}</h3>
              <button
                onClick={() => onRemove(index)}
                className="text-red-500 hover:text-red-600 text-sm"
              >
                Remove
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">First Name</label>
                <input
                  type="text"
                  value={tenant.first_name}
                  onChange={(e) => onUpdate(index, { first_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Last Name</label>
                <input
                  type="text"
                  value={tenant.last_name}
                  onChange={(e) => onUpdate(index, { last_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Email</label>
                <input
                  type="email"
                  value={tenant.email}
                  onChange={(e) => onUpdate(index, { email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Phone</label>
                <input
                  type="tel"
                  value={tenant.phone}
                  onChange={(e) => onUpdate(index, { phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Unit</label>
                <select
                  value={tenant.unit_id}
                  onChange={(e) => onUpdate(index, { unit_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Select unit</option>
                  {units.map((unit, i) => (
                    <option key={i} value={unit.unit_number}>Unit {unit.unit_number}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Monthly Rent</label>
                <input
                  type="number"
                  value={tenant.rent}
                  onChange={(e) => onUpdate(index, { rent: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onAdd}
        className="mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2"
      >
        <Plus size={18} />
        Add Tenant
      </button>

      {tenants.length === 0 && (
        <p className="mt-4 text-sm text-gray-500">
          You can skip this step and add tenants later from the dashboard.
        </p>
      )}
    </div>
  );
};

// Payment Step
const PaymentStep: React.FC<{
  data: { bank_connected: boolean; payment_processor: string };
  onChange: (data: { bank_connected: boolean; payment_processor: string }) => void;
}> = ({ data, onChange }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Setup</h2>
      <p className="text-gray-600 mb-6">Connect your bank account to receive rent payments.</p>

      <div className="space-y-4">
        <button
          onClick={() => onChange({ ...data, bank_connected: true })}
          className={`
            w-full p-4 border-2 rounded-xl text-left flex items-center gap-4
            ${data.bank_connected ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'}
          `}
        >
          <div className={`p-3 rounded-lg ${data.bank_connected ? 'bg-emerald-100' : 'bg-gray-100'}`}>
            <CreditCard className={data.bank_connected ? 'text-emerald-600' : 'text-gray-400'} size={24} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-900">Connect Bank Account</p>
            <p className="text-sm text-gray-500">Securely connect via Plaid for ACH payments</p>
          </div>
          {data.bank_connected && (
            <Check className="text-emerald-600" size={24} />
          )}
        </button>
      </div>

      <p className="mt-6 text-sm text-gray-500">
        You can skip this step and set up payments later from Settings.
      </p>
    </div>
  );
};

// Preferences Step
const PreferencesStep: React.FC<{
  data: any;
  onChange: (data: any) => void;
}> = ({ data, onChange }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Configure Preferences</h2>
      <p className="text-gray-600 mb-6">Set up your default settings for rent collection.</p>

      <div className="space-y-6">
        {/* Late Fees */}
        <div className="p-4 border border-gray-200 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-medium text-gray-900">Late Fees</p>
              <p className="text-sm text-gray-500">Automatically apply late fees for overdue rent</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={data.late_fee_enabled}
                onChange={(e) => onChange({ ...data, late_fee_enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>
          
          {data.late_fee_enabled && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-500 mb-1">Grace Period (days)</label>
                <input
                  type="number"
                  value={data.late_fee_days}
                  onChange={(e) => onChange({ ...data, late_fee_days: parseInt(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Late Fee Amount ($)</label>
                <input
                  type="number"
                  value={data.late_fee_amount}
                  onChange={(e) => onChange({ ...data, late_fee_amount: parseInt(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Auto Reminders */}
        <div className="p-4 border border-gray-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Payment Reminders</p>
              <p className="text-sm text-gray-500">Send automatic reminders before rent is due</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={data.auto_reminders}
                onChange={(e) => onChange({ ...data, auto_reminders: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
