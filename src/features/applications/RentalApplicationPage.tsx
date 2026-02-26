// Online Rental Application
// src/features/applications/RentalApplicationPage.tsx

import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';

type ApplicationStep = 'personal' | 'employment' | 'rental' | 'references' | 'documents' | 'screening' | 'review';

interface ApplicationFormData {
  // Personal Info
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  ssn: string;
  drivers_license: string;
  dl_state: string;
  
  // Co-applicants
  co_applicants: Array<{
    first_name: string;
    last_name: string;
    email: string;
    relationship: string;
  }>;
  
  // Employment
  employer_name: string;
  employer_phone: string;
  job_title: string;
  employment_start: string;
  monthly_income: string;
  employment_type: string;
  
  // Previous Employment
  prev_employer_name: string;
  prev_job_title: string;
  prev_employment_start: string;
  prev_employment_end: string;
  
  // Additional Income
  additional_income: string;
  additional_income_source: string;
  
  // Rental History
  current_address: string;
  current_city: string;
  current_state: string;
  current_zip: string;
  current_rent: string;
  current_landlord_name: string;
  current_landlord_phone: string;
  current_move_in: string;
  current_reason_leaving: string;
  
  // Previous Address
  prev_address: string;
  prev_city: string;
  prev_state: string;
  prev_zip: string;
  prev_landlord_name: string;
  prev_landlord_phone: string;
  
  // References
  references: Array<{
    name: string;
    relationship: string;
    phone: string;
    email: string;
  }>;
  
  // Emergency Contact
  emergency_name: string;
  emergency_relationship: string;
  emergency_phone: string;
  
  // Pets
  has_pets: boolean;
  pets: Array<{
    type: string;
    breed: string;
    weight: string;
    name: string;
  }>;
  
  // Vehicles
  vehicles: Array<{
    make: string;
    model: string;
    year: string;
    license_plate: string;
    state: string;
  }>;
  
  // Background Questions
  has_eviction: boolean;
  eviction_details: string;
  has_felony: boolean;
  felony_details: string;
  has_bankruptcy: boolean;
  bankruptcy_details: string;
  
  // Desired Move-in
  desired_move_in: string;
  lease_term: string;
  
  // Screening Consent
  screening_consent: boolean;
  terms_accepted: boolean;
  signature: string;
  signature_date: string;
}

const initialFormData: ApplicationFormData = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  ssn: '',
  drivers_license: '',
  dl_state: '',
  co_applicants: [],
  employer_name: '',
  employer_phone: '',
  job_title: '',
  employment_start: '',
  monthly_income: '',
  employment_type: 'full_time',
  prev_employer_name: '',
  prev_job_title: '',
  prev_employment_start: '',
  prev_employment_end: '',
  additional_income: '',
  additional_income_source: '',
  current_address: '',
  current_city: '',
  current_state: '',
  current_zip: '',
  current_rent: '',
  current_landlord_name: '',
  current_landlord_phone: '',
  current_move_in: '',
  current_reason_leaving: '',
  prev_address: '',
  prev_city: '',
  prev_state: '',
  prev_zip: '',
  prev_landlord_name: '',
  prev_landlord_phone: '',
  references: [
    { name: '', relationship: '', phone: '', email: '' },
    { name: '', relationship: '', phone: '', email: '' },
  ],
  emergency_name: '',
  emergency_relationship: '',
  emergency_phone: '',
  has_pets: false,
  pets: [],
  vehicles: [],
  has_eviction: false,
  eviction_details: '',
  has_felony: false,
  felony_details: '',
  has_bankruptcy: false,
  bankruptcy_details: '',
  desired_move_in: '',
  lease_term: '12',
  screening_consent: false,
  terms_accepted: false,
  signature: '',
  signature_date: '',
};

const steps: { key: ApplicationStep; label: string; icon: string }[] = [
  { key: 'personal', label: 'Personal Info', icon: '👤' },
  { key: 'employment', label: 'Employment', icon: '💼' },
  { key: 'rental', label: 'Rental History', icon: '🏠' },
  { key: 'references', label: 'References', icon: '📋' },
  { key: 'documents', label: 'Documents', icon: '📄' },
  { key: 'screening', label: 'Screening', icon: '✅' },
  { key: 'review', label: 'Review & Submit', icon: '📝' },
];

export function RentalApplicationPage() {
  const { propertyId } = useParams();
  const [searchParams] = useSearchParams();
  const unitId = searchParams.get('unit');
  
  const [currentStep, setCurrentStep] = useState<ApplicationStep>('personal');
  const [formData, setFormData] = useState<ApplicationFormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<Array<{ name: string; type: string; size: string }>>([]);

  const currentStepIndex = steps.findIndex(s => s.key === currentStep);

  const updateForm = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (currentStep === 'personal') {
      if (!formData.first_name) newErrors.first_name = 'First name is required';
      if (!formData.last_name) newErrors.last_name = 'Last name is required';
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.phone) newErrors.phone = 'Phone is required';
      if (!formData.date_of_birth) newErrors.date_of_birth = 'Date of birth is required';
      if (!formData.ssn) newErrors.ssn = 'SSN is required for background check';
    }
    
    if (currentStep === 'employment') {
      if (!formData.employer_name) newErrors.employer_name = 'Employer name is required';
      if (!formData.monthly_income) newErrors.monthly_income = 'Monthly income is required';
    }
    
    if (currentStep === 'rental') {
      if (!formData.current_address) newErrors.current_address = 'Current address is required';
    }
    
    if (currentStep === 'screening') {
      if (!formData.screening_consent) newErrors.screening_consent = 'You must consent to screening';
      if (!formData.terms_accepted) newErrors.terms_accepted = 'You must accept terms';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      const nextIndex = currentStepIndex + 1;
      if (nextIndex < steps.length) {
        setCurrentStep(steps[nextIndex].key);
      }
    }
  };

  const prevStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex].key);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    
    // Submit application
    console.log('Submitting application:', formData);
    alert('Application submitted successfully!');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setUploading(true);
      // Simulate upload
      setTimeout(() => {
        const newDocs = Array.from(files).map(file => ({
          name: file.name,
          type: file.type,
          size: `${(file.size / 1024).toFixed(1)} KB`,
        }));
        setUploadedDocs(prev => [...prev, ...newDocs]);
        setUploading(false);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Rental Application</h1>
              <p className="text-sm text-gray-500">Sunset Apartments - Unit 203</p>
            </div>
            <Badge variant="info">Application Fee: $50</Badge>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.key} className="flex items-center">
                <div 
                  className={`flex items-center gap-2 cursor-pointer ${
                    index <= currentStepIndex ? 'text-blue-600' : 'text-gray-400'
                  }`}
                  onClick={() => index < currentStepIndex && setCurrentStep(step.key)}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    index < currentStepIndex ? 'bg-blue-600 text-white' :
                    index === currentStepIndex ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-600' :
                    'bg-gray-200 text-gray-500'
                  }`}>
                    {index < currentStepIndex ? '✓' : step.icon}
                  </div>
                  <span className="hidden md:inline text-sm font-medium">{step.label}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-8 md:w-16 h-0.5 mx-2 ${
                    index < currentStepIndex ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Card>
          {/* Personal Info Step */}
          {currentStep === 'personal' && (
            <div className="space-y-6">
              <CardHeader title="Personal Information" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="First Name *"
                  value={formData.first_name}
                  onChange={(e) => updateForm('first_name', e.target.value)}
                  error={errors.first_name}
                />
                <Input
                  label="Last Name *"
                  value={formData.last_name}
                  onChange={(e) => updateForm('last_name', e.target.value)}
                  error={errors.last_name}
                />
                <Input
                  label="Email *"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  error={errors.email}
                />
                <Input
                  label="Phone *"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  error={errors.phone}
                />
                <Input
                  label="Date of Birth *"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => updateForm('date_of_birth', e.target.value)}
                  error={errors.date_of_birth}
                />
                <Input
                  label="Social Security Number *"
                  placeholder="XXX-XX-XXXX"
                  value={formData.ssn}
                  onChange={(e) => updateForm('ssn', e.target.value)}
                  error={errors.ssn}
                />
                <Input
                  label="Driver's License Number"
                  value={formData.drivers_license}
                  onChange={(e) => updateForm('drivers_license', e.target.value)}
                />
                <Select
                  label="DL State"
                  options={[
                    { value: '', label: 'Select State' },
                    { value: 'CA', label: 'California' },
                    { value: 'NY', label: 'New York' },
                    { value: 'TX', label: 'Texas' },
                    // ... more states
                  ]}
                  value={formData.dl_state}
                  onChange={(e) => updateForm('dl_state', e.target.value)}
                />
              </div>

              {/* Co-Applicants */}
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">Co-Applicants / Occupants</h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateForm('co_applicants', [...formData.co_applicants, { first_name: '', last_name: '', email: '', relationship: '' }])}
                  >
                    + Add Co-Applicant
                  </Button>
                </div>
                {formData.co_applicants.length === 0 ? (
                  <p className="text-gray-500 text-sm">No co-applicants added</p>
                ) : (
                  formData.co_applicants.map((co, index) => (
                    <div key={index} className="grid grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <Input
                        placeholder="First Name"
                        value={co.first_name}
                        onChange={(e) => {
                          const updated = [...formData.co_applicants];
                          updated[index].first_name = e.target.value;
                          updateForm('co_applicants', updated);
                        }}
                      />
                      <Input
                        placeholder="Last Name"
                        value={co.last_name}
                        onChange={(e) => {
                          const updated = [...formData.co_applicants];
                          updated[index].last_name = e.target.value;
                          updateForm('co_applicants', updated);
                        }}
                      />
                      <Input
                        placeholder="Email"
                        value={co.email}
                        onChange={(e) => {
                          const updated = [...formData.co_applicants];
                          updated[index].email = e.target.value;
                          updateForm('co_applicants', updated);
                        }}
                      />
                      <Select
                        options={[
                          { value: '', label: 'Relationship' },
                          { value: 'spouse', label: 'Spouse' },
                          { value: 'partner', label: 'Partner' },
                          { value: 'roommate', label: 'Roommate' },
                          { value: 'child', label: 'Child' },
                          { value: 'other', label: 'Other' },
                        ]}
                        value={co.relationship}
                        onChange={(e) => {
                          const updated = [...formData.co_applicants];
                          updated[index].relationship = e.target.value;
                          updateForm('co_applicants', updated);
                        }}
                      />
                    </div>
                  ))
                )}
              </div>

              {/* Pets */}
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">Pets</h3>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.has_pets}
                      onChange={(e) => updateForm('has_pets', e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm">I have pets</span>
                  </label>
                </div>
                {formData.has_pets && (
                  <div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => updateForm('pets', [...formData.pets, { type: '', breed: '', weight: '', name: '' }])}
                    >
                      + Add Pet
                    </Button>
                    {formData.pets.map((pet, index) => (
                      <div key={index} className="grid grid-cols-4 gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
                        <Select
                          options={[
                            { value: '', label: 'Pet Type' },
                            { value: 'dog', label: 'Dog' },
                            { value: 'cat', label: 'Cat' },
                            { value: 'bird', label: 'Bird' },
                            { value: 'fish', label: 'Fish' },
                            { value: 'other', label: 'Other' },
                          ]}
                          value={pet.type}
                          onChange={(e) => {
                            const updated = [...formData.pets];
                            updated[index].type = e.target.value;
                            updateForm('pets', updated);
                          }}
                        />
                        <Input placeholder="Breed" value={pet.breed} onChange={(e) => {
                          const updated = [...formData.pets];
                          updated[index].breed = e.target.value;
                          updateForm('pets', updated);
                        }} />
                        <Input placeholder="Weight (lbs)" value={pet.weight} onChange={(e) => {
                          const updated = [...formData.pets];
                          updated[index].weight = e.target.value;
                          updateForm('pets', updated);
                        }} />
                        <Input placeholder="Pet Name" value={pet.name} onChange={(e) => {
                          const updated = [...formData.pets];
                          updated[index].name = e.target.value;
                          updateForm('pets', updated);
                        }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Employment Step */}
          {currentStep === 'employment' && (
            <div className="space-y-6">
              <CardHeader title="Employment Information" />
              
              <h3 className="font-medium text-gray-700">Current Employment</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Employer Name *"
                  value={formData.employer_name}
                  onChange={(e) => updateForm('employer_name', e.target.value)}
                  error={errors.employer_name}
                />
                <Input
                  label="Employer Phone"
                  type="tel"
                  value={formData.employer_phone}
                  onChange={(e) => updateForm('employer_phone', e.target.value)}
                />
                <Input
                  label="Job Title"
                  value={formData.job_title}
                  onChange={(e) => updateForm('job_title', e.target.value)}
                />
                <Select
                  label="Employment Type"
                  options={[
                    { value: 'full_time', label: 'Full-Time' },
                    { value: 'part_time', label: 'Part-Time' },
                    { value: 'contract', label: 'Contract' },
                    { value: 'self_employed', label: 'Self-Employed' },
                    { value: 'retired', label: 'Retired' },
                    { value: 'student', label: 'Student' },
                    { value: 'unemployed', label: 'Unemployed' },
                  ]}
                  value={formData.employment_type}
                  onChange={(e) => updateForm('employment_type', e.target.value)}
                />
                <Input
                  label="Start Date"
                  type="date"
                  value={formData.employment_start}
                  onChange={(e) => updateForm('employment_start', e.target.value)}
                />
                <Input
                  label="Monthly Gross Income *"
                  type="number"
                  placeholder="$"
                  value={formData.monthly_income}
                  onChange={(e) => updateForm('monthly_income', e.target.value)}
                  error={errors.monthly_income}
                />
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-700 mb-4">Previous Employment (if less than 2 years at current job)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Previous Employer"
                    value={formData.prev_employer_name}
                    onChange={(e) => updateForm('prev_employer_name', e.target.value)}
                  />
                  <Input
                    label="Job Title"
                    value={formData.prev_job_title}
                    onChange={(e) => updateForm('prev_job_title', e.target.value)}
                  />
                  <Input
                    label="Start Date"
                    type="date"
                    value={formData.prev_employment_start}
                    onChange={(e) => updateForm('prev_employment_start', e.target.value)}
                  />
                  <Input
                    label="End Date"
                    type="date"
                    value={formData.prev_employment_end}
                    onChange={(e) => updateForm('prev_employment_end', e.target.value)}
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-700 mb-4">Additional Income (Optional)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Additional Monthly Income"
                    type="number"
                    placeholder="$"
                    value={formData.additional_income}
                    onChange={(e) => updateForm('additional_income', e.target.value)}
                  />
                  <Input
                    label="Source of Additional Income"
                    placeholder="e.g., Investments, Alimony, etc."
                    value={formData.additional_income_source}
                    onChange={(e) => updateForm('additional_income_source', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Rental History Step */}
          {currentStep === 'rental' && (
            <div className="space-y-6">
              <CardHeader title="Rental History" />
              
              <h3 className="font-medium text-gray-700">Current Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Street Address *"
                  className="md:col-span-2"
                  value={formData.current_address}
                  onChange={(e) => updateForm('current_address', e.target.value)}
                  error={errors.current_address}
                />
                <Input
                  label="City"
                  value={formData.current_city}
                  onChange={(e) => updateForm('current_city', e.target.value)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="State"
                    value={formData.current_state}
                    onChange={(e) => updateForm('current_state', e.target.value)}
                  />
                  <Input
                    label="ZIP"
                    value={formData.current_zip}
                    onChange={(e) => updateForm('current_zip', e.target.value)}
                  />
                </div>
                <Input
                  label="Monthly Rent"
                  type="number"
                  placeholder="$"
                  value={formData.current_rent}
                  onChange={(e) => updateForm('current_rent', e.target.value)}
                />
                <Input
                  label="Move-In Date"
                  type="date"
                  value={formData.current_move_in}
                  onChange={(e) => updateForm('current_move_in', e.target.value)}
                />
                <Input
                  label="Landlord/Manager Name"
                  value={formData.current_landlord_name}
                  onChange={(e) => updateForm('current_landlord_name', e.target.value)}
                />
                <Input
                  label="Landlord/Manager Phone"
                  type="tel"
                  value={formData.current_landlord_phone}
                  onChange={(e) => updateForm('current_landlord_phone', e.target.value)}
                />
                <Input
                  label="Reason for Leaving"
                  className="md:col-span-2"
                  value={formData.current_reason_leaving}
                  onChange={(e) => updateForm('current_reason_leaving', e.target.value)}
                />
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-700 mb-4">Previous Address (if less than 2 years at current)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Street Address"
                    className="md:col-span-2"
                    value={formData.prev_address}
                    onChange={(e) => updateForm('prev_address', e.target.value)}
                  />
                  <Input
                    label="City"
                    value={formData.prev_city}
                    onChange={(e) => updateForm('prev_city', e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="State"
                      value={formData.prev_state}
                      onChange={(e) => updateForm('prev_state', e.target.value)}
                    />
                    <Input
                      label="ZIP"
                      value={formData.prev_zip}
                      onChange={(e) => updateForm('prev_zip', e.target.value)}
                    />
                  </div>
                  <Input
                    label="Landlord Name"
                    value={formData.prev_landlord_name}
                    onChange={(e) => updateForm('prev_landlord_name', e.target.value)}
                  />
                  <Input
                    label="Landlord Phone"
                    type="tel"
                    value={formData.prev_landlord_phone}
                    onChange={(e) => updateForm('prev_landlord_phone', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* References Step */}
          {currentStep === 'references' && (
            <div className="space-y-6">
              <CardHeader title="References & Emergency Contact" />
              
              <h3 className="font-medium text-gray-700">Personal References (Non-Family)</h3>
              {formData.references.map((ref, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                  <Input
                    placeholder="Full Name"
                    value={ref.name}
                    onChange={(e) => {
                      const updated = [...formData.references];
                      updated[index].name = e.target.value;
                      updateForm('references', updated);
                    }}
                  />
                  <Input
                    placeholder="Relationship"
                    value={ref.relationship}
                    onChange={(e) => {
                      const updated = [...formData.references];
                      updated[index].relationship = e.target.value;
                      updateForm('references', updated);
                    }}
                  />
                  <Input
                    placeholder="Phone"
                    type="tel"
                    value={ref.phone}
                    onChange={(e) => {
                      const updated = [...formData.references];
                      updated[index].phone = e.target.value;
                      updateForm('references', updated);
                    }}
                  />
                  <Input
                    placeholder="Email"
                    type="email"
                    value={ref.email}
                    onChange={(e) => {
                      const updated = [...formData.references];
                      updated[index].email = e.target.value;
                      updateForm('references', updated);
                    }}
                  />
                </div>
              ))}

              <div className="border-t pt-6">
                <h3 className="font-medium text-gray-700 mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Full Name"
                    value={formData.emergency_name}
                    onChange={(e) => updateForm('emergency_name', e.target.value)}
                  />
                  <Input
                    label="Relationship"
                    value={formData.emergency_relationship}
                    onChange={(e) => updateForm('emergency_relationship', e.target.value)}
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    value={formData.emergency_phone}
                    onChange={(e) => updateForm('emergency_phone', e.target.value)}
                  />
                </div>
              </div>

              {/* Vehicles */}
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-700">Vehicles</h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateForm('vehicles', [...formData.vehicles, { make: '', model: '', year: '', license_plate: '', state: '' }])}
                  >
                    + Add Vehicle
                  </Button>
                </div>
                {formData.vehicles.map((vehicle, index) => (
                  <div key={index} className="grid grid-cols-5 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                    <Input placeholder="Make" value={vehicle.make} onChange={(e) => {
                      const updated = [...formData.vehicles];
                      updated[index].make = e.target.value;
                      updateForm('vehicles', updated);
                    }} />
                    <Input placeholder="Model" value={vehicle.model} onChange={(e) => {
                      const updated = [...formData.vehicles];
                      updated[index].model = e.target.value;
                      updateForm('vehicles', updated);
                    }} />
                    <Input placeholder="Year" value={vehicle.year} onChange={(e) => {
                      const updated = [...formData.vehicles];
                      updated[index].year = e.target.value;
                      updateForm('vehicles', updated);
                    }} />
                    <Input placeholder="License Plate" value={vehicle.license_plate} onChange={(e) => {
                      const updated = [...formData.vehicles];
                      updated[index].license_plate = e.target.value;
                      updateForm('vehicles', updated);
                    }} />
                    <Input placeholder="State" value={vehicle.state} onChange={(e) => {
                      const updated = [...formData.vehicles];
                      updated[index].state = e.target.value;
                      updateForm('vehicles', updated);
                    }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents Step */}
          {currentStep === 'documents' && (
            <div className="space-y-6">
              <CardHeader title="Required Documents" />
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 mb-2">Please upload the following documents:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>✓ Government-issued photo ID (Driver's License or Passport)</li>
                  <li>✓ Proof of income (2 most recent pay stubs or tax returns)</li>
                  <li>✓ Bank statements (last 2 months)</li>
                  <li>✓ Proof of renters insurance (if applicable)</li>
                </ul>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.jpg,.jpeg,.png"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="text-4xl mb-4">📎</div>
                  <p className="font-medium text-gray-700">Drop files here or click to upload</p>
                  <p className="text-sm text-gray-500 mt-1">PDF, JPG, PNG up to 10MB each</p>
                </label>
                {uploading && (
                  <div className="mt-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto" />
                    <p className="text-sm text-gray-500 mt-2">Uploading...</p>
                  </div>
                )}
              </div>

              {uploadedDocs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Uploaded Documents</h4>
                  {uploadedDocs.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span>📄</span>
                        <div>
                          <p className="font-medium text-sm">{doc.name}</p>
                          <p className="text-xs text-gray-500">{doc.size}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => {
                        setUploadedDocs(prev => prev.filter((_, i) => i !== index));
                      }}>
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Screening Step */}
          {currentStep === 'screening' && (
            <div className="space-y-6">
              <CardHeader title="Background Screening Authorization" />
              
              {/* Background Questions */}
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={formData.has_eviction}
                      onChange={(e) => updateForm('has_eviction', e.target.checked)}
                      className="mt-1 rounded"
                    />
                    <div>
                      <p className="font-medium">Have you ever been evicted or asked to move by a landlord?</p>
                      {formData.has_eviction && (
                        <textarea
                          className="mt-2 w-full p-2 border rounded text-sm"
                          placeholder="Please explain..."
                          value={formData.eviction_details}
                          onChange={(e) => updateForm('eviction_details', e.target.value)}
                          rows={2}
                        />
                      )}
                    </div>
                  </label>
                </div>

                <div className="p-4 border rounded-lg">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={formData.has_felony}
                      onChange={(e) => updateForm('has_felony', e.target.checked)}
                      className="mt-1 rounded"
                    />
                    <div>
                      <p className="font-medium">Have you ever been convicted of a felony?</p>
                      {formData.has_felony && (
                        <textarea
                          className="mt-2 w-full p-2 border rounded text-sm"
                          placeholder="Please explain..."
                          value={formData.felony_details}
                          onChange={(e) => updateForm('felony_details', e.target.value)}
                          rows={2}
                        />
                      )}
                    </div>
                  </label>
                </div>

                <div className="p-4 border rounded-lg">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={formData.has_bankruptcy}
                      onChange={(e) => updateForm('has_bankruptcy', e.target.checked)}
                      className="mt-1 rounded"
                    />
                    <div>
                      <p className="font-medium">Have you ever filed for bankruptcy?</p>
                      {formData.has_bankruptcy && (
                        <textarea
                          className="mt-2 w-full p-2 border rounded text-sm"
                          placeholder="Please explain..."
                          value={formData.bankruptcy_details}
                          onChange={(e) => updateForm('bankruptcy_details', e.target.value)}
                          rows={2}
                        />
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {/* Screening Consent */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                <h4 className="font-medium">Screening Authorization</h4>
                <div className="text-sm text-gray-600 max-h-40 overflow-y-auto p-3 bg-white border rounded">
                  <p className="mb-2">By checking the box below, I authorize the landlord and/or their agent to:</p>
                  <ul className="list-disc ml-5 space-y-1">
                    <li>Obtain a consumer credit report</li>
                    <li>Verify employment and income information</li>
                    <li>Contact previous landlords for rental history verification</li>
                    <li>Conduct a criminal background check</li>
                    <li>Verify the information provided in this application</li>
                  </ul>
                  <p className="mt-2">I understand that a $50 non-refundable application fee will be charged to process this application.</p>
                </div>
                
                <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${errors.screening_consent ? 'border-red-500' : ''}`}>
                  <input
                    type="checkbox"
                    checked={formData.screening_consent}
                    onChange={(e) => updateForm('screening_consent', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">I authorize the background screening as described above *</span>
                </label>

                <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${errors.terms_accepted ? 'border-red-500' : ''}`}>
                  <input
                    type="checkbox"
                    checked={formData.terms_accepted}
                    onChange={(e) => updateForm('terms_accepted', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">I agree to the <a href="#" className="text-blue-600">Terms & Conditions</a> and <a href="#" className="text-blue-600">Privacy Policy</a> *</span>
                </label>
              </div>
            </div>
          )}

          {/* Review Step */}
          {currentStep === 'review' && (
            <div className="space-y-6">
              <CardHeader title="Review & Submit Application" />
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800">✓ Please review your information before submitting. You will not be able to edit after submission.</p>
              </div>

              {/* Summary sections */}
              <div className="grid gap-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Personal Information</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <p><span className="text-gray-500">Name:</span> {formData.first_name} {formData.last_name}</p>
                    <p><span className="text-gray-500">Email:</span> {formData.email}</p>
                    <p><span className="text-gray-500">Phone:</span> {formData.phone}</p>
                    <p><span className="text-gray-500">DOB:</span> {formData.date_of_birth}</p>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Employment</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <p><span className="text-gray-500">Employer:</span> {formData.employer_name}</p>
                    <p><span className="text-gray-500">Title:</span> {formData.job_title}</p>
                    <p><span className="text-gray-500">Monthly Income:</span> ${formData.monthly_income}</p>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Current Address</h4>
                  <p className="text-sm">{formData.current_address}, {formData.current_city}, {formData.current_state} {formData.current_zip}</p>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Documents Uploaded</h4>
                  <p className="text-sm">{uploadedDocs.length} document(s) uploaded</p>
                </div>
              </div>

              {/* Signature */}
              <div className="border-t pt-6">
                <h4 className="font-medium mb-4">Electronic Signature</h4>
                <Input
                  label="Type your full legal name to sign"
                  value={formData.signature}
                  onChange={(e) => updateForm('signature', e.target.value)}
                  placeholder="John Smith"
                />
                <p className="text-sm text-gray-500 mt-2">
                  By typing my name above, I certify that all information provided is true and accurate to the best of my knowledge.
                </p>
              </div>

              {/* Application Fee */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Application Fee</p>
                    <p className="text-sm text-gray-500">Non-refundable processing fee</p>
                  </div>
                  <p className="text-2xl font-bold">$50.00</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStepIndex === 0}
            >
              ← Previous
            </Button>
            
            {currentStep === 'review' ? (
              <Button onClick={handleSubmit} disabled={!formData.signature}>
                Submit Application & Pay $50
              </Button>
            ) : (
              <Button onClick={nextStep}>
                Continue →
              </Button>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}

export default RentalApplicationPage;
