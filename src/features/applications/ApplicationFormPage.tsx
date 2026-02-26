// Application Form Page Component
// src/features/applications/ApplicationFormPage.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  User,
  Home,
  Briefcase,
  Car,
  PawPrint,
  FileText,
  CreditCard,
  AlertCircle,
  Upload,
  Plus,
  Trash2
} from 'lucide-react';
import { leasingApi } from '../../api/leasingApi';
import { propertiesApi } from '../../api/propertiesApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/formatters';
import { Input, Textarea, Select, Checkbox, DateInput, FormField, NumberInput } from '../../components/form';
import { Button, Card, Badge, FileUpload } from '../../components/common';
import { US_STATES } from '../../constants';

interface ApplicationStep {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
}

const steps: ApplicationStep[] = [
  { id: 'property', title: 'Property', icon: Home, description: 'Select unit' },
  { id: 'personal', title: 'Personal Info', icon: User, description: 'Your details' },
  { id: 'residence', title: 'Residence History', icon: Home, description: 'Where you lived' },
  { id: 'employment', title: 'Employment', icon: Briefcase, description: 'Income & job' },
  { id: 'additional', title: 'Additional Info', icon: Car, description: 'Vehicles & pets' },
  { id: 'documents', title: 'Documents', icon: FileText, description: 'Upload files' },
  { id: 'payment', title: 'Payment', icon: CreditCard, description: 'Application fee' },
  { id: 'review', title: 'Review', icon: Check, description: 'Submit' }
];

interface Applicant {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  ssn: string;
  driver_license_number: string;
  driver_license_state: string;
}

interface Address {
  street: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
  start_date: string;
  end_date: string;
  rent_amount: number;
  landlord_name: string;
  landlord_phone: string;
  reason_for_leaving: string;
}

interface Employment {
  employer_name: string;
  position: string;
  start_date: string;
  monthly_income: number;
  supervisor_name: string;
  supervisor_phone: string;
  employer_address: string;
  is_current: boolean;
}

interface Vehicle {
  make: string;
  model: string;
  year: string;
  color: string;
  license_plate: string;
  state: string;
}

interface Pet {
  type: string;
  breed: string;
  name: string;
  weight: number;
  age: number;
}

interface ApplicationFormData {
  property_id: string;
  unit_id: string;
  move_in_date: string;
  lease_term: number;
  applicants: Applicant[];
  addresses: Address[];
  employments: Employment[];
  vehicles: Vehicle[];
  pets: Pet[];
  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_relationship: string;
  has_been_evicted: boolean;
  has_filed_bankruptcy: boolean;
  has_criminal_history: boolean;
  additional_info: string;
  documents: any[];
  agree_to_terms: boolean;
  agree_to_screening: boolean;
}

const initialFormData: ApplicationFormData = {
  property_id: '',
  unit_id: '',
  move_in_date: '',
  lease_term: 12,
  applicants: [{
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    ssn: '',
    driver_license_number: '',
    driver_license_state: ''
  }],
  addresses: [{
    street: '',
    unit: '',
    city: '',
    state: '',
    zip: '',
    start_date: '',
    end_date: '',
    rent_amount: 0,
    landlord_name: '',
    landlord_phone: '',
    reason_for_leaving: ''
  }],
  employments: [{
    employer_name: '',
    position: '',
    start_date: '',
    monthly_income: 0,
    supervisor_name: '',
    supervisor_phone: '',
    employer_address: '',
    is_current: true
  }],
  vehicles: [],
  pets: [],
  emergency_contact_name: '',
  emergency_contact_phone: '',
  emergency_contact_relationship: '',
  has_been_evicted: false,
  has_filed_bankruptcy: false,
  has_criminal_history: false,
  additional_info: '',
  documents: [],
  agree_to_terms: false,
  agree_to_screening: false
};

export const ApplicationFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<ApplicationFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadProperties();
    const propertyId = searchParams.get('property');
    const unitId = searchParams.get('unit');
    if (propertyId) {
      setFormData(prev => ({ ...prev, property_id: propertyId }));
      loadUnits(propertyId);
    }
    if (unitId) {
      setFormData(prev => ({ ...prev, unit_id: unitId }));
    }
  }, [searchParams]);

  const loadProperties = async () => {
    try {
      const data = await propertiesApi.getProperties({ status: 'active' });
      setProperties(data.properties);
    } catch (error) {
      showToast('Failed to load properties', 'error');
    }
  };

  const loadUnits = async (propertyId: string) => {
    try {
      const data = await propertiesApi.getUnits({ property_id: propertyId, status: 'vacant' });
      setUnits(data.units);
    } catch (error) {
      showToast('Failed to load units', 'error');
    }
  };

  const handlePropertyChange = (propertyId: string) => {
    setFormData(prev => ({ ...prev, property_id: propertyId, unit_id: '' }));
    setSelectedUnit(null);
    loadUnits(propertyId);
  };

  const handleUnitChange = (unitId: string) => {
    const unit = units.find(u => u.id === unitId);
    setFormData(prev => ({ ...prev, unit_id: unitId }));
    setSelectedUnit(unit);
  };

  const updateApplicant = (index: number, field: keyof Applicant, value: any) => {
    setFormData(prev => ({
      ...prev,
      applicants: prev.applicants.map((a, i) => i === index ? { ...a, [field]: value } : a)
    }));
  };

  const addApplicant = () => {
    setFormData(prev => ({
      ...prev,
      applicants: [...prev.applicants, { ...initialFormData.applicants[0] }]
    }));
  };

  const removeApplicant = (index: number) => {
    if (formData.applicants.length > 1) {
      setFormData(prev => ({
        ...prev,
        applicants: prev.applicants.filter((_, i) => i !== index)
      }));
    }
  };

  const updateAddress = (index: number, field: keyof Address, value: any) => {
    setFormData(prev => ({
      ...prev,
      addresses: prev.addresses.map((a, i) => i === index ? { ...a, [field]: value } : a)
    }));
  };

  const addAddress = () => {
    setFormData(prev => ({
      ...prev,
      addresses: [...prev.addresses, { ...initialFormData.addresses[0] }]
    }));
  };

  const removeAddress = (index: number) => {
    if (formData.addresses.length > 1) {
      setFormData(prev => ({
        ...prev,
        addresses: prev.addresses.filter((_, i) => i !== index)
      }));
    }
  };

  const addVehicle = () => {
    setFormData(prev => ({
      ...prev,
      vehicles: [...prev.vehicles, { make: '', model: '', year: '', color: '', license_plate: '', state: '' }]
    }));
  };

  const removeVehicle = (index: number) => {
    setFormData(prev => ({
      ...prev,
      vehicles: prev.vehicles.filter((_, i) => i !== index)
    }));
  };

  const addPet = () => {
    setFormData(prev => ({
      ...prev,
      pets: [...prev.pets, { type: '', breed: '', name: '', weight: 0, age: 0 }]
    }));
  };

  const removePet = (index: number) => {
    setFormData(prev => ({
      ...prev,
      pets: prev.pets.filter((_, i) => i !== index)
    }));
  };

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    switch (steps[currentStep].id) {
      case 'property':
        if (!formData.property_id) newErrors.property_id = 'Please select a property';
        if (!formData.unit_id) newErrors.unit_id = 'Please select a unit';
        if (!formData.move_in_date) newErrors.move_in_date = 'Please select a move-in date';
        break;
      case 'personal':
        formData.applicants.forEach((a, i) => {
          if (!a.first_name) newErrors[`applicant_${i}_first_name`] = 'First name is required';
          if (!a.last_name) newErrors[`applicant_${i}_last_name`] = 'Last name is required';
          if (!a.email) newErrors[`applicant_${i}_email`] = 'Email is required';
          if (!a.phone) newErrors[`applicant_${i}_phone`] = 'Phone is required';
        });
        break;
      case 'review':
        if (!formData.agree_to_terms) newErrors.agree_to_terms = 'You must agree to the terms';
        if (!formData.agree_to_screening) newErrors.agree_to_screening = 'You must agree to background screening';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep() && currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    try {
      setSubmitting(true);
      const application = await leasingApi.createApplication({
        property_id: formData.property_id,
        unit_id: formData.unit_id,
        move_in_date: formData.move_in_date,
        lease_term: formData.lease_term,
        applicants: formData.applicants,
        addresses: formData.addresses,
        employments: formData.employments,
        vehicles: formData.vehicles,
        pets: formData.pets,
        emergency_contact: {
          name: formData.emergency_contact_name,
          phone: formData.emergency_contact_phone,
          relationship: formData.emergency_contact_relationship
        },
        disclosures: {
          has_been_evicted: formData.has_been_evicted,
          has_filed_bankruptcy: formData.has_filed_bankruptcy,
          has_criminal_history: formData.has_criminal_history
        },
        additional_info: formData.additional_info
      });
      showToast('Application submitted successfully!', 'success');
      navigate(`/applications/${application.id}/confirmation`);
    } catch (error) {
      showToast('Failed to submit application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Rental Application</h1>
          <p className="text-gray-500 mt-1">Complete all steps to submit your application</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              const StepIcon = step.icon;

              return (
                <div key={step.id} className="flex-1 relative">
                  <div className="flex flex-col items-center">
                    <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center z-10
                      ${isCompleted ? 'bg-emerald-500' : isActive ? 'bg-violet-600' : 'bg-gray-200'}
                    `}>
                      {isCompleted ? (
                        <Check className="text-white" size={20} />
                      ) : (
                        <StepIcon className={isActive ? 'text-white' : 'text-gray-500'} size={20} />
                      )}
                    </div>
                    <p className={`mt-2 text-xs font-medium text-center ${isActive ? 'text-violet-600' : 'text-gray-500'}`}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`absolute top-5 left-1/2 w-full h-0.5 ${isCompleted ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">{currentStepData.title}</h2>
            <p className="text-gray-500">{currentStepData.description}</p>
          </div>

          {/* Step 1: Property Selection */}
          {currentStepData.id === 'property' && (
            <div className="space-y-6">
              <FormField label="Property" required error={errors.property_id}>
                <Select
                  options={properties.map(p => ({ value: p.id, label: p.name }))}
                  value={formData.property_id}
                  onChange={(e) => handlePropertyChange(e.target.value)}
                  placeholder="Select a property"
                  error={!!errors.property_id}
                />
              </FormField>

              {formData.property_id && (
                <FormField label="Unit" required error={errors.unit_id}>
                  <Select
                    options={units.map(u => ({ value: u.id, label: `Unit ${u.unit_number} - ${formatCurrency(u.rent_amount)}/mo` }))}
                    value={formData.unit_id}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    placeholder="Select a unit"
                    error={!!errors.unit_id}
                  />
                </FormField>
              )}

              {selectedUnit && (
                <Card className="bg-violet-50 border-violet-200">
                  <div className="flex items-start gap-4">
                    <Home className="text-violet-600" size={24} />
                    <div>
                      <h3 className="font-semibold text-gray-900">Unit {selectedUnit.unit_number}</h3>
                      <p className="text-gray-600">{selectedUnit.bedrooms} bed, {selectedUnit.bathrooms} bath • {selectedUnit.sqft} sqft</p>
                      <p className="text-lg font-bold text-violet-600 mt-1">{formatCurrency(selectedUnit.rent_amount)}/month</p>
                    </div>
                  </div>
                </Card>
              )}

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Desired Move-In Date" required error={errors.move_in_date}>
                  <DateInput
                    value={formData.move_in_date}
                    onChange={(e) => setFormData({ ...formData, move_in_date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    error={!!errors.move_in_date}
                  />
                </FormField>
                <FormField label="Lease Term">
                  <Select
                    options={[
                      { value: '6', label: '6 months' },
                      { value: '12', label: '12 months' },
                      { value: '18', label: '18 months' },
                      { value: '24', label: '24 months' }
                    ]}
                    value={String(formData.lease_term)}
                    onChange={(e) => setFormData({ ...formData, lease_term: parseInt(e.target.value) })}
                  />
                </FormField>
              </div>
            </div>
          )}

          {/* Step 2: Personal Information */}
          {currentStepData.id === 'personal' && (
            <div className="space-y-6">
              {formData.applicants.map((applicant, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-gray-900">
                      {index === 0 ? 'Primary Applicant' : `Co-Applicant ${index}`}
                    </h3>
                    {index > 0 && (
                      <button
                        onClick={() => removeApplicant(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="First Name" required error={errors[`applicant_${index}_first_name`]}>
                      <Input
                        value={applicant.first_name}
                        onChange={(e) => updateApplicant(index, 'first_name', e.target.value)}
                        error={!!errors[`applicant_${index}_first_name`]}
                      />
                    </FormField>
                    <FormField label="Last Name" required error={errors[`applicant_${index}_last_name`]}>
                      <Input
                        value={applicant.last_name}
                        onChange={(e) => updateApplicant(index, 'last_name', e.target.value)}
                        error={!!errors[`applicant_${index}_last_name`]}
                      />
                    </FormField>
                    <FormField label="Email" required error={errors[`applicant_${index}_email`]}>
                      <Input
                        type="email"
                        value={applicant.email}
                        onChange={(e) => updateApplicant(index, 'email', e.target.value)}
                        error={!!errors[`applicant_${index}_email`]}
                      />
                    </FormField>
                    <FormField label="Phone" required error={errors[`applicant_${index}_phone`]}>
                      <Input
                        type="tel"
                        value={applicant.phone}
                        onChange={(e) => updateApplicant(index, 'phone', e.target.value)}
                        error={!!errors[`applicant_${index}_phone`]}
                      />
                    </FormField>
                    <FormField label="Date of Birth">
                      <DateInput
                        value={applicant.date_of_birth}
                        onChange={(e) => updateApplicant(index, 'date_of_birth', e.target.value)}
                      />
                    </FormField>
                    <FormField label="SSN" hint="For background check">
                      <Input
                        type="password"
                        placeholder="XXX-XX-XXXX"
                        value={applicant.ssn}
                        onChange={(e) => updateApplicant(index, 'ssn', e.target.value)}
                      />
                    </FormField>
                    <FormField label="Driver's License Number">
                      <Input
                        value={applicant.driver_license_number}
                        onChange={(e) => updateApplicant(index, 'driver_license_number', e.target.value)}
                      />
                    </FormField>
                    <FormField label="Driver's License State">
                      <Select
                        options={US_STATES}
                        value={applicant.driver_license_state}
                        onChange={(e) => updateApplicant(index, 'driver_license_state', e.target.value)}
                        placeholder="Select state"
                      />
                    </FormField>
                  </div>
                </div>
              ))}
              <button
                onClick={addApplicant}
                className="flex items-center gap-2 text-violet-600 hover:text-violet-700 font-medium"
              >
                <Plus size={18} />
                Add Co-Applicant
              </button>
            </div>
          )}

          {/* Step 7: Review */}
          {currentStepData.id === 'review' && (
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
                  <div>
                    <h4 className="font-medium text-amber-800">Before You Submit</h4>
                    <p className="text-sm text-amber-700 mt-1">
                      Please review all information carefully. Once submitted, you will not be able to make changes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Checkbox
                  checked={formData.agree_to_terms}
                  onChange={(e) => setFormData({ ...formData, agree_to_terms: e.target.checked })}
                  label="I certify that all information provided is true and accurate"
                  description="Providing false information may result in denial or lease termination"
                  error={!!errors.agree_to_terms}
                />
                <Checkbox
                  checked={formData.agree_to_screening}
                  onChange={(e) => setFormData({ ...formData, agree_to_screening: e.target.checked })}
                  label="I authorize background and credit checks"
                  description="A $50 non-refundable application fee will be charged"
                  error={!!errors.agree_to_screening}
                />
              </div>

              {Object.keys(errors).length > 0 && (
                <div className="text-red-600 text-sm">
                  Please accept all terms to continue
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="secondary"
            onClick={prevStep}
            disabled={currentStep === 0}
          >
            <ArrowLeft size={18} className="mr-2" />
            Previous
          </Button>

          {currentStep === steps.length - 1 ? (
            <Button onClick={handleSubmit} loading={submitting}>
              Submit Application
            </Button>
          ) : (
            <Button onClick={nextStep}>
              Next
              <ArrowRight size={18} className="ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationFormPage;
