// Pet Management Component
// src/features/tenants/PetManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Heart,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Building,
  User,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Camera,
  FileText,
  Shield,
  PawPrint,
  Dog,
  Cat,
  Bird,
  Fish,
  Rabbit,
  Scale,
  Syringe,
  Award,
  Ban,
  Download,
  Upload,
  ChevronDown
} from 'lucide-react';
import { format, parseISO, differenceInYears, differenceInMonths, addYears, isBefore } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Pet {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  property_name: string;
  unit_number?: string;
  name: string;
  species: 'dog' | 'cat' | 'bird' | 'fish' | 'rabbit' | 'reptile' | 'other';
  breed?: string;
  color?: string;
  weight_lbs?: number;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'unknown';
  is_spayed_neutered?: boolean;
  is_service_animal: boolean;
  is_emotional_support: boolean;
  registration_number?: string;
  microchip_number?: string;
  photo_url?: string;
  vaccination_records: VaccinationRecord[];
  documents: PetDocument[];
  pet_deposit: {
    amount: number;
    paid: boolean;
    paid_date?: string;
    refundable: boolean;
  };
  pet_rent: {
    amount: number;
    frequency: 'monthly' | 'one_time';
  };
  status: 'active' | 'moved_out' | 'deceased' | 'rehomed';
  approved_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface VaccinationRecord {
  id: string;
  vaccine_type: string;
  administered_date: string;
  expiration_date: string;
  veterinarian?: string;
  document_url?: string;
}

interface PetDocument {
  id: string;
  document_type: 'vaccination' | 'registration' | 'service_animal_cert' | 'esa_letter' | 'vet_records' | 'photo' | 'other';
  name: string;
  url: string;
  uploaded_at: string;
}

interface PropertyPetPolicy {
  id: string;
  property_id: string;
  property_name: string;
  pets_allowed: boolean;
  allowed_species: string[];
  max_pets: number;
  max_weight_lbs?: number;
  restricted_breeds: string[];
  pet_deposit_required: boolean;
  pet_deposit_amount: number;
  pet_rent_amount: number;
  vaccination_required: boolean;
  registration_required: boolean;
  service_animals_exempt: boolean;
  notes?: string;
}

interface PetSummary {
  total_pets: number;
  active_pets: number;
  dogs: number;
  cats: number;
  other: number;
  service_animals: number;
  esa_animals: number;
  deposits_collected: number;
  monthly_pet_rent: number;
  expiring_vaccinations: number;
}

const petApi = {
  getPets: async (propertyId?: string): Promise<Pet[]> => {
    const response = await apiClient.get('/pets', { params: { property_id: propertyId } });
    return response.data;
  },
  getPet: async (id: string): Promise<Pet> => {
    const response = await apiClient.get(`/pets/${id}`);
    return response.data;
  },
  createPet: async (data: Partial<Pet>): Promise<Pet> => {
    const response = await apiClient.post('/pets', data);
    return response.data;
  },
  updatePet: async (id: string, data: Partial<Pet>): Promise<Pet> => {
    const response = await apiClient.patch(`/pets/${id}`, data);
    return response.data;
  },
  deletePet: async (id: string): Promise<void> => {
    await apiClient.delete(`/pets/${id}`);
  },
  addVaccination: async (petId: string, data: Partial<VaccinationRecord>): Promise<VaccinationRecord> => {
    const response = await apiClient.post(`/pets/${petId}/vaccinations`, data);
    return response.data;
  },
  uploadDocument: async (petId: string, file: File, documentType: string): Promise<PetDocument> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);
    const response = await apiClient.post(`/pets/${petId}/documents`, formData);
    return response.data;
  },
  getPolicies: async (): Promise<PropertyPetPolicy[]> => {
    const response = await apiClient.get('/pets/policies');
    return response.data;
  },
  updatePolicy: async (propertyId: string, data: Partial<PropertyPetPolicy>): Promise<PropertyPetPolicy> => {
    const response = await apiClient.patch(`/pets/policies/${propertyId}`, data);
    return response.data;
  },
  getSummary: async (): Promise<PetSummary> => {
    const response = await apiClient.get('/pets/summary');
    return response.data;
  }
};

const speciesConfig = {
  dog: { label: 'Dog', icon: Dog, color: 'bg-amber-100 text-amber-700' },
  cat: { label: 'Cat', icon: Cat, color: 'bg-violet-100 text-violet-700' },
  bird: { label: 'Bird', icon: Bird, color: 'bg-cyan-100 text-cyan-700' },
  fish: { label: 'Fish', icon: Fish, color: 'bg-blue-100 text-blue-700' },
  rabbit: { label: 'Rabbit', icon: Rabbit, color: 'bg-pink-100 text-pink-700' },
  reptile: { label: 'Reptile', icon: PawPrint, color: 'bg-emerald-100 text-emerald-700' },
  other: { label: 'Other', icon: Heart, color: 'bg-gray-100 text-gray-700' }
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  moved_out: { label: 'Moved Out', color: 'bg-gray-100 text-gray-500' },
  deceased: { label: 'Deceased', color: 'bg-gray-100 text-gray-500' },
  rehomed: { label: 'Rehomed', color: 'bg-blue-100 text-blue-700' }
};

export const PetManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [pets, setPets] = useState<Pet[]>([]);
  const [policies, setPolicies] = useState<PropertyPetPolicy[]>([]);
  const [summary, setSummary] = useState<PetSummary | null>(null);
  const [speciesFilter, setSpeciesFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showVaccinationModal, setShowVaccinationModal] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<PropertyPetPolicy | null>(null);
  const [activeTab, setActiveTab] = useState<'pets' | 'policies'>('pets');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [petsData, policiesData, summaryData] = await Promise.all([
        petApi.getPets(),
        petApi.getPolicies(),
        petApi.getSummary()
      ]);
      setPets(petsData);
      setPolicies(policiesData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load pet data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (pet: Pet) => {
    if (!confirm(`Remove ${pet.name} from the registry?`)) return;

    try {
      await petApi.deletePet(pet.id);
      showToast('Pet removed', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to remove pet', 'error');
    }
  };

  const filteredPets = useMemo(() => {
    return pets.filter(pet => {
      if (speciesFilter !== 'all' && pet.species !== speciesFilter) return false;
      if (statusFilter !== 'all' && pet.status !== statusFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          pet.name.toLowerCase().includes(query) ||
          pet.tenant_name.toLowerCase().includes(query) ||
          pet.property_name.toLowerCase().includes(query) ||
          pet.breed?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [pets, speciesFilter, statusFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate pets with expiring vaccinations
  const petsWithExpiringVaccinations = pets.filter(pet => {
    return pet.vaccination_records.some(vax => {
      if (!vax.expiration_date) return false;
      const expDate = parseISO(vax.expiration_date);
      const daysUntilExpiry = Math.ceil((expDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    });
  });

  if (loading && !summary) {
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
          <h1 className="text-2xl font-bold text-gray-900">Pet Management</h1>
          <p className="text-gray-500 mt-1">Track pets, vaccinations, and pet policies</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Register Pet
        </button>
      </div>

      {/* Alerts */}
      {petsWithExpiringVaccinations.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Syringe className="text-amber-500" size={24} />
              <div>
                <p className="font-medium text-amber-800">
                  {petsWithExpiringVaccinations.length} Pet{petsWithExpiringVaccinations.length > 1 ? 's' : ''} with Expiring Vaccinations
                </p>
                <p className="text-sm text-amber-600">Vaccinations expiring within 30 days</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
              View Details
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pets</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_pets}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <PawPrint className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Dogs</p>
                <p className="text-2xl font-bold text-amber-600">{summary.dogs}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Dog className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Cats</p>
                <p className="text-2xl font-bold text-violet-600">{summary.cats}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Cat className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Service Animals</p>
                <p className="text-2xl font-bold text-emerald-600">{summary.service_animals}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Award className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Deposits Collected</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.deposits_collected)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Shield className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Monthly Pet Rent</p>
                <p className="text-2xl font-bold text-cyan-600">{formatCurrency(summary.monthly_pet_rent)}</p>
              </div>
              <div className="p-3 bg-cyan-100 rounded-xl">
                <DollarSign className="text-cyan-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('pets')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'pets'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Pet Registry ({pets.filter(p => p.status === 'active').length})
        </button>
        <button
          onClick={() => setActiveTab('policies')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'policies'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Pet Policies ({policies.length})
        </button>
      </div>

      {/* Pets Tab */}
      {activeTab === 'pets' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search pets, tenants..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <select
                value={speciesFilter}
                onChange={(e) => setSpeciesFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="all">All Species</option>
                {Object.entries(speciesConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                {['active', 'all'].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 text-sm rounded-lg transition capitalize ${
                      statusFilter === status
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status === 'all' ? 'All' : status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Pet Cards */}
          <div className="grid grid-cols-3 gap-4">
            {filteredPets.map(pet => (
              <PetCard
                key={pet.id}
                pet={pet}
                onView={() => setSelectedPet(pet)}
                onDelete={() => handleDelete(pet)}
                onAddVaccination={() => {
                  setSelectedPet(pet);
                  setShowVaccinationModal(true);
                }}
              />
            ))}
          </div>

          {filteredPets.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <PawPrint className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Pets Found</h3>
              <p className="text-gray-500 mt-1">Register your first pet</p>
            </div>
          )}
        </>
      )}

      {/* Policies Tab */}
      {activeTab === 'policies' && (
        <PetPoliciesTable
          policies={policies}
          onEdit={(policy) => {
            setSelectedPolicy(policy);
            setShowPolicyModal(true);
          }}
        />
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreatePetModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Vaccination Modal */}
      {showVaccinationModal && selectedPet && (
        <AddVaccinationModal
          pet={selectedPet}
          onClose={() => {
            setShowVaccinationModal(false);
            setSelectedPet(null);
          }}
          onAdded={() => {
            setShowVaccinationModal(false);
            setSelectedPet(null);
            loadData();
          }}
        />
      )}

      {/* Policy Modal */}
      {showPolicyModal && selectedPolicy && (
        <EditPolicyModal
          policy={selectedPolicy}
          onClose={() => {
            setShowPolicyModal(false);
            setSelectedPolicy(null);
          }}
          onSaved={() => {
            setShowPolicyModal(false);
            setSelectedPolicy(null);
            loadData();
          }}
        />
      )}

      {/* Pet Detail Modal */}
      {selectedPet && !showVaccinationModal && (
        <PetDetailModal
          pet={selectedPet}
          onClose={() => setSelectedPet(null)}
          onAddVaccination={() => setShowVaccinationModal(true)}
        />
      )}
    </div>
  );
};

// Pet Card Component
interface PetCardProps {
  pet: Pet;
  onView: () => void;
  onDelete: () => void;
  onAddVaccination: () => void;
}

const PetCard: React.FC<PetCardProps> = ({ pet, onView, onDelete, onAddVaccination }) => {
  const species = speciesConfig[pet.species];
  const SpeciesIcon = species.icon;
  const status = statusConfig[pet.status];

  const calculateAge = () => {
    if (!pet.date_of_birth) return null;
    const dob = parseISO(pet.date_of_birth);
    const years = differenceInYears(new Date(), dob);
    if (years === 0) {
      const months = differenceInMonths(new Date(), dob);
      return `${months} month${months !== 1 ? 's' : ''}`;
    }
    return `${years} year${years !== 1 ? 's' : ''}`;
  };

  const hasExpiringVaccination = pet.vaccination_records.some(vax => {
    if (!vax.expiration_date) return false;
    const expDate = parseISO(vax.expiration_date);
    const daysUntilExpiry = Math.ceil((expDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Photo */}
          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
            {pet.photo_url ? (
              <img
                src={pet.photo_url}
                alt={pet.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${species.color}`}>
                <SpeciesIcon size={32} />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900">{pet.name}</h3>
              {pet.is_service_animal && (
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">Service</Badge>
              )}
              {pet.is_emotional_support && (
                <Badge className="bg-blue-100 text-blue-700 text-xs">ESA</Badge>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {species.label}
              {pet.breed && ` • ${pet.breed}`}
            </p>
            {calculateAge() && (
              <p className="text-sm text-gray-500">{calculateAge()} old</p>
            )}
          </div>

          <Badge className={status.color}>{status.label}</Badge>
        </div>

        {/* Owner Info */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-900">{pet.tenant_name}</p>
          <p className="text-xs text-gray-500">
            {pet.property_name}
            {pet.unit_number && ` • Unit ${pet.unit_number}`}
          </p>
        </div>

        {/* Vaccination Warning */}
        {hasExpiringVaccination && (
          <div className="mt-3 p-2 bg-amber-50 rounded-lg flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={16} />
            <span className="text-sm text-amber-700">Vaccination expiring soon</span>
          </div>
        )}

        {/* Financial */}
        <div className="mt-3 flex items-center justify-between text-sm">
          <div>
            <span className="text-gray-500">Deposit: </span>
            <span className={pet.pet_deposit.paid ? 'text-emerald-600' : 'text-red-600'}>
              {formatCurrency(pet.pet_deposit.amount)}
              {pet.pet_deposit.paid ? ' ✓' : ' (unpaid)'}
            </span>
          </div>
          {pet.pet_rent.amount > 0 && (
            <div>
              <span className="text-gray-500">Rent: </span>
              <span className="text-gray-900">{formatCurrency(pet.pet_rent.amount)}/mo</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center justify-between pt-3 border-t">
          <button
            onClick={onAddVaccination}
            className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
          >
            <Syringe size={14} />
            Add Vaccination
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={onView}
              className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
            >
              <Eye size={16} />
            </button>
            <button
              onClick={onDelete}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Pet Policies Table Component
interface PetPoliciesTableProps {
  policies: PropertyPetPolicy[];
  onEdit: (policy: PropertyPetPolicy) => void;
}

const PetPoliciesTable: React.FC<PetPoliciesTableProps> = ({ policies, onEdit }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Pets Allowed</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Max Pets</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Allowed Species</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Deposit</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Monthly Rent</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {policies.map(policy => (
            <tr key={policy.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <p className="font-medium text-gray-900">{policy.property_name}</p>
              </td>
              <td className="px-4 py-4 text-center">
                {policy.pets_allowed ? (
                  <CheckCircle className="inline text-emerald-500" size={20} />
                ) : (
                  <Ban className="inline text-red-500" size={20} />
                )}
              </td>
              <td className="px-4 py-4 text-center">
                <span className="text-gray-900">{policy.max_pets}</span>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-1">
                  {policy.allowed_species.map(species => (
                    <Badge
                      key={species}
                      className={speciesConfig[species as keyof typeof speciesConfig]?.color || 'bg-gray-100 text-gray-600'}
                    >
                      {speciesConfig[species as keyof typeof speciesConfig]?.label || species}
                    </Badge>
                  ))}
                </div>
              </td>
              <td className="px-4 py-4 text-right">
                {policy.pet_deposit_required ? (
                  <span className="font-medium text-gray-900">{formatCurrency(policy.pet_deposit_amount)}</span>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
              <td className="px-4 py-4 text-right">
                {policy.pet_rent_amount > 0 ? (
                  <span className="font-medium text-gray-900">{formatCurrency(policy.pet_rent_amount)}</span>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center justify-end">
                  <button
                    onClick={() => onEdit(policy)}
                    className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                  >
                    <Edit size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {policies.length === 0 && (
        <div className="text-center py-12">
          <Shield className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Pet Policies</h3>
          <p className="text-gray-500 mt-1">Configure pet policies for your properties</p>
        </div>
      )}
    </div>
  );
};

// Create Pet Modal
interface CreatePetModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreatePetModal: React.FC<CreatePetModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    tenant_id: '',
    name: '',
    species: 'dog' as const,
    breed: '',
    color: '',
    weight_lbs: '',
    date_of_birth: '',
    gender: 'unknown' as const,
    is_spayed_neutered: false,
    is_service_animal: false,
    is_emotional_support: false,
    microchip_number: '',
    pet_deposit_amount: '',
    pet_rent_amount: '',
    notes: ''
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await petApi.createPet({
        ...formData,
        weight_lbs: formData.weight_lbs ? parseFloat(formData.weight_lbs) : undefined,
        pet_deposit: {
          amount: parseFloat(formData.pet_deposit_amount) || 0,
          paid: false,
          refundable: true
        },
        pet_rent: {
          amount: parseFloat(formData.pet_rent_amount) || 0,
          frequency: 'monthly'
        }
      });
      showToast('Pet registered', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to register pet', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Register Pet" size="lg">
      <div className="space-y-6">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-4">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                step >= s ? 'bg-violet-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {s}
              </div>
              {s < 3 && (
                <div className={`w-12 h-1 mx-2 ${step > s ? 'bg-violet-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tenant *</label>
              <select
                value={formData.tenant_id}
                onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="">Select tenant...</option>
                <option value="1">John Smith - Sunset Apartments #101</option>
                <option value="2">Sarah Johnson - Downtown Plaza #202</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pet Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Species *</label>
                <select
                  value={formData.species}
                  onChange={(e) => setFormData(prev => ({ ...prev, species: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  {Object.entries(speciesConfig).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Breed</label>
                <input
                  type="text"
                  value={formData.breed}
                  onChange={(e) => setFormData(prev => ({ ...prev, breed: e.target.value }))}
                  placeholder="e.g., Labrador Retriever"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                  placeholder="e.g., Golden"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (lbs)</label>
                <input
                  type="number"
                  value={formData.weight_lbs}
                  onChange={(e) => setFormData(prev => ({ ...prev, weight_lbs: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value="unknown">Unknown</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Microchip Number</label>
              <input
                type="text"
                value={formData.microchip_number}
                onChange={(e) => setFormData(prev => ({ ...prev, microchip_number: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.is_spayed_neutered}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_spayed_neutered: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-gray-700">Spayed/Neutered</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.is_service_animal}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_service_animal: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-gray-700">Service Animal</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.is_emotional_support}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_emotional_support: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-gray-700">Emotional Support Animal (ESA)</span>
              </label>
            </div>
          </div>
        )}

        {/* Step 3: Financial */}
        {step === 3 && (
          <div className="space-y-4">
            {(formData.is_service_animal || formData.is_emotional_support) ? (
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-emerald-700 flex items-center gap-2">
                  <Award size={20} />
                  Service animals and ESAs are typically exempt from pet deposits and rent
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pet Deposit</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      value={formData.pet_deposit_amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, pet_deposit_amount: e.target.value }))}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Pet Rent</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      value={formData.pet_rent_amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, pet_rent_amount: e.target.value }))}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={() => {
              if (step < 3) {
                setStep(step + 1);
              } else {
                handleSubmit();
              }
            }}
            disabled={loading}
            className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {step === 3 ? 'Register Pet' : 'Continue'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Add Vaccination Modal
interface AddVaccinationModalProps {
  pet: Pet;
  onClose: () => void;
  onAdded: () => void;
}

const AddVaccinationModal: React.FC<AddVaccinationModalProps> = ({ pet, onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vaccine_type: '',
    administered_date: format(new Date(), 'yyyy-MM-dd'),
    expiration_date: '',
    veterinarian: ''
  });

  const commonVaccines = pet.species === 'dog' 
    ? ['Rabies', 'DHPP (Distemper)', 'Bordetella', 'Leptospirosis', 'Canine Influenza']
    : pet.species === 'cat'
    ? ['Rabies', 'FVRCP', 'FeLV', 'FIV']
    : ['Rabies'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await petApi.addVaccination(pet.id, formData);
      showToast('Vaccination record added', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add vaccination record', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Vaccination Record" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="font-medium text-gray-900">{pet.name}</p>
          <p className="text-sm text-gray-500">{speciesConfig[pet.species].label} • {pet.breed}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Vaccine Type *</label>
          <select
            value={formData.vaccine_type}
            onChange={(e) => setFormData(prev => ({ ...prev, vaccine_type: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select vaccine...</option>
            {commonVaccines.map(vax => (
              <option key={vax} value={vax}>{vax}</option>
            ))}
            <option value="other">Other</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Administered *</label>
            <input
              type="date"
              value={formData.administered_date}
              onChange={(e) => setFormData(prev => ({ ...prev, administered_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
            <input
              type="date"
              value={formData.expiration_date}
              onChange={(e) => setFormData(prev => ({ ...prev, expiration_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Veterinarian/Clinic</label>
          <input
            type="text"
            value={formData.veterinarian}
            onChange={(e) => setFormData(prev => ({ ...prev, veterinarian: e.target.value }))}
            placeholder="e.g., Dr. Smith at ABC Vet Clinic"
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
            Add Record
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Edit Policy Modal (simplified)
interface EditPolicyModalProps {
  policy: PropertyPetPolicy;
  onClose: () => void;
  onSaved: () => void;
}

const EditPolicyModal: React.FC<EditPolicyModalProps> = ({ policy, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    pets_allowed: policy.pets_allowed,
    max_pets: policy.max_pets,
    allowed_species: policy.allowed_species,
    max_weight_lbs: policy.max_weight_lbs?.toString() || '',
    pet_deposit_amount: policy.pet_deposit_amount.toString(),
    pet_rent_amount: policy.pet_rent_amount.toString(),
    restricted_breeds: policy.restricted_breeds
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await petApi.updatePolicy(policy.property_id, {
        ...formData,
        max_weight_lbs: formData.max_weight_lbs ? parseFloat(formData.max_weight_lbs) : undefined,
        pet_deposit_amount: parseFloat(formData.pet_deposit_amount),
        pet_rent_amount: parseFloat(formData.pet_rent_amount)
      });
      showToast('Policy updated', 'success');
      onSaved();
    } catch (error) {
      showToast('Failed to update policy', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Edit Pet Policy - ${policy.property_name}`} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.pets_allowed}
            onChange={(e) => setFormData(prev => ({ ...prev, pets_allowed: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-gray-700 font-medium">Pets Allowed</span>
        </label>

        {formData.pets_allowed && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Pets per Unit</label>
                <input
                  type="number"
                  value={formData.max_pets}
                  onChange={(e) => setFormData(prev => ({ ...prev, max_pets: parseInt(e.target.value) }))}
                  min={1}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Weight (lbs)</label>
                <input
                  type="number"
                  value={formData.max_weight_lbs}
                  onChange={(e) => setFormData(prev => ({ ...prev, max_weight_lbs: e.target.value }))}
                  placeholder="No limit"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pet Deposit</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={formData.pet_deposit_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, pet_deposit_amount: e.target.value }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Pet Rent</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={formData.pet_rent_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, pet_rent_amount: e.target.value }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>
          </>
        )}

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
            Save Policy
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Pet Detail Modal
interface PetDetailModalProps {
  pet: Pet;
  onClose: () => void;
  onAddVaccination: () => void;
}

const PetDetailModal: React.FC<PetDetailModalProps> = ({ pet, onClose, onAddVaccination }) => {
  const species = speciesConfig[pet.species];
  const SpeciesIcon = species.icon;
  const status = statusConfig[pet.status];

  const calculateAge = () => {
    if (!pet.date_of_birth) return 'Unknown';
    const dob = parseISO(pet.date_of_birth);
    const years = differenceInYears(new Date(), dob);
    if (years === 0) {
      const months = differenceInMonths(new Date(), dob);
      return `${months} month${months !== 1 ? 's' : ''}`;
    }
    return `${years} year${years !== 1 ? 's' : ''}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Pet Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="w-24 h-24 rounded-xl overflow-hidden">
            {pet.photo_url ? (
              <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${species.color}`}>
                <SpeciesIcon size={40} />
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xl font-bold text-gray-900">{pet.name}</h3>
              {pet.is_service_animal && <Badge className="bg-emerald-100 text-emerald-700">Service Animal</Badge>}
              {pet.is_emotional_support && <Badge className="bg-blue-100 text-blue-700">ESA</Badge>}
              <Badge className={status.color}>{status.label}</Badge>
            </div>
            <p className="text-gray-500">{species.label} • {pet.breed || 'Unknown breed'}</p>
            <p className="text-gray-500">Age: {calculateAge()}</p>
          </div>
        </div>

        {/* Owner */}
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Owner Information</h4>
          <div className="p-3 border rounded-lg">
            <p className="font-medium text-gray-900">{pet.tenant_name}</p>
            <p className="text-sm text-gray-500">
              {pet.property_name}
              {pet.unit_number && ` • Unit ${pet.unit_number}`}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Gender</span>
              <span className="font-medium text-gray-900 capitalize">{pet.gender}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Weight</span>
              <span className="font-medium text-gray-900">{pet.weight_lbs ? `${pet.weight_lbs} lbs` : '-'}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Spayed/Neutered</span>
              <span className="font-medium text-gray-900">{pet.is_spayed_neutered ? 'Yes' : 'No'}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Microchip</span>
              <span className="font-medium text-gray-900">{pet.microchip_number || '-'}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Pet Deposit</span>
              <span className={`font-medium ${pet.pet_deposit.paid ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(pet.pet_deposit.amount)} {pet.pet_deposit.paid ? '(paid)' : '(unpaid)'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Monthly Rent</span>
              <span className="font-medium text-gray-900">
                {pet.pet_rent.amount > 0 ? formatCurrency(pet.pet_rent.amount) : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Vaccinations */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900">Vaccination Records</h4>
            <button
              onClick={onAddVaccination}
              className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
            >
              <Plus size={14} />
              Add Record
            </button>
          </div>
          {pet.vaccination_records.length > 0 ? (
            <div className="space-y-2">
              {pet.vaccination_records.map(vax => {
                const isExpired = vax.expiration_date && isBefore(parseISO(vax.expiration_date), new Date());
                const isExpiringSoon = vax.expiration_date && !isExpired && 
                  Math.ceil((parseISO(vax.expiration_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) <= 30;

                return (
                  <div key={vax.id} className={`p-3 rounded-lg border ${
                    isExpired ? 'bg-red-50 border-red-200' :
                    isExpiringSoon ? 'bg-amber-50 border-amber-200' :
                    'bg-gray-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Syringe size={16} className={
                          isExpired ? 'text-red-500' :
                          isExpiringSoon ? 'text-amber-500' :
                          'text-emerald-500'
                        } />
                        <span className="font-medium">{vax.vaccine_type}</span>
                      </div>
                      {isExpired && <Badge className="bg-red-100 text-red-700">Expired</Badge>}
                      {isExpiringSoon && <Badge className="bg-amber-100 text-amber-700">Expiring Soon</Badge>}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">
                      Given: {format(parseISO(vax.administered_date), 'MMM d, yyyy')}
                      {vax.expiration_date && ` • Expires: ${format(parseISO(vax.expiration_date), 'MMM d, yyyy')}`}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No vaccination records</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PetManagement;
