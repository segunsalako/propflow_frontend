// Pet Management Component
// src/features/pets/PetManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Dog,
  Cat,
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
  FileText,
  Loader2,
  Download,
  Camera,
  Shield,
  Heart,
  Weight,
  Syringe,
  ClipboardList,
  Ban,
  PawPrint
} from 'lucide-react';
import { format, parseISO, differenceInYears, differenceInMonths, addYears } from 'date-fns';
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
  species: 'dog' | 'cat' | 'bird' | 'fish' | 'reptile' | 'small_animal' | 'other';
  breed?: string;
  color?: string;
  weight_lbs?: number;
  date_of_birth?: string;
  gender: 'male' | 'female' | 'unknown';
  is_spayed_neutered: boolean;
  photo_url?: string;
  registration_date: string;
  status: 'active' | 'moved_out' | 'deceased' | 'rehomed';
  deposit: PetDeposit;
  vaccinations: Vaccination[];
  documents: PetDocument[];
  veterinarian?: {
    name: string;
    phone: string;
    clinic: string;
  };
  emergency_contact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  behavioral_notes?: string;
  created_at: string;
  updated_at: string;
}

interface PetDeposit {
  amount: number;
  monthly_pet_rent: number;
  deposit_paid: boolean;
  deposit_paid_date?: string;
  deposit_refunded?: boolean;
  deposit_refunded_date?: string;
}

interface Vaccination {
  id: string;
  type: string;
  date_administered: string;
  expiration_date?: string;
  veterinarian?: string;
  document_url?: string;
}

interface PetDocument {
  id: string;
  type: 'registration' | 'vaccination' | 'license' | 'insurance' | 'agreement' | 'photo' | 'other';
  name: string;
  url: string;
  uploaded_at: string;
}

interface PetPolicy {
  id: string;
  property_id: string;
  property_name: string;
  pets_allowed: boolean;
  max_pets: number;
  max_weight_lbs?: number;
  allowed_species: string[];
  restricted_breeds: string[];
  pet_deposit: number;
  monthly_pet_rent: number;
  requires_vaccination_proof: boolean;
  requires_spay_neuter: boolean;
  requires_liability_insurance: boolean;
  additional_requirements?: string;
  created_at: string;
  updated_at: string;
}

interface PetSummary {
  total_pets: number;
  dogs: number;
  cats: number;
  other: number;
  total_pet_deposits: number;
  monthly_pet_rent_revenue: number;
  expiring_vaccinations: number;
  pending_approvals: number;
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
  addVaccination: async (petId: string, vaccination: Partial<Vaccination>): Promise<Vaccination> => {
    const response = await apiClient.post(`/pets/${petId}/vaccinations`, vaccination);
    return response.data;
  },
  uploadDocument: async (petId: string, file: File, type: string): Promise<PetDocument> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    const response = await apiClient.post(`/pets/${petId}/documents`, formData);
    return response.data;
  },
  getPolicies: async (): Promise<PetPolicy[]> => {
    const response = await apiClient.get('/pets/policies');
    return response.data;
  },
  updatePolicy: async (id: string, data: Partial<PetPolicy>): Promise<PetPolicy> => {
    const response = await apiClient.patch(`/pets/policies/${id}`, data);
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
  bird: { label: 'Bird', icon: PawPrint, color: 'bg-cyan-100 text-cyan-700' },
  fish: { label: 'Fish', icon: PawPrint, color: 'bg-blue-100 text-blue-700' },
  reptile: { label: 'Reptile', icon: PawPrint, color: 'bg-emerald-100 text-emerald-700' },
  small_animal: { label: 'Small Animal', icon: PawPrint, color: 'bg-pink-100 text-pink-700' },
  other: { label: 'Other', icon: PawPrint, color: 'bg-gray-100 text-gray-700' }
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
  const [policies, setPolicies] = useState<PetPolicy[]>([]);
  const [summary, setSummary] = useState<PetSummary | null>(null);
  const [speciesFilter, setSpeciesFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showVaccinationModal, setShowVaccinationModal] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<PetPolicy | null>(null);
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

  const calculateAge = (dateOfBirth?: string) => {
    if (!dateOfBirth) return null;
    const dob = parseISO(dateOfBirth);
    const years = differenceInYears(new Date(), dob);
    if (years === 0) {
      const months = differenceInMonths(new Date(), dob);
      return `${months} month${months !== 1 ? 's' : ''}`;
    }
    return `${years} year${years !== 1 ? 's' : ''}`;
  };

  // Get pets with expiring vaccinations
  const petsWithExpiringVaccinations = pets.filter(pet => {
    return pet.vaccinations.some(v => {
      if (!v.expiration_date) return false;
      const daysUntilExpiry = Math.ceil((parseISO(v.expiration_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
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
          <p className="text-gray-500 mt-1">Track pets, vaccinations, and policies</p>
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
            <button
              onClick={() => setSpeciesFilter('all')}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            >
              View All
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
                <p className="text-sm text-gray-500">Pet Deposits</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_pet_deposits)}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Shield className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Monthly Rent</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.monthly_pet_rent_revenue)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <DollarSign className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Expiring Vaccines</p>
                <p className="text-2xl font-bold text-amber-600">{summary.expiring_vaccinations}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Syringe className="text-amber-600" size={20} />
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
          Registered Pets ({pets.filter(p => p.status === 'active').length})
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
                  placeholder="Search pets, tenants, breeds..."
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
                    className={`px-4 py-2 text-sm rounded-lg transition ${
                      statusFilter === status
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status === 'all' ? 'All' : 'Active Only'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Pets Grid */}
          <div className="grid grid-cols-3 gap-6">
            {filteredPets.map(pet => (
              <PetCard
                key={pet.id}
                pet={pet}
                onView={() => setSelectedPet(pet)}
                onAddVaccination={() => {
                  setSelectedPet(pet);
                  setShowVaccinationModal(true);
                }}
                onDelete={() => handleDelete(pet)}
                calculateAge={calculateAge}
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
        <PoliciesTable
          policies={policies}
          onEdit={(policy) => {
            setSelectedPolicy(policy);
            setShowPolicyModal(true);
          }}
        />
      )}

      {/* Create Pet Modal */}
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
          calculateAge={calculateAge}
        />
      )}
    </div>
  );
};

// Pet Card Component
interface PetCardProps {
  pet: Pet;
  onView: () => void;
  onAddVaccination: () => void;
  onDelete: () => void;
  calculateAge: (dob?: string) => string | null;
}

const PetCard: React.FC<PetCardProps> = ({ pet, onView, onAddVaccination, onDelete, calculateAge }) => {
  const speciesInfo = speciesConfig[pet.species];
  const SpeciesIcon = speciesInfo.icon;
  const status = statusConfig[pet.status];
  const age = calculateAge(pet.date_of_birth);

  const hasExpiringVaccinations = pet.vaccinations.some(v => {
    if (!v.expiration_date) return false;
    const daysUntilExpiry = Math.ceil((parseISO(v.expiration_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
      {/* Photo */}
      <div className="relative h-40 bg-gray-100">
        {pet.photo_url ? (
          <img
            src={pet.photo_url}
            alt={pet.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <SpeciesIcon className="text-gray-300" size={64} />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge className={speciesInfo.color}>
            <SpeciesIcon size={14} className="mr-1" />
            {speciesInfo.label}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge className={status.color}>{status.label}</Badge>
        </div>
        {hasExpiringVaccinations && (
          <div className="absolute bottom-3 right-3">
            <div className="p-2 bg-amber-500 rounded-full">
              <Syringe className="text-white" size={16} />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-lg text-gray-900">{pet.name}</h3>
            {pet.breed && <p className="text-sm text-gray-500">{pet.breed}</p>}
          </div>
          {age && (
            <span className="text-sm text-gray-500">{age}</span>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          {pet.weight_lbs && (
            <span className="flex items-center gap-1">
              <Weight size={14} />
              {pet.weight_lbs} lbs
            </span>
          )}
          <span className="capitalize">{pet.gender}</span>
          {pet.is_spayed_neutered && (
            <Badge className="bg-emerald-100 text-emerald-700 text-xs">
              {pet.gender === 'female' ? 'Spayed' : 'Neutered'}
            </Badge>
          )}
        </div>

        <div className="p-3 bg-gray-50 rounded-lg mb-4">
          <p className="text-sm font-medium text-gray-900">{pet.tenant_name}</p>
          <p className="text-sm text-gray-500">
            {pet.property_name}
            {pet.unit_number && ` • Unit ${pet.unit_number}`}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="text-gray-500">Deposit: </span>
            <span className={`font-medium ${pet.deposit.deposit_paid ? 'text-emerald-600' : 'text-red-600'}`}>
              ${pet.deposit.amount}
              {pet.deposit.deposit_paid ? ' ✓' : ' (unpaid)'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onAddVaccination}
              className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
              title="Add vaccination"
            >
              <Syringe size={16} />
            </button>
            <button
              onClick={onView}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
              title="View details"
            >
              <Eye size={16} />
            </button>
            <button
              onClick={onDelete}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
              title="Remove"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Policies Table Component
interface PoliciesTableProps {
  policies: PetPolicy[];
  onEdit: (policy: PetPolicy) => void;
}

const PoliciesTable: React.FC<PoliciesTableProps> = ({ policies, onEdit }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Pets Allowed</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Max Pets</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Max Weight</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Deposit</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Monthly Rent</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Requirements</th>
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
                  <CheckCircle className="mx-auto text-emerald-500" size={20} />
                ) : (
                  <Ban className="mx-auto text-red-500" size={20} />
                )}
              </td>
              <td className="px-4 py-4 text-center">
                <span className="font-medium text-gray-900">{policy.max_pets}</span>
              </td>
              <td className="px-4 py-4 text-center">
                {policy.max_weight_lbs ? (
                  <span className="text-gray-600">{policy.max_weight_lbs} lbs</span>
                ) : (
                  <span className="text-gray-400">No limit</span>
                )}
              </td>
              <td className="px-4 py-4 text-right">
                <span className="font-semibold text-gray-900">{formatCurrency(policy.pet_deposit)}</span>
              </td>
              <td className="px-4 py-4 text-right">
                <span className="font-semibold text-emerald-600">{formatCurrency(policy.monthly_pet_rent)}</span>
              </td>
              <td className="px-4 py-4 text-center">
                <div className="flex items-center justify-center gap-1">
                  {policy.requires_vaccination_proof && (
                    <div className="p-1 bg-blue-100 rounded" title="Vaccination required">
                      <Syringe size={14} className="text-blue-600" />
                    </div>
                  )}
                  {policy.requires_spay_neuter && (
                    <div className="p-1 bg-violet-100 rounded" title="Spay/neuter required">
                      <Heart size={14} className="text-violet-600" />
                    </div>
                  )}
                  {policy.requires_liability_insurance && (
                    <div className="p-1 bg-emerald-100 rounded" title="Insurance required">
                      <Shield size={14} className="text-emerald-600" />
                    </div>
                  )}
                </div>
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
          <ClipboardList className="mx-auto text-gray-300 mb-4" size={48} />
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
    deposit_amount: '',
    monthly_pet_rent: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await petApi.createPet({
        ...formData,
        weight_lbs: formData.weight_lbs ? parseFloat(formData.weight_lbs) : undefined,
        deposit: {
          amount: parseFloat(formData.deposit_amount) || 0,
          monthly_pet_rent: parseFloat(formData.monthly_pet_rent) || 0,
          deposit_paid: false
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
      <form onSubmit={handleSubmit} className="space-y-4">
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
              placeholder="e.g., Max"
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
              placeholder="e.g., Golden Retriever"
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

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (lbs)</label>
            <input
              type="number"
              value={formData.weight_lbs}
              onChange={(e) => setFormData(prev => ({ ...prev, weight_lbs: e.target.value }))}
              placeholder="0"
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

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.is_spayed_neutered}
            onChange={(e) => setFormData(prev => ({ ...prev, is_spayed_neutered: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-gray-700">Spayed/Neutered</span>
        </label>

        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 mb-3">Fees</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pet Deposit *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="number"
                  value={formData.deposit_amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, deposit_amount: e.target.value }))}
                  required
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
                  value={formData.monthly_pet_rent}
                  onChange={(e) => setFormData(prev => ({ ...prev, monthly_pet_rent: e.target.value }))}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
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
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Register Pet
          </button>
        </div>
      </form>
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
    type: '',
    date_administered: format(new Date(), 'yyyy-MM-dd'),
    expiration_date: '',
    veterinarian: ''
  });

  const commonVaccinations = pet.species === 'dog' 
    ? ['Rabies', 'DHPP', 'Bordetella', 'Leptospirosis', 'Lyme', 'Canine Influenza']
    : pet.species === 'cat'
    ? ['Rabies', 'FVRCP', 'FeLV', 'FIV']
    : ['Rabies', 'Other'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await petApi.addVaccination(pet.id, {
        type: formData.type,
        date_administered: formData.date_administered,
        expiration_date: formData.expiration_date || undefined,
        veterinarian: formData.veterinarian || undefined
      });
      showToast('Vaccination added', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add vaccination', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Vaccination" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="font-medium text-gray-900">{pet.name}</p>
          <p className="text-sm text-gray-500">{pet.breed || speciesConfig[pet.species].label}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Vaccination Type *</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select type...</option>
            {commonVaccinations.map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Administered *</label>
            <input
              type="date"
              value={formData.date_administered}
              onChange={(e) => setFormData(prev => ({ ...prev, date_administered: e.target.value }))}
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Veterinarian</label>
          <input
            type="text"
            value={formData.veterinarian}
            onChange={(e) => setFormData(prev => ({ ...prev, veterinarian: e.target.value }))}
            placeholder="Vet name or clinic"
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
            Add Vaccination
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Edit Policy Modal
interface EditPolicyModalProps {
  policy: PetPolicy;
  onClose: () => void;
  onSaved: () => void;
}

const EditPolicyModal: React.FC<EditPolicyModalProps> = ({ policy, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    pets_allowed: policy.pets_allowed,
    max_pets: policy.max_pets.toString(),
    max_weight_lbs: policy.max_weight_lbs?.toString() || '',
    pet_deposit: policy.pet_deposit.toString(),
    monthly_pet_rent: policy.monthly_pet_rent.toString(),
    requires_vaccination_proof: policy.requires_vaccination_proof,
    requires_spay_neuter: policy.requires_spay_neuter,
    requires_liability_insurance: policy.requires_liability_insurance
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await petApi.updatePolicy(policy.id, {
        pets_allowed: formData.pets_allowed,
        max_pets: parseInt(formData.max_pets),
        max_weight_lbs: formData.max_weight_lbs ? parseInt(formData.max_weight_lbs) : undefined,
        pet_deposit: parseFloat(formData.pet_deposit),
        monthly_pet_rent: parseFloat(formData.monthly_pet_rent),
        requires_vaccination_proof: formData.requires_vaccination_proof,
        requires_spay_neuter: formData.requires_spay_neuter,
        requires_liability_insurance: formData.requires_liability_insurance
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
    <Modal isOpen={true} onClose={onClose} title="Edit Pet Policy" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="font-medium text-gray-900">{policy.property_name}</p>
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.pets_allowed}
            onChange={(e) => setFormData(prev => ({ ...prev, pets_allowed: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="font-medium text-gray-700">Pets Allowed</span>
        </label>

        {formData.pets_allowed && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Pets</label>
                <input
                  type="number"
                  value={formData.max_pets}
                  onChange={(e) => setFormData(prev => ({ ...prev, max_pets: e.target.value }))}
                  min="1"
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
                    value={formData.pet_deposit}
                    onChange={(e) => setFormData(prev => ({ ...prev, pet_deposit: e.target.value }))}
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
                    value={formData.monthly_pet_rent}
                    onChange={(e) => setFormData(prev => ({ ...prev, monthly_pet_rent: e.target.value }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.requires_vaccination_proof}
                  onChange={(e) => setFormData(prev => ({ ...prev, requires_vaccination_proof: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-gray-700">Require vaccination proof</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.requires_spay_neuter}
                  onChange={(e) => setFormData(prev => ({ ...prev, requires_spay_neuter: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-gray-700">Require spay/neuter</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.requires_liability_insurance}
                  onChange={(e) => setFormData(prev => ({ ...prev, requires_liability_insurance: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-gray-700">Require liability insurance</span>
              </label>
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
            Save Changes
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
  calculateAge: (dob?: string) => string | null;
}

const PetDetailModal: React.FC<PetDetailModalProps> = ({ pet, onClose, onAddVaccination, calculateAge }) => {
  const speciesInfo = speciesConfig[pet.species];
  const SpeciesIcon = speciesInfo.icon;
  const status = statusConfig[pet.status];
  const age = calculateAge(pet.date_of_birth);

  return (
    <Modal isOpen={true} onClose={onClose} title="Pet Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start gap-6">
          <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
            {pet.photo_url ? (
              <img
                src={pet.photo_url}
                alt={pet.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <SpeciesIcon className="text-gray-300" size={48} />
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-900">{pet.name}</h2>
              <Badge className={status.color}>{status.label}</Badge>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className={speciesInfo.color}>
                <SpeciesIcon size={14} className="mr-1" />
                {speciesInfo.label}
              </Badge>
              {pet.breed && <span className="text-gray-600">{pet.breed}</span>}
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              {age && (
                <div>
                  <span className="text-gray-500">Age:</span>
                  <span className="ml-2 font-medium text-gray-900">{age}</span>
                </div>
              )}
              {pet.weight_lbs && (
                <div>
                  <span className="text-gray-500">Weight:</span>
                  <span className="ml-2 font-medium text-gray-900">{pet.weight_lbs} lbs</span>
                </div>
              )}
              <div>
                <span className="text-gray-500">Gender:</span>
                <span className="ml-2 font-medium text-gray-900 capitalize">{pet.gender}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Owner Info */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Owner</h4>
          <p className="font-medium text-gray-900">{pet.tenant_name}</p>
          <p className="text-sm text-gray-500">
            {pet.property_name}
            {pet.unit_number && ` • Unit ${pet.unit_number}`}
          </p>
        </div>

        {/* Deposit Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Pet Deposit</p>
            <p className="text-2xl font-bold text-gray-900">${pet.deposit.amount}</p>
            <Badge className={pet.deposit.deposit_paid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
              {pet.deposit.deposit_paid ? 'Paid' : 'Unpaid'}
            </Badge>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Monthly Pet Rent</p>
            <p className="text-2xl font-bold text-emerald-600">${pet.deposit.monthly_pet_rent}/mo</p>
          </div>
        </div>

        {/* Vaccinations */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900">Vaccinations</h4>
            <button
              onClick={onAddVaccination}
              className="px-3 py-1.5 text-sm bg-violet-100 text-violet-700 rounded-lg hover:bg-violet-200 flex items-center gap-1"
            >
              <Plus size={14} />
              Add
            </button>
          </div>
          {pet.vaccinations.length > 0 ? (
            <div className="space-y-2">
              {pet.vaccinations.map(vacc => {
                const isExpiring = vacc.expiration_date && 
                  Math.ceil((parseISO(vacc.expiration_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) <= 30;
                const isExpired = vacc.expiration_date && parseISO(vacc.expiration_date) < new Date();

                return (
                  <div key={vacc.id} className={`p-3 rounded-lg ${
                    isExpired ? 'bg-red-50' : isExpiring ? 'bg-amber-50' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{vacc.type}</p>
                        <p className="text-sm text-gray-500">
                          Administered: {format(parseISO(vacc.date_administered), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <div className="text-right">
                        {vacc.expiration_date && (
                          <>
                            <p className={`text-sm font-medium ${
                              isExpired ? 'text-red-600' : isExpiring ? 'text-amber-600' : 'text-gray-600'
                            }`}>
                              {isExpired ? 'Expired' : 'Expires'}: {format(parseISO(vacc.expiration_date), 'MMM d, yyyy')}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No vaccinations recorded</p>
          )}
        </div>

        {/* Vet Info */}
        {pet.veterinarian && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">Veterinarian</h4>
            <p className="font-medium text-blue-900">{pet.veterinarian.name}</p>
            <p className="text-sm text-blue-700">{pet.veterinarian.clinic}</p>
            <p className="text-sm text-blue-700">{pet.veterinarian.phone}</p>
          </div>
        )}

        {/* Behavioral Notes */}
        {pet.behavioral_notes && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Behavioral Notes</h4>
            <p className="text-gray-600 p-3 bg-gray-50 rounded-lg">{pet.behavioral_notes}</p>
          </div>
        )}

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
