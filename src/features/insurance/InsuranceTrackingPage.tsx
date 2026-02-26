// Insurance Tracking
// src/features/insurance/InsuranceTrackingPage.tsx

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

interface InsurancePolicy {
  id: string;
  policy_type: 'property' | 'liability' | 'umbrella' | 'flood' | 'earthquake' | 'renters';
  policy_number: string;
  provider: string;
  property_id?: string;
  property_name?: string;
  tenant_id?: string;
  tenant_name?: string;
  unit_number?: string;
  coverage_amount: number;
  deductible: number;
  premium_annual: number;
  premium_monthly?: number;
  effective_date: string;
  expiration_date: string;
  status: 'active' | 'expiring' | 'expired' | 'cancelled';
  documents: Array<{ name: string; url: string }>;
  auto_renew: boolean;
  last_verified?: string;
}

interface InsuranceClaim {
  id: string;
  policy_id: string;
  policy_number: string;
  claim_number: string;
  property_name: string;
  unit_number?: string;
  incident_date: string;
  incident_type: string;
  description: string;
  estimated_damage: number;
  deductible: number;
  payout_amount?: number;
  status: 'filed' | 'under_review' | 'approved' | 'denied' | 'paid' | 'closed';
  adjuster_name?: string;
  adjuster_phone?: string;
  created_at: string;
  updated_at: string;
}

export function InsuranceTrackingPage() {
  const [activeTab, setActiveTab] = useState('policies');
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<InsurancePolicy | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setPolicies([
        {
          id: '1',
          policy_type: 'property',
          policy_number: 'PROP-2025-001234',
          provider: 'State Farm',
          property_id: '1',
          property_name: 'Sunset Apartments',
          coverage_amount: 5000000,
          deductible: 10000,
          premium_annual: 24000,
          premium_monthly: 2000,
          effective_date: '2025-07-01',
          expiration_date: '2026-06-30',
          status: 'active',
          documents: [{ name: 'Policy Document', url: '#' }, { name: 'Certificate of Insurance', url: '#' }],
          auto_renew: true,
          last_verified: '2025-12-15',
        },
        {
          id: '2',
          policy_type: 'liability',
          policy_number: 'LIAB-2025-005678',
          provider: 'State Farm',
          property_id: '1',
          property_name: 'Sunset Apartments',
          coverage_amount: 2000000,
          deductible: 5000,
          premium_annual: 8400,
          premium_monthly: 700,
          effective_date: '2025-07-01',
          expiration_date: '2026-06-30',
          status: 'active',
          documents: [],
          auto_renew: true,
        },
        {
          id: '3',
          policy_type: 'property',
          policy_number: 'PROP-2025-009876',
          provider: 'Allstate',
          property_id: '2',
          property_name: 'Parkview Residences',
          coverage_amount: 3000000,
          deductible: 7500,
          premium_annual: 18000,
          effective_date: '2025-09-01',
          expiration_date: '2026-08-31',
          status: 'active',
          documents: [],
          auto_renew: false,
        },
        {
          id: '4',
          policy_type: 'umbrella',
          policy_number: 'UMB-2025-001111',
          provider: 'Hartford',
          coverage_amount: 5000000,
          deductible: 0,
          premium_annual: 4800,
          effective_date: '2025-01-01',
          expiration_date: '2026-01-31',
          status: 'expiring',
          documents: [],
          auto_renew: true,
        },
        {
          id: '5',
          policy_type: 'renters',
          policy_number: 'RENT-2025-123456',
          provider: 'Lemonade',
          tenant_id: '1',
          tenant_name: 'John Smith',
          unit_number: '101',
          property_name: 'Sunset Apartments',
          coverage_amount: 30000,
          deductible: 500,
          premium_annual: 180,
          effective_date: '2025-09-01',
          expiration_date: '2026-08-31',
          status: 'active',
          documents: [],
          auto_renew: true,
          last_verified: '2025-09-01',
        },
      ]);

      setClaims([
        {
          id: '1',
          policy_id: '1',
          policy_number: 'PROP-2025-001234',
          claim_number: 'CLM-2025-0001',
          property_name: 'Sunset Apartments',
          unit_number: '305',
          incident_date: '2025-11-15',
          incident_type: 'Water Damage',
          description: 'Pipe burst in unit 305 causing water damage to flooring and drywall',
          estimated_damage: 15000,
          deductible: 10000,
          payout_amount: 5000,
          status: 'paid',
          adjuster_name: 'Robert Miller',
          adjuster_phone: '(800) 555-0101',
          created_at: '2025-11-16',
          updated_at: '2025-12-20',
        },
        {
          id: '2',
          policy_id: '3',
          policy_number: 'PROP-2025-009876',
          claim_number: 'CLM-2026-0001',
          property_name: 'Parkview Residences',
          incident_date: '2026-01-05',
          incident_type: 'Storm Damage',
          description: 'Wind damage to roof and gutters from winter storm',
          estimated_damage: 8500,
          deductible: 7500,
          status: 'under_review',
          adjuster_name: 'Sarah Chen',
          adjuster_phone: '(800) 555-0102',
          created_at: '2026-01-06',
          updated_at: '2026-01-10',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getPolicyTypeIcon = (type: InsurancePolicy['policy_type']) => {
    const icons = {
      property: '🏢',
      liability: '⚖️',
      umbrella: '☂️',
      flood: '🌊',
      earthquake: '🌍',
      renters: '🏠',
    };
    return icons[type];
  };

  const getDaysUntilExpiration = (date: string) => {
    const expiry = new Date(date);
    const today = new Date();
    return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const expiringPolicies = policies.filter(p => {
    const days = getDaysUntilExpiration(p.expiration_date);
    return days > 0 && days <= 60;
  });

  const expiredPolicies = policies.filter(p => p.status === 'expired');
  const totalPremium = policies.filter(p => p.policy_type !== 'renters').reduce((sum, p) => sum + p.premium_annual, 0);
  const totalCoverage = policies.filter(p => p.policy_type !== 'renters').reduce((sum, p) => sum + p.coverage_amount, 0);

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
        title="Insurance Tracking"
        description="Manage property and renter's insurance policies"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowClaimModal(true)}>
              + File Claim
            </Button>
            <Button onClick={() => setShowPolicyModal(true)}>
              + Add Policy
            </Button>
          </div>
        }
      />

      {/* Alerts */}
      {(expiringPolicies.length > 0 || expiredPolicies.length > 0) && (
        <div className="mb-6 space-y-2">
          {expiringPolicies.map((policy) => (
            <div key={policy.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="font-medium text-yellow-800">
                    Policy Expiring Soon: {policy.policy_number}
                  </p>
                  <p className="text-sm text-yellow-700">
                    {policy.property_name || policy.tenant_name} - Expires {formatDate(policy.expiration_date)} ({getDaysUntilExpiration(policy.expiration_date)} days)
                  </p>
                </div>
              </div>
              <Button size="sm">Renew Policy</Button>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Policies</p>
          <p className="text-2xl font-bold">{policies.filter(p => p.status === 'active').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Coverage</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalCoverage)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Annual Premium</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalPremium)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Open Claims</p>
          <p className="text-2xl font-bold text-yellow-600">
            {claims.filter(c => !['paid', 'closed', 'denied'].includes(c.status)).length}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="policies">Property Policies</Tab>
          <Tab value="renters">Renter's Insurance</Tab>
          <Tab value="claims">Claims</Tab>
          <Tab value="certificates">Certificates</Tab>
        </TabList>

        {/* Property Policies Tab */}
        <TabPanel value="policies">
          <Card>
            <CardHeader 
              title="Property Insurance Policies"
              action={
                <Select
                  options={[
                    { value: 'all', label: 'All Types' },
                    { value: 'property', label: '🏢 Property' },
                    { value: 'liability', label: '⚖️ Liability' },
                    { value: 'umbrella', label: '☂️ Umbrella' },
                    { value: 'flood', label: '🌊 Flood' },
                  ]}
                  className="w-36"
                />
              }
            />

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Policy</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Provider</TableHeader>
                  <TableHeader>Coverage</TableHeader>
                  <TableHeader>Premium</TableHeader>
                  <TableHeader>Expires</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {policies.filter(p => p.policy_type !== 'renters').map((policy) => {
                  const daysUntil = getDaysUntilExpiration(policy.expiration_date);
                  return (
                    <TableRow key={policy.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getPolicyTypeIcon(policy.policy_type)}</span>
                          <div>
                            <p className="font-medium capitalize">{policy.policy_type}</p>
                            <p className="text-sm text-gray-500 font-mono">{policy.policy_number}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{policy.property_name || 'All Properties'}</TableCell>
                      <TableCell>{policy.provider}</TableCell>
                      <TableCell>{formatCurrency(policy.coverage_amount)}</TableCell>
                      <TableCell>
                        <div>
                          <p>{formatCurrency(policy.premium_annual)}/yr</p>
                          {policy.premium_monthly && (
                            <p className="text-sm text-gray-500">{formatCurrency(policy.premium_monthly)}/mo</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{formatDate(policy.expiration_date)}</p>
                          {daysUntil <= 60 && daysUntil > 0 && (
                            <p className="text-sm text-yellow-600">{daysUntil} days</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          policy.status === 'active' ? 'success' :
                          policy.status === 'expiring' ? 'warning' : 'danger'
                        }>
                          {policy.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedPolicy(policy)}>
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Renter's Insurance Tab */}
        <TabPanel value="renters">
          <Card>
            <CardHeader 
              title="Renter's Insurance Tracking"
              action={
                <div className="flex gap-2">
                  <Input placeholder="Search tenants..." className="w-48" />
                  <Button size="sm">Request Proof</Button>
                </div>
              }
            />

            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Renter's Insurance Compliance:</strong> {policies.filter(p => p.policy_type === 'renters').length} of 45 tenants have verified renter's insurance on file.
              </p>
              <div className="mt-2 h-2 bg-blue-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: '80%' }} />
              </div>
            </div>

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Unit</TableHeader>
                  <TableHeader>Policy #</TableHeader>
                  <TableHeader>Provider</TableHeader>
                  <TableHeader>Coverage</TableHeader>
                  <TableHeader>Expires</TableHeader>
                  <TableHeader>Verified</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {policies.filter(p => p.policy_type === 'renters').map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell className="font-medium">{policy.tenant_name}</TableCell>
                    <TableCell>{policy.unit_number}</TableCell>
                    <TableCell className="font-mono text-sm">{policy.policy_number}</TableCell>
                    <TableCell>{policy.provider}</TableCell>
                    <TableCell>{formatCurrency(policy.coverage_amount)}</TableCell>
                    <TableCell>{formatDate(policy.expiration_date)}</TableCell>
                    <TableCell>
                      {policy.last_verified ? (
                        <span className="text-green-600">✓ {formatDate(policy.last_verified)}</span>
                      ) : (
                        <span className="text-yellow-600">Pending</span>
                      )}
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

        {/* Claims Tab */}
        <TabPanel value="claims">
          <Card>
            <CardHeader 
              title="Insurance Claims"
              action={<Button size="sm" onClick={() => setShowClaimModal(true)}>+ File Claim</Button>}
            />

            <div className="space-y-4">
              {claims.map((claim) => (
                <div key={claim.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{claim.claim_number}</h4>
                        <Badge variant={
                          claim.status === 'paid' || claim.status === 'closed' ? 'success' :
                          claim.status === 'approved' ? 'info' :
                          claim.status === 'denied' ? 'danger' : 'warning'
                        }>
                          {claim.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {claim.property_name}{claim.unit_number && ` - Unit ${claim.unit_number}`}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">View Details</Button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Incident Date</p>
                      <p className="font-medium">{formatDate(claim.incident_date)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Type</p>
                      <p className="font-medium">{claim.incident_type}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Estimated Damage</p>
                      <p className="font-medium">{formatCurrency(claim.estimated_damage)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Payout</p>
                      <p className="font-medium">
                        {claim.payout_amount ? formatCurrency(claim.payout_amount) : 'Pending'}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-3">{claim.description}</p>

                  {claim.adjuster_name && (
                    <div className="mt-3 pt-3 border-t text-sm">
                      <span className="text-gray-500">Adjuster:</span> {claim.adjuster_name} - {claim.adjuster_phone}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Certificates Tab */}
        <TabPanel value="certificates">
          <Card>
            <CardHeader title="Certificates of Insurance" />
            <div className="space-y-4">
              {policies.filter(p => p.documents.length > 0).map((policy) => (
                <div key={policy.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getPolicyTypeIcon(policy.policy_type)}</span>
                    <div>
                      <p className="font-medium">{policy.property_name || 'All Properties'}</p>
                      <p className="text-sm text-gray-500">{policy.policy_number}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {policy.documents.map((doc, i) => (
                      <Button key={i} variant="outline" size="sm">{doc.name}</Button>
                    ))}
                    <Button variant="ghost" size="sm">Request COI</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Add Policy Modal */}
      <Modal 
        isOpen={showPolicyModal} 
        onClose={() => setShowPolicyModal(false)}
        title="Add Insurance Policy"
      >
        <div className="space-y-4">
          <Select
            label="Policy Type *"
            options={[
              { value: 'property', label: '🏢 Property Insurance' },
              { value: 'liability', label: '⚖️ Liability Insurance' },
              { value: 'umbrella', label: '☂️ Umbrella Policy' },
              { value: 'flood', label: '🌊 Flood Insurance' },
              { value: 'earthquake', label: '🌍 Earthquake Insurance' },
              { value: 'renters', label: '🏠 Renter\'s Insurance' },
            ]}
          />
          <Input label="Policy Number *" />
          <Input label="Insurance Provider *" />
          <Select
            label="Property"
            options={[
              { value: '', label: 'All Properties' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Coverage Amount *" type="number" placeholder="$" />
            <Input label="Deductible *" type="number" placeholder="$" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Annual Premium *" type="number" placeholder="$" />
            <Input label="Monthly Premium" type="number" placeholder="$" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Effective Date *" type="date" />
            <Input label="Expiration Date *" type="date" />
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span>Auto-renew policy</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Policy Document</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">Drop PDF or click to upload</p>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPolicyModal(false)}>Cancel</Button>
            <Button>Add Policy</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* File Claim Modal */}
      <Modal 
        isOpen={showClaimModal} 
        onClose={() => setShowClaimModal(false)}
        title="File Insurance Claim"
      >
        <div className="space-y-4">
          <Select
            label="Policy *"
            options={[
              { value: '', label: 'Select policy...' },
              ...policies.filter(p => p.policy_type !== 'renters').map(p => ({
                value: p.id,
                label: `${p.policy_number} - ${p.property_name || 'All Properties'}`
              }))
            ]}
          />
          <Select
            label="Property *"
            options={[
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Input label="Unit (if applicable)" placeholder="e.g., 305" />
          <Input label="Incident Date *" type="date" />
          <Select
            label="Incident Type *"
            options={[
              { value: '', label: 'Select type...' },
              { value: 'water_damage', label: 'Water Damage' },
              { value: 'fire', label: 'Fire' },
              { value: 'storm', label: 'Storm/Wind Damage' },
              { value: 'theft', label: 'Theft/Vandalism' },
              { value: 'liability', label: 'Liability Incident' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Describe the incident..." />
          </div>
          <Input label="Estimated Damage Amount" type="number" placeholder="$" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Photos/Documents</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">Drop files or click to upload</p>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowClaimModal(false)}>Cancel</Button>
            <Button>File Claim</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default InsuranceTrackingPage;
