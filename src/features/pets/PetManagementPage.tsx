// Pet Management
// src/features/pets/PetManagementPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Pet {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  unit: string;
  name: string;
  type: 'dog' | 'cat' | 'bird' | 'fish' | 'reptile' | 'other';
  breed?: string;
  weight?: number;
  color?: string;
  age?: number;
  vaccinated: boolean;
  vaccination_date?: string;
  vaccination_expiry?: string;
  spayed_neutered: boolean;
  pet_deposit: number;
  pet_rent: number;
  registration_date: string;
  photo_url?: string;
  documents: Array<{
    name: string;
    type: 'vaccination' | 'license' | 'insurance' | 'vet_records';
    url: string;
    expiry?: string;
  }>;
  status: 'active' | 'removed' | 'pending_approval';
  notes?: string;
}

interface PetPolicy {
  id: string;
  property_id: string;
  property_name: string;
  pets_allowed: boolean;
  max_pets: number;
  allowed_types: string[];
  breed_restrictions: string[];
  weight_limit?: number;
  pet_deposit: number;
  pet_rent: number;
  requires_vaccination: boolean;
  requires_spay_neuter: boolean;
  requires_insurance: boolean;
  rules: string[];
}

interface PetIncident {
  id: string;
  pet_id: string;
  pet_name: string;
  tenant_name: string;
  property_name: string;
  unit: string;
  incident_type: 'noise' | 'damage' | 'aggression' | 'waste' | 'other';
  description: string;
  reported_by: string;
  reported_date: string;
  severity: 'low' | 'medium' | 'high';
  status: 'open' | 'investigating' | 'resolved' | 'warning_issued';
  resolution?: string;
}

export function PetManagementPage() {
  const [activeTab, setActiveTab] = useState('pets');
  const [pets, setPets] = useState<Pet[]>([]);
  const [policies, setPolicies] = useState<PetPolicy[]>([]);
  const [incidents, setIncidents] = useState<PetIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPetModal, setShowPetModal] = useState(false);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setPets([
        {
          id: '1',
          tenant_id: '1',
          tenant_name: 'John Smith',
          property_name: 'Sunset Apartments',
          unit: '101',
          name: 'Max',
          type: 'dog',
          breed: 'Golden Retriever',
          weight: 65,
          color: 'Golden',
          age: 4,
          vaccinated: true,
          vaccination_date: '2025-06-15',
          vaccination_expiry: '2026-06-15',
          spayed_neutered: true,
          pet_deposit: 500,
          pet_rent: 50,
          registration_date: '2024-09-01',
          documents: [
            { name: 'Rabies Certificate', type: 'vaccination', url: '#', expiry: '2026-06-15' },
            { name: 'Pet License', type: 'license', url: '#', expiry: '2026-01-01' },
          ],
          status: 'active',
        },
        {
          id: '2',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          property_name: 'Sunset Apartments',
          unit: '203',
          name: 'Whiskers',
          type: 'cat',
          breed: 'Persian',
          weight: 12,
          color: 'White',
          age: 3,
          vaccinated: true,
          vaccination_date: '2025-08-20',
          vaccination_expiry: '2026-08-20',
          spayed_neutered: true,
          pet_deposit: 400,
          pet_rent: 35,
          registration_date: '2023-06-15',
          documents: [
            { name: 'Vaccination Records', type: 'vaccination', url: '#', expiry: '2026-08-20' },
          ],
          status: 'active',
        },
        {
          id: '3',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          property_name: 'Parkview Residences',
          unit: '105',
          name: 'Buddy',
          type: 'dog',
          breed: 'Labrador Mix',
          weight: 55,
          color: 'Black',
          age: 2,
          vaccinated: false,
          spayed_neutered: false,
          pet_deposit: 500,
          pet_rent: 50,
          registration_date: '2025-12-15',
          documents: [],
          status: 'pending_approval',
          notes: 'Awaiting vaccination records',
        },
      ]);

      setPolicies([
        {
          id: '1',
          property_id: '1',
          property_name: 'Sunset Apartments',
          pets_allowed: true,
          max_pets: 2,
          allowed_types: ['dog', 'cat', 'fish', 'bird'],
          breed_restrictions: ['Pit Bull', 'Rottweiler', 'Doberman', 'German Shepherd'],
          weight_limit: 75,
          pet_deposit: 500,
          pet_rent: 50,
          requires_vaccination: true,
          requires_spay_neuter: true,
          requires_insurance: false,
          rules: [
            'Pets must be leashed in common areas',
            'Owners must clean up after pets immediately',
            'No pets in pool or gym areas',
            'Excessive noise complaints may result in pet removal',
          ],
        },
        {
          id: '2',
          property_id: '2',
          property_name: 'Parkview Residences',
          pets_allowed: true,
          max_pets: 1,
          allowed_types: ['dog', 'cat'],
          breed_restrictions: [],
          weight_limit: 50,
          pet_deposit: 400,
          pet_rent: 35,
          requires_vaccination: true,
          requires_spay_neuter: false,
          requires_insurance: false,
          rules: [
            'Pets must be leashed at all times in common areas',
            'Quiet hours: 10pm - 8am',
          ],
        },
      ]);

      setIncidents([
        {
          id: '1',
          pet_id: '1',
          pet_name: 'Max',
          tenant_name: 'John Smith',
          property_name: 'Sunset Apartments',
          unit: '101',
          incident_type: 'noise',
          description: 'Dog barking excessively during work hours. Multiple neighbors complained.',
          reported_by: 'Unit 102 - Jane Doe',
          reported_date: '2026-01-10',
          severity: 'medium',
          status: 'warning_issued',
          resolution: 'Tenant spoken to. Agreed to keep dog in back room during work hours.',
        },
        {
          id: '2',
          pet_id: '2',
          pet_name: 'Whiskers',
          tenant_name: 'Sarah Johnson',
          property_name: 'Sunset Apartments',
          unit: '203',
          incident_type: 'damage',
          description: 'Cat scratched hallway carpet near unit entrance.',
          reported_by: 'Maintenance Staff',
          reported_date: '2025-12-15',
          severity: 'low',
          status: 'resolved',
          resolution: 'Carpet replaced. Tenant charged $150 from pet deposit.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getPetTypeIcon = (type: Pet['type']) => {
    const icons: Record<string, string> = {
      dog: '🐕',
      cat: '🐱',
      bird: '🐦',
      fish: '🐟',
      reptile: '🦎',
      other: '🐾',
    };
    return icons[type];
  };

  const expiringVaccinations = pets.filter(p => {
    if (!p.vaccination_expiry) return false;
    const daysUntil = Math.ceil((new Date(p.vaccination_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntil > 0 && daysUntil <= 30;
  });

  const pendingApproval = pets.filter(p => p.status === 'pending_approval').length;
  const totalPetRent = pets.filter(p => p.status === 'active').reduce((sum, p) => sum + p.pet_rent, 0);
  const totalPetDeposits = pets.filter(p => p.status === 'active').reduce((sum, p) => sum + p.pet_deposit, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Pet Management"
        description="Track registered pets, policies, and incidents"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowIncidentModal(true)}>
              ⚠️ Report Incident
            </Button>
            <Button onClick={() => setShowPetModal(true)}>
              🐾 Register Pet
            </Button>
          </div>
        }
      />

      {/* Alerts */}
      {(expiringVaccinations.length > 0 || pendingApproval > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {expiringVaccinations.length > 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">💉</span>
              <div>
                <p className="font-medium text-yellow-800">{expiringVaccinations.length} Vaccination(s) Expiring Soon</p>
                <p className="text-sm text-yellow-600">Request updated records from tenants</p>
              </div>
            </div>
          )}
          {pendingApproval > 0 && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">📋</span>
              <div>
                <p className="font-medium text-blue-800">{pendingApproval} Pet(s) Pending Approval</p>
                <p className="text-sm text-blue-600">Review and approve registrations</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Registered Pets</p>
          <p className="text-2xl font-bold">{pets.filter(p => p.status === 'active').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Dogs</p>
          <p className="text-2xl font-bold">{pets.filter(p => p.type === 'dog' && p.status === 'active').length} 🐕</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Cats</p>
          <p className="text-2xl font-bold">{pets.filter(p => p.type === 'cat' && p.status === 'active').length} 🐱</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Monthly Pet Rent</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPetRent)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pet Deposits Held</p>
          <p className="text-2xl font-bold">{formatCurrency(totalPetDeposits)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="pets">Registered Pets</Tab>
          <Tab value="policies">Pet Policies</Tab>
          <Tab value="incidents">Incidents ({incidents.filter(i => i.status !== 'resolved').length})</Tab>
          <Tab value="documents">Documents</Tab>
        </TabList>

        {/* Registered Pets Tab */}
        <TabPanel value="pets">
          <Card>
            <CardHeader 
              title="Pet Registry"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'dog', label: '🐕 Dogs' },
                      { value: 'cat', label: '🐱 Cats' },
                      { value: 'other', label: 'Other' },
                    ]}
                    className="w-32"
                  />
                  <Input placeholder="Search..." className="w-48" />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Pet</TableHeader>
                  <TableHeader>Owner / Unit</TableHeader>
                  <TableHeader>Type / Breed</TableHeader>
                  <TableHeader>Weight</TableHeader>
                  <TableHeader>Vaccinated</TableHeader>
                  <TableHeader>Pet Rent</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {pets.map((pet) => {
                  const vaccExpiring = pet.vaccination_expiry && 
                    Math.ceil((new Date(pet.vaccination_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 30;
                  
                  return (
                    <TableRow key={pet.id} className={pet.status === 'pending_approval' ? 'bg-yellow-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getPetTypeIcon(pet.type)}</span>
                          <span className="font-medium">{pet.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{pet.tenant_name}</p>
                          <p className="text-sm text-gray-500">{pet.property_name} - Unit {pet.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="capitalize">{pet.type}</p>
                          <p className="text-sm text-gray-500">{pet.breed || '-'}</p>
                        </div>
                      </TableCell>
                      <TableCell>{pet.weight ? `${pet.weight} lbs` : '-'}</TableCell>
                      <TableCell>
                        {pet.vaccinated ? (
                          <div>
                            <Badge variant={vaccExpiring ? 'warning' : 'success'}>
                              {vaccExpiring ? 'Expiring Soon' : 'Current'}
                            </Badge>
                            {pet.vaccination_expiry && (
                              <p className="text-xs text-gray-500 mt-1">Exp: {formatDate(pet.vaccination_expiry)}</p>
                            )}
                          </div>
                        ) : (
                          <Badge variant="danger">Not Vaccinated</Badge>
                        )}
                      </TableCell>
                      <TableCell>{formatCurrency(pet.pet_rent)}/mo</TableCell>
                      <TableCell>
                        <Badge variant={
                          pet.status === 'active' ? 'success' :
                          pet.status === 'pending_approval' ? 'warning' : 'gray'
                        }>
                          {pet.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {pet.status === 'pending_approval' && (
                            <Button variant="outline" size="sm">Approve</Button>
                          )}
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Pet Policies Tab */}
        <TabPanel value="policies">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {policies.map((policy) => (
              <Card key={policy.id}>
                <CardHeader 
                  title={policy.property_name}
                  action={<Button variant="ghost" size="sm" onClick={() => setShowPolicyModal(true)}>Edit</Button>}
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Pets Allowed:</span>
                    <Badge variant={policy.pets_allowed ? 'success' : 'danger'}>
                      {policy.pets_allowed ? 'Yes' : 'No'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Max Pets:</span>
                    <span>{policy.max_pets}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Weight Limit:</span>
                    <span>{policy.weight_limit ? `${policy.weight_limit} lbs` : 'No limit'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Pet Deposit:</span>
                    <span>{formatCurrency(policy.pet_deposit)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Pet Rent:</span>
                    <span>{formatCurrency(policy.pet_rent)}/mo</span>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-2">Allowed Types:</p>
                    <div className="flex flex-wrap gap-1">
                      {policy.allowed_types.map((type) => (
                        <Badge key={type} variant="info" size="sm">{getPetTypeIcon(type as Pet['type'])} {type}</Badge>
                      ))}
                    </div>
                  </div>
                  {policy.breed_restrictions.length > 0 && (
                    <div>
                      <p className="text-gray-500 mb-2">Breed Restrictions:</p>
                      <div className="flex flex-wrap gap-1">
                        {policy.breed_restrictions.map((breed) => (
                          <Badge key={breed} variant="danger" size="sm">{breed}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-500 mb-2">Requirements:</p>
                    <div className="flex flex-wrap gap-2">
                      {policy.requires_vaccination && <Badge variant="gray" size="sm">Vaccination Required</Badge>}
                      {policy.requires_spay_neuter && <Badge variant="gray" size="sm">Spay/Neuter Required</Badge>}
                      {policy.requires_insurance && <Badge variant="gray" size="sm">Insurance Required</Badge>}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Incidents Tab */}
        <TabPanel value="incidents">
          <Card>
            <CardHeader 
              title="Pet Incidents"
              action={<Button size="sm" onClick={() => setShowIncidentModal(true)}>+ Report Incident</Button>}
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Pet / Owner</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Description</TableHeader>
                  <TableHeader>Severity</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {incidents.map((incident) => (
                  <TableRow key={incident.id} className={incident.status !== 'resolved' ? 'bg-red-50' : ''}>
                    <TableCell>{formatDate(incident.reported_date)}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{incident.pet_name}</p>
                        <p className="text-sm text-gray-500">{incident.tenant_name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{incident.property_name}</p>
                        <p className="text-sm text-gray-500">Unit {incident.unit}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="info">{incident.incident_type}</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{incident.description}</TableCell>
                    <TableCell>
                      <Badge variant={
                        incident.severity === 'high' ? 'danger' :
                        incident.severity === 'medium' ? 'warning' : 'gray'
                      }>
                        {incident.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        incident.status === 'resolved' ? 'success' :
                        incident.status === 'warning_issued' ? 'warning' :
                        incident.status === 'investigating' ? 'info' : 'gray'
                      }>
                        {incident.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">View</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Documents Tab */}
        <TabPanel value="documents">
          <Card>
            <CardHeader title="Pet Documents" />
            <div className="space-y-4">
              {pets.filter(p => p.documents.length > 0).map((pet) => (
                <div key={pet.id} className="border rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{getPetTypeIcon(pet.type)}</span>
                    <div>
                      <h4 className="font-medium">{pet.name}</h4>
                      <p className="text-sm text-gray-500">{pet.tenant_name} - Unit {pet.unit}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                    {pet.documents.map((doc, i) => {
                      const isExpiring = doc.expiry && 
                        Math.ceil((new Date(doc.expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 30;
                      return (
                        <div key={i} className={`p-3 border rounded-lg ${isExpiring ? 'border-yellow-300 bg-yellow-50' : ''}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium">{doc.name}</span>
                            <Badge variant="gray" size="sm">{doc.type}</Badge>
                          </div>
                          {doc.expiry && (
                            <p className={`text-xs ${isExpiring ? 'text-yellow-600' : 'text-gray-500'}`}>
                              Exp: {formatDate(doc.expiry)}
                            </p>
                          )}
                          <Button variant="ghost" size="sm" className="mt-2 w-full">View</Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Register Pet Modal */}
      <Modal 
        isOpen={showPetModal} 
        onClose={() => setShowPetModal(false)}
        title="Register Pet"
        size="lg"
      >
        <div className="space-y-4">
          <Select
            label="Tenant *"
            options={[
              { value: '', label: 'Select tenant...' },
              { value: '1', label: 'John Smith - Sunset Apt 101' },
              { value: '2', label: 'Sarah Johnson - Sunset Apt 203' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Pet Name *" placeholder="e.g., Max" />
            <Select
              label="Pet Type *"
              options={[
                { value: 'dog', label: '🐕 Dog' },
                { value: 'cat', label: '🐱 Cat' },
                { value: 'bird', label: '🐦 Bird' },
                { value: 'fish', label: '🐟 Fish' },
                { value: 'reptile', label: '🦎 Reptile' },
                { value: 'other', label: '🐾 Other' },
              ]}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Breed" placeholder="e.g., Golden Retriever" />
            <Input label="Weight (lbs)" type="number" />
            <Input label="Age (years)" type="number" />
          </div>
          <Input label="Color" placeholder="e.g., Golden" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Vaccinated</span>
              </label>
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Spayed/Neutered</span>
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Vaccination Date" type="date" />
            <Input label="Vaccination Expiry" type="date" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Documents</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">Drop vaccination records, license, etc.</p>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPetModal(false)}>Cancel</Button>
            <Button>Register Pet</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Report Incident Modal */}
      <Modal 
        isOpen={showIncidentModal} 
        onClose={() => setShowIncidentModal(false)}
        title="Report Pet Incident"
      >
        <div className="space-y-4">
          <Select
            label="Pet *"
            options={[
              { value: '', label: 'Select pet...' },
              ...pets.filter(p => p.status === 'active').map(p => ({
                value: p.id,
                label: `${p.name} (${p.tenant_name} - Unit ${p.unit})`
              }))
            ]}
          />
          <Select
            label="Incident Type *"
            options={[
              { value: 'noise', label: 'Noise Complaint' },
              { value: 'damage', label: 'Property Damage' },
              { value: 'aggression', label: 'Aggression' },
              { value: 'waste', label: 'Waste Not Cleaned' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <Select
            label="Severity *"
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Describe the incident..." />
          </div>
          <Input label="Reported By" placeholder="e.g., Unit 102 - Jane Doe" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowIncidentModal(false)}>Cancel</Button>
            <Button>Submit Report</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default PetManagementPage;
