// Resident Referral Program
// src/features/referrals/ReferralProgramPage.tsx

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
import { Avatar } from '../../components/ui/Avatar';
import { formatCurrency, formatDate, formatRelativeTime } from '../../lib/utils';

interface Referral {
  id: string;
  referrer_id: string;
  referrer_name: string;
  referrer_unit: string;
  referrer_property: string;
  referred_name: string;
  referred_email: string;
  referred_phone: string;
  referral_date: string;
  status: 'pending' | 'contacted' | 'toured' | 'applied' | 'approved' | 'moved_in' | 'expired' | 'declined';
  reward_amount: number;
  reward_status: 'pending' | 'eligible' | 'paid' | 'forfeited';
  reward_paid_date?: string;
  leased_unit?: string;
  move_in_date?: string;
  notes?: string;
}

interface ReferralStats {
  total_referrals: number;
  pending_referrals: number;
  successful_leases: number;
  conversion_rate: number;
  total_rewards_paid: number;
  pending_rewards: number;
}

interface ReferralProgram {
  id: string;
  property_id?: string;
  property_name?: string;
  reward_type: 'rent_credit' | 'cash' | 'gift_card';
  reward_amount: number;
  referrer_eligibility: string[];
  referred_requirements: string[];
  qualifying_period: number;
  is_active: boolean;
}

export function ReferralProgramPage() {
  const [activeTab, setActiveTab] = useState('referrals');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [programs, setPrograms] = useState<ReferralProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setReferrals([
        {
          id: '1',
          referrer_id: '1',
          referrer_name: 'John Smith',
          referrer_unit: '101',
          referrer_property: 'Sunset Apartments',
          referred_name: 'Michael Davis',
          referred_email: 'michael.d@email.com',
          referred_phone: '(415) 555-1234',
          referral_date: '2025-12-15',
          status: 'moved_in',
          reward_amount: 500,
          reward_status: 'paid',
          reward_paid_date: '2026-01-05',
          leased_unit: '208',
          move_in_date: '2026-01-01',
        },
        {
          id: '2',
          referrer_id: '2',
          referrer_name: 'Sarah Johnson',
          referrer_unit: '203',
          referrer_property: 'Sunset Apartments',
          referred_name: 'Lisa Chen',
          referred_email: 'lisa.chen@email.com',
          referred_phone: '(415) 555-5678',
          referral_date: '2026-01-05',
          status: 'applied',
          reward_amount: 500,
          reward_status: 'pending',
        },
        {
          id: '3',
          referrer_id: '3',
          referrer_name: 'Mike Brown',
          referrer_unit: '105',
          referrer_property: 'Parkview Residences',
          referred_name: 'James Wilson',
          referred_email: 'james.w@email.com',
          referred_phone: '(510) 555-9012',
          referral_date: '2026-01-08',
          status: 'toured',
          reward_amount: 400,
          reward_status: 'pending',
        },
        {
          id: '4',
          referrer_id: '1',
          referrer_name: 'John Smith',
          referrer_unit: '101',
          referrer_property: 'Sunset Apartments',
          referred_name: 'Amy Roberts',
          referred_email: 'amy.r@email.com',
          referred_phone: '(415) 555-3456',
          referral_date: '2026-01-10',
          status: 'pending',
          reward_amount: 500,
          reward_status: 'pending',
        },
        {
          id: '5',
          referrer_id: '4',
          referrer_name: 'Emily Chen',
          referrer_unit: '401',
          referrer_property: 'Downtown Lofts',
          referred_name: 'Chris Taylor',
          referred_email: 'chris.t@email.com',
          referred_phone: '(415) 555-7890',
          referral_date: '2025-11-01',
          status: 'expired',
          reward_amount: 500,
          reward_status: 'forfeited',
          notes: 'Referred prospect did not apply within 60 days',
        },
      ]);

      setStats({
        total_referrals: 28,
        pending_referrals: 5,
        successful_leases: 12,
        conversion_rate: 42.9,
        total_rewards_paid: 5500,
        pending_rewards: 900,
      });

      setPrograms([
        {
          id: '1',
          property_name: 'Default Program',
          reward_type: 'rent_credit',
          reward_amount: 500,
          referrer_eligibility: ['Current resident in good standing', 'No outstanding balance', 'Not in eviction process'],
          referred_requirements: ['Signs 12-month lease', 'Passes screening', 'Moves in within 60 days'],
          qualifying_period: 60,
          is_active: true,
        },
        {
          id: '2',
          property_id: '2',
          property_name: 'Parkview Residences',
          reward_type: 'rent_credit',
          reward_amount: 400,
          referrer_eligibility: ['Current resident in good standing'],
          referred_requirements: ['Signs 12-month lease', 'Passes screening'],
          qualifying_period: 45,
          is_active: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Referral['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      pending: { variant: 'gray', label: 'Pending' },
      contacted: { variant: 'info', label: 'Contacted' },
      toured: { variant: 'info', label: 'Toured' },
      applied: { variant: 'warning', label: 'Applied' },
      approved: { variant: 'success', label: 'Approved' },
      moved_in: { variant: 'success', label: 'Moved In' },
      expired: { variant: 'danger', label: 'Expired' },
      declined: { variant: 'danger', label: 'Declined' },
    };
    return config[status];
  };

  const getRewardBadge = (status: Referral['reward_status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      pending: { variant: 'gray', label: 'Pending' },
      eligible: { variant: 'warning', label: 'Eligible' },
      paid: { variant: 'success', label: 'Paid' },
      forfeited: { variant: 'danger', label: 'Forfeited' },
    };
    return config[status];
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Resident Referrals"
        description="Manage referral program and track rewards"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">📧 Promote Program</Button>
            <Button onClick={() => setShowReferralModal(true)}>+ Add Referral</Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Referrals</p>
          <p className="text-2xl font-bold">{stats.total_referrals}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending_referrals}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Successful Leases</p>
          <p className="text-2xl font-bold text-green-600">{stats.successful_leases}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Conversion Rate</p>
          <p className="text-2xl font-bold">{stats.conversion_rate}%</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Rewards Paid</p>
          <p className="text-2xl font-bold">{formatCurrency(stats.total_rewards_paid)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Rewards</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.pending_rewards)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="referrals">Referrals</Tab>
          <Tab value="pipeline">Pipeline</Tab>
          <Tab value="rewards">Rewards</Tab>
          <Tab value="program">Program Settings</Tab>
        </TabList>

        {/* Referrals Tab */}
        <TabPanel value="referrals">
          <Card>
            <CardHeader 
              title="All Referrals"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'applied', label: 'Applied' },
                      { value: 'moved_in', label: 'Moved In' },
                    ]}
                    className="w-32"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Properties' },
                      { value: '1', label: 'Sunset Apartments' },
                      { value: '2', label: 'Parkview Residences' },
                    ]}
                    className="w-40"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Referrer</TableHeader>
                  <TableHeader>Referred</TableHeader>
                  <TableHeader>Referral Date</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Reward</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {referrals.map((referral) => {
                  const statusConfig = getStatusBadge(referral.status);
                  const rewardConfig = getRewardBadge(referral.reward_status);
                  
                  return (
                    <TableRow key={referral.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={referral.referrer_name} size="sm" />
                          <div>
                            <p className="font-medium">{referral.referrer_name}</p>
                            <p className="text-sm text-gray-500">{referral.referrer_property} - {referral.referrer_unit}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{referral.referred_name}</p>
                          <p className="text-sm text-gray-500">{referral.referred_email}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(referral.referral_date)}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        {referral.leased_unit && (
                          <p className="text-xs text-gray-500 mt-1">Unit {referral.leased_unit}</p>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{formatCurrency(referral.reward_amount)}</p>
                          <Badge variant={rewardConfig.variant} size="sm">{rewardConfig.label}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {referral.reward_status === 'eligible' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedReferral(referral);
                                setShowRewardModal(true);
                              }}
                            >
                              Pay Reward
                            </Button>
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

        {/* Pipeline Tab */}
        <TabPanel value="pipeline">
          <div className="grid grid-cols-5 gap-4">
            {['pending', 'contacted', 'toured', 'applied', 'moved_in'].map((status) => {
              const filtered = referrals.filter(r => r.status === status);
              const config = getStatusBadge(status as Referral['status']);
              return (
                <div key={status} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium capitalize">{status.replace('_', ' ')}</h4>
                    <Badge variant={config.variant}>{filtered.length}</Badge>
                  </div>
                  <div className="space-y-2">
                    {filtered.map((referral) => (
                      <div key={referral.id} className="bg-white p-3 rounded-lg shadow-sm">
                        <p className="font-medium text-sm">{referral.referred_name}</p>
                        <p className="text-xs text-gray-500">Referred by {referral.referrer_name}</p>
                        <p className="text-xs text-gray-400">{formatRelativeTime(referral.referral_date)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </TabPanel>

        {/* Rewards Tab */}
        <TabPanel value="rewards">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Pending Rewards" />
              <div className="space-y-3">
                {referrals.filter(r => r.reward_status === 'eligible' || (r.status === 'moved_in' && r.reward_status === 'pending')).map((referral) => (
                  <div key={referral.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar name={referral.referrer_name} size="sm" />
                      <div>
                        <p className="font-medium">{referral.referrer_name}</p>
                        <p className="text-sm text-gray-500">Referred {referral.referred_name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{formatCurrency(referral.reward_amount)}</p>
                      <Button 
                        size="sm" 
                        onClick={() => {
                          setSelectedReferral(referral);
                          setShowRewardModal(true);
                        }}
                      >
                        Pay
                      </Button>
                    </div>
                  </div>
                ))}
                {referrals.filter(r => r.reward_status === 'eligible').length === 0 && (
                  <p className="text-center text-gray-500 py-4">No pending rewards</p>
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Recent Payouts" />
              <div className="space-y-3">
                {referrals.filter(r => r.reward_status === 'paid').map((referral) => (
                  <div key={referral.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar name={referral.referrer_name} size="sm" />
                      <div>
                        <p className="font-medium">{referral.referrer_name}</p>
                        <p className="text-sm text-gray-500">Referred {referral.referred_name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{formatCurrency(referral.reward_amount)}</p>
                      <p className="text-xs text-gray-500">Paid {formatDate(referral.reward_paid_date!)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Top Referrers" />
              <div className="grid grid-cols-3 gap-4">
                {[
                  { name: 'John Smith', unit: '101', property: 'Sunset Apartments', referrals: 3, rewards: 1000 },
                  { name: 'Sarah Johnson', unit: '203', property: 'Sunset Apartments', referrals: 2, rewards: 500 },
                  { name: 'Emily Chen', unit: '401', property: 'Downtown Lofts', referrals: 1, rewards: 500 },
                ].map((referrer, i) => (
                  <div key={referrer.name} className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg text-center">
                    <div className="text-3xl mb-2">{['🥇', '🥈', '🥉'][i]}</div>
                    <Avatar name={referrer.name} size="lg" className="mx-auto mb-2" />
                    <p className="font-semibold">{referrer.name}</p>
                    <p className="text-sm text-gray-500">{referrer.property}</p>
                    <div className="mt-3 pt-3 border-t border-gray-200 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">Referrals</p>
                        <p className="font-bold">{referrer.referrals}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Earned</p>
                        <p className="font-bold text-green-600">{formatCurrency(referrer.rewards)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Program Settings Tab */}
        <TabPanel value="program">
          <div className="space-y-6">
            {programs.map((program) => (
              <Card key={program.id}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">
                      {program.property_name || 'Default Program'}
                      {!program.property_id && <Badge variant="info" size="sm" className="ml-2">Default</Badge>}
                    </h4>
                    <Badge variant={program.is_active ? 'success' : 'gray'} className="mt-1">
                      {program.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Reward</p>
                    <p className="text-2xl font-bold">{formatCurrency(program.reward_amount)}</p>
                    <p className="text-sm text-gray-500 capitalize">{program.reward_type.replace('_', ' ')}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-2">Referrer Must:</p>
                    <ul className="text-sm space-y-1">
                      {program.referrer_eligibility.map((req, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-green-500">✓</span> {req}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-2">Referred Must:</p>
                    <ul className="text-sm space-y-1">
                      {program.referred_requirements.map((req, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-green-500">✓</span> {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-500">
                    Qualifying Period: <span className="font-medium">{program.qualifying_period} days</span>
                  </p>
                </div>
              </Card>
            ))}

            <Card className="border-dashed">
              <Button variant="ghost" className="w-full py-8">
                + Create Property-Specific Program
              </Button>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Add Referral Modal */}
      <Modal 
        isOpen={showReferralModal} 
        onClose={() => setShowReferralModal(false)}
        title="Add Referral"
      >
        <div className="space-y-4">
          <Select
            label="Referring Resident *"
            options={[
              { value: '', label: 'Select resident...' },
              { value: '1', label: 'John Smith - Sunset 101' },
              { value: '2', label: 'Sarah Johnson - Sunset 203' },
              { value: '3', label: 'Mike Brown - Parkview 105' },
            ]}
          />
          <Input label="Referred Name *" placeholder="Full name" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email *" type="email" />
            <Input label="Phone" type="tel" />
          </div>
          <Select
            label="Interested Property"
            options={[
              { value: '', label: 'Any property' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowReferralModal(false)}>Cancel</Button>
            <Button>Add Referral</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Pay Reward Modal */}
      <Modal 
        isOpen={showRewardModal} 
        onClose={() => { setShowRewardModal(false); setSelectedReferral(null); }}
        title="Pay Referral Reward"
      >
        {selectedReferral && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Referrer</p>
                  <p className="font-medium">{selectedReferral.referrer_name}</p>
                  <p className="text-sm text-gray-500">{selectedReferral.referrer_property} - {selectedReferral.referrer_unit}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Referred</p>
                  <p className="font-medium">{selectedReferral.referred_name}</p>
                  {selectedReferral.leased_unit && (
                    <p className="text-sm text-gray-500">Leased Unit {selectedReferral.leased_unit}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg text-center">
              <p className="text-sm text-green-600">Reward Amount</p>
              <p className="text-3xl font-bold text-green-700">{formatCurrency(selectedReferral.reward_amount)}</p>
            </div>

            <Select
              label="Reward Type"
              options={[
                { value: 'rent_credit', label: 'Rent Credit' },
                { value: 'check', label: 'Check' },
                { value: 'gift_card', label: 'Gift Card' },
              ]}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="Optional notes..." />
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowRewardModal(false); setSelectedReferral(null); }}>Cancel</Button>
              <Button>Process Reward</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ReferralProgramPage;
