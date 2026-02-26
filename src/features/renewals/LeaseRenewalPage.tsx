// Lease Renewal Management
// src/features/renewals/LeaseRenewalPage.tsx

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
import { formatCurrency, formatDate, formatPercent } from '../../lib/utils';

interface LeaseRenewal {
  id: string;
  lease_id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_email: string;
  property_name: string;
  unit: string;
  current_rent: number;
  current_lease_end: string;
  renewal_status: 'pending_outreach' | 'offer_sent' | 'negotiating' | 'accepted' | 'declined' | 'month_to_month' | 'moving_out';
  proposed_rent?: number;
  proposed_term?: number;
  proposed_start?: string;
  tenant_response?: string;
  tenant_counter_offer?: number;
  last_contact_date?: string;
  next_follow_up?: string;
  risk_score: 'low' | 'medium' | 'high';
  risk_factors?: string[];
  notes?: string;
  timeline: Array<{
    date: string;
    action: string;
    by: string;
  }>;
}

interface RenewalStats {
  expiring_30: number;
  expiring_60: number;
  expiring_90: number;
  pending_response: number;
  renewed_ytd: number;
  renewal_rate: number;
  avg_rent_increase: number;
}

export function LeaseRenewalPage() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [renewals, setRenewals] = useState<LeaseRenewal[]>([]);
  const [stats, setStats] = useState<RenewalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedRenewal, setSelectedRenewal] = useState<LeaseRenewal | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setRenewals([
        {
          id: '1',
          lease_id: '1',
          tenant_id: '1',
          tenant_name: 'John Smith',
          tenant_email: 'john.smith@email.com',
          property_name: 'Sunset Apartments',
          unit: '101',
          current_rent: 3100,
          current_lease_end: '2026-02-28',
          renewal_status: 'offer_sent',
          proposed_rent: 3200,
          proposed_term: 12,
          proposed_start: '2026-03-01',
          last_contact_date: '2026-01-10',
          next_follow_up: '2026-01-17',
          risk_score: 'low',
          risk_factors: [],
          timeline: [
            { date: '2026-01-05', action: 'Renewal reminder sent', by: 'System' },
            { date: '2026-01-10', action: 'Renewal offer sent ($3,200/mo)', by: 'Jane Admin' },
          ],
        },
        {
          id: '2',
          lease_id: '2',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          tenant_email: 'sarah.j@email.com',
          property_name: 'Sunset Apartments',
          unit: '203',
          current_rent: 3400,
          current_lease_end: '2026-03-31',
          renewal_status: 'negotiating',
          proposed_rent: 3550,
          proposed_term: 12,
          tenant_response: 'Would like to stay but rent increase is too high',
          tenant_counter_offer: 3450,
          last_contact_date: '2026-01-08',
          risk_score: 'medium',
          risk_factors: ['Price sensitive', 'Complained about maintenance'],
          timeline: [
            { date: '2026-01-02', action: 'Renewal reminder sent', by: 'System' },
            { date: '2026-01-05', action: 'Renewal offer sent ($3,550/mo)', by: 'Jane Admin' },
            { date: '2026-01-08', action: 'Counter offer received ($3,450/mo)', by: 'Tenant' },
          ],
        },
        {
          id: '3',
          lease_id: '3',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          tenant_email: 'mike.b@email.com',
          property_name: 'Parkview Residences',
          unit: '105',
          current_rent: 2800,
          current_lease_end: '2026-01-31',
          renewal_status: 'moving_out',
          last_contact_date: '2025-12-15',
          risk_score: 'high',
          risk_factors: ['Late payments', 'Job relocation'],
          notes: 'Relocating for work. Will vacate by end of January.',
          timeline: [
            { date: '2025-12-01', action: 'Renewal reminder sent', by: 'System' },
            { date: '2025-12-15', action: 'Tenant declined - relocating', by: 'Tenant' },
          ],
        },
        {
          id: '4',
          lease_id: '4',
          tenant_id: '4',
          tenant_name: 'Emily Chen',
          tenant_email: 'emily.c@email.com',
          property_name: 'Downtown Lofts',
          unit: '401',
          current_rent: 4200,
          current_lease_end: '2026-04-30',
          renewal_status: 'pending_outreach',
          risk_score: 'low',
          timeline: [],
        },
        {
          id: '5',
          lease_id: '5',
          tenant_id: '5',
          tenant_name: 'Tom Wilson',
          tenant_email: 'tom.w@email.com',
          property_name: 'Sunset Apartments',
          unit: '305',
          current_rent: 3200,
          current_lease_end: '2026-02-15',
          renewal_status: 'accepted',
          proposed_rent: 3300,
          proposed_term: 12,
          last_contact_date: '2026-01-05',
          risk_score: 'low',
          timeline: [
            { date: '2025-12-15', action: 'Renewal reminder sent', by: 'System' },
            { date: '2025-12-20', action: 'Renewal offer sent ($3,300/mo)', by: 'Jane Admin' },
            { date: '2026-01-05', action: 'Offer accepted', by: 'Tenant' },
          ],
        },
      ]);

      setStats({
        expiring_30: 2,
        expiring_60: 3,
        expiring_90: 5,
        pending_response: 2,
        renewed_ytd: 12,
        renewal_rate: 78,
        avg_rent_increase: 3.2,
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: LeaseRenewal['renewal_status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      pending_outreach: { variant: 'gray', label: 'Pending Outreach' },
      offer_sent: { variant: 'info', label: 'Offer Sent' },
      negotiating: { variant: 'warning', label: 'Negotiating' },
      accepted: { variant: 'success', label: 'Accepted' },
      declined: { variant: 'danger', label: 'Declined' },
      month_to_month: { variant: 'warning', label: 'Month-to-Month' },
      moving_out: { variant: 'danger', label: 'Moving Out' },
    };
    return config[status];
  };

  const getRiskBadge = (risk: LeaseRenewal['risk_score']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger'; label: string }> = {
      low: { variant: 'success', label: 'Low Risk' },
      medium: { variant: 'warning', label: 'Medium Risk' },
      high: { variant: 'danger', label: 'High Risk' },
    };
    return config[risk];
  };

  const getDaysUntilExpiry = (date: string) => {
    return Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  const renewalsByStatus = {
    pending_outreach: renewals.filter(r => r.renewal_status === 'pending_outreach'),
    offer_sent: renewals.filter(r => r.renewal_status === 'offer_sent'),
    negotiating: renewals.filter(r => r.renewal_status === 'negotiating'),
    accepted: renewals.filter(r => r.renewal_status === 'accepted'),
    declined: renewals.filter(r => ['declined', 'moving_out'].includes(r.renewal_status)),
  };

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
        title="Lease Renewals"
        description="Manage upcoming lease expirations and renewals"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">📧 Send Bulk Reminders</Button>
            <Button>+ Create Renewal Offer</Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Expiring 30 Days</p>
          <p className="text-2xl font-bold text-red-600">{stats?.expiring_30}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Expiring 60 Days</p>
          <p className="text-2xl font-bold text-yellow-600">{stats?.expiring_60}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Expiring 90 Days</p>
          <p className="text-2xl font-bold text-blue-600">{stats?.expiring_90}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Response</p>
          <p className="text-2xl font-bold">{stats?.pending_response}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Renewed YTD</p>
          <p className="text-2xl font-bold text-green-600">{stats?.renewed_ytd}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Renewal Rate</p>
          <p className="text-2xl font-bold">{stats?.renewal_rate}%</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Increase</p>
          <p className="text-2xl font-bold text-green-600">+{stats?.avg_rent_increase}%</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="pipeline">Pipeline</Tab>
          <Tab value="list">All Renewals</Tab>
          <Tab value="calendar">Calendar</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        {/* Pipeline Tab */}
        <TabPanel value="pipeline">
          <div className="grid grid-cols-5 gap-4">
            {/* Pending Outreach */}
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-700">Pending Outreach</h4>
                <Badge variant="gray">{renewalsByStatus.pending_outreach.length}</Badge>
              </div>
              <div className="space-y-2">
                {renewalsByStatus.pending_outreach.map((renewal) => (
                  <RenewalCard key={renewal.id} renewal={renewal} onClick={() => setSelectedRenewal(renewal)} />
                ))}
              </div>
            </div>

            {/* Offer Sent */}
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-blue-700">Offer Sent</h4>
                <Badge variant="info">{renewalsByStatus.offer_sent.length}</Badge>
              </div>
              <div className="space-y-2">
                {renewalsByStatus.offer_sent.map((renewal) => (
                  <RenewalCard key={renewal.id} renewal={renewal} onClick={() => setSelectedRenewal(renewal)} />
                ))}
              </div>
            </div>

            {/* Negotiating */}
            <div className="bg-yellow-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-yellow-700">Negotiating</h4>
                <Badge variant="warning">{renewalsByStatus.negotiating.length}</Badge>
              </div>
              <div className="space-y-2">
                {renewalsByStatus.negotiating.map((renewal) => (
                  <RenewalCard key={renewal.id} renewal={renewal} onClick={() => setSelectedRenewal(renewal)} />
                ))}
              </div>
            </div>

            {/* Accepted */}
            <div className="bg-green-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-green-700">Accepted</h4>
                <Badge variant="success">{renewalsByStatus.accepted.length}</Badge>
              </div>
              <div className="space-y-2">
                {renewalsByStatus.accepted.map((renewal) => (
                  <RenewalCard key={renewal.id} renewal={renewal} onClick={() => setSelectedRenewal(renewal)} />
                ))}
              </div>
            </div>

            {/* Declined/Moving Out */}
            <div className="bg-red-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-red-700">Not Renewing</h4>
                <Badge variant="danger">{renewalsByStatus.declined.length}</Badge>
              </div>
              <div className="space-y-2">
                {renewalsByStatus.declined.map((renewal) => (
                  <RenewalCard key={renewal.id} renewal={renewal} onClick={() => setSelectedRenewal(renewal)} />
                ))}
              </div>
            </div>
          </div>
        </TabPanel>

        {/* List Tab */}
        <TabPanel value="list">
          <Card>
            <CardHeader 
              title="All Upcoming Renewals"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending_outreach', label: 'Pending Outreach' },
                      { value: 'offer_sent', label: 'Offer Sent' },
                      { value: 'negotiating', label: 'Negotiating' },
                    ]}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: '30', label: 'Next 30 Days' },
                      { value: '60', label: 'Next 60 Days' },
                      { value: '90', label: 'Next 90 Days' },
                      { value: 'all', label: 'All' },
                    ]}
                    className="w-36"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Current Rent</TableHeader>
                  <TableHeader>Proposed Rent</TableHeader>
                  <TableHeader>Lease Ends</TableHeader>
                  <TableHeader>Risk</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {renewals.map((renewal) => {
                  const statusConfig = getStatusBadge(renewal.renewal_status);
                  const riskConfig = getRiskBadge(renewal.risk_score);
                  const daysLeft = getDaysUntilExpiry(renewal.current_lease_end);
                  
                  return (
                    <TableRow key={renewal.id} className={daysLeft <= 30 ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={renewal.tenant_name} size="sm" />
                          <div>
                            <p className="font-medium">{renewal.tenant_name}</p>
                            <p className="text-sm text-gray-500">{renewal.tenant_email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{renewal.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {renewal.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(renewal.current_rent)}</TableCell>
                      <TableCell>
                        {renewal.proposed_rent ? (
                          <div>
                            <p>{formatCurrency(renewal.proposed_rent)}</p>
                            <p className="text-xs text-green-600">
                              +{formatPercent(((renewal.proposed_rent - renewal.current_rent) / renewal.current_rent) * 100)}
                            </p>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{formatDate(renewal.current_lease_end)}</p>
                          <p className={`text-xs ${daysLeft <= 30 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                            {daysLeft} days left
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={riskConfig.variant} size="sm">{riskConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {renewal.renewal_status === 'pending_outreach' && (
                            <Button variant="outline" size="sm" onClick={() => {
                              setSelectedRenewal(renewal);
                              setShowOfferModal(true);
                            }}>
                              Send Offer
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setSelectedRenewal(renewal)}>
                            View
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Calendar Tab */}
        <TabPanel value="calendar">
          <Card>
            <CardHeader title="Lease Expiration Calendar" />
            <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-4xl mb-2">📅</p>
                <p className="text-gray-500">Calendar view showing lease expiration dates</p>
              </div>
            </div>
          </Card>
        </TabPanel>

        {/* Settings Tab */}
        <TabPanel value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Renewal Workflow Settings" />
              <div className="space-y-4">
                <Input label="Days before expiration to start outreach" type="number" defaultValue="90" />
                <Input label="Days between follow-ups" type="number" defaultValue="7" />
                <Input label="Default renewal term (months)" type="number" defaultValue="12" />
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Auto-send renewal reminders</span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Convert to month-to-month if no response</span>
                  </label>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Email Templates" />
              <div className="space-y-3">
                {['Initial Renewal Notice', 'Renewal Offer', 'Follow-up Reminder', 'Final Notice', 'Confirmation'].map((template) => (
                  <div key={template} className="flex items-center justify-between p-3 border rounded-lg">
                    <span>{template}</span>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Renewal Offer Modal */}
      <Modal 
        isOpen={showOfferModal} 
        onClose={() => { setShowOfferModal(false); setSelectedRenewal(null); }}
        title="Create Renewal Offer"
      >
        {selectedRenewal && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tenant</p>
                  <p className="font-medium">{selectedRenewal.tenant_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Current Rent</p>
                  <p className="font-medium">{formatCurrency(selectedRenewal.current_rent)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Property</p>
                  <p className="font-medium">{selectedRenewal.property_name} - Unit {selectedRenewal.unit}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Lease Ends</p>
                  <p className="font-medium">{formatDate(selectedRenewal.current_lease_end)}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Proposed Rent *" 
                type="number" 
                defaultValue={Math.round(selectedRenewal.current_rent * 1.03)} 
              />
              <Select
                label="Lease Term *"
                options={[
                  { value: '6', label: '6 Months' },
                  { value: '12', label: '12 Months' },
                  { value: '18', label: '18 Months' },
                  { value: '24', label: '24 Months' },
                ]}
                defaultValue="12"
              />
            </div>

            <Input label="New Lease Start Date" type="date" />

            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex justify-between">
                <span>Rent Increase:</span>
                <span className="font-bold text-green-600">+{formatCurrency(100)} (+3.2%)</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Personal Note (Optional)</label>
              <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Add a personal message to the offer..." />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Send offer via email</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Include in tenant portal</span>
              </label>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowOfferModal(false); setSelectedRenewal(null); }}>Cancel</Button>
              <Button>Send Renewal Offer</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Renewal Detail Drawer */}
      {selectedRenewal && !showOfferModal && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl border-l z-50 overflow-y-auto">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold">Renewal Details</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelectedRenewal(null)}>✕</Button>
          </div>
          <div className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={selectedRenewal.tenant_name} size="lg" />
              <div>
                <h4 className="font-semibold">{selectedRenewal.tenant_name}</h4>
                <p className="text-sm text-gray-500">{selectedRenewal.property_name} - Unit {selectedRenewal.unit}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Badge variant={getStatusBadge(selectedRenewal.renewal_status).variant}>
                {getStatusBadge(selectedRenewal.renewal_status).label}
              </Badge>
              <Badge variant={getRiskBadge(selectedRenewal.risk_score).variant}>
                {getRiskBadge(selectedRenewal.risk_score).label}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Current Rent</p>
                <p className="font-medium">{formatCurrency(selectedRenewal.current_rent)}</p>
              </div>
              <div>
                <p className="text-gray-500">Proposed Rent</p>
                <p className="font-medium">{selectedRenewal.proposed_rent ? formatCurrency(selectedRenewal.proposed_rent) : '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Lease Ends</p>
                <p className="font-medium">{formatDate(selectedRenewal.current_lease_end)}</p>
              </div>
              <div>
                <p className="text-gray-500">Days Left</p>
                <p className="font-medium">{getDaysUntilExpiry(selectedRenewal.current_lease_end)} days</p>
              </div>
            </div>

            {selectedRenewal.tenant_response && (
              <div className="p-3 bg-yellow-50 rounded-lg">
                <p className="text-sm font-medium text-yellow-800">Tenant Response</p>
                <p className="text-sm text-yellow-600">{selectedRenewal.tenant_response}</p>
                {selectedRenewal.tenant_counter_offer && (
                  <p className="text-sm font-medium text-yellow-800 mt-2">
                    Counter Offer: {formatCurrency(selectedRenewal.tenant_counter_offer)}
                  </p>
                )}
              </div>
            )}

            {selectedRenewal.risk_factors && selectedRenewal.risk_factors.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Risk Factors</p>
                <div className="flex flex-wrap gap-1">
                  {selectedRenewal.risk_factors.map((factor, i) => (
                    <Badge key={i} variant="warning" size="sm">{factor}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="border-t pt-4">
              <h5 className="font-medium mb-3">Timeline</h5>
              <div className="space-y-3">
                {selectedRenewal.timeline.map((event, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5" />
                    <div>
                      <p>{event.action}</p>
                      <p className="text-xs text-gray-400">{formatDate(event.date)} by {event.by}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-4 border-t">
              {selectedRenewal.renewal_status === 'pending_outreach' && (
                <Button className="w-full" onClick={() => setShowOfferModal(true)}>Send Renewal Offer</Button>
              )}
              {selectedRenewal.renewal_status === 'negotiating' && (
                <>
                  <Button className="w-full">Accept Counter Offer</Button>
                  <Button variant="outline" className="w-full">Send New Offer</Button>
                </>
              )}
              {selectedRenewal.renewal_status === 'accepted' && (
                <Button className="w-full">Generate Renewal Lease</Button>
              )}
              <Button variant="outline" className="w-full">Send Email</Button>
              <Button variant="outline" className="w-full">Add Note</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Renewal Card Component for Pipeline
function RenewalCard({ renewal, onClick }: { renewal: LeaseRenewal; onClick: () => void }) {
  const daysLeft = Math.ceil((new Date(renewal.current_lease_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  
  return (
    <div 
      className="bg-white p-3 rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-sm">{renewal.tenant_name}</span>
        <span className={`text-xs ${daysLeft <= 30 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
          {daysLeft}d
        </span>
      </div>
      <p className="text-xs text-gray-500">{renewal.property_name} - {renewal.unit}</p>
      <div className="flex justify-between items-center mt-2">
        <span className="text-sm font-medium">{formatCurrency(renewal.current_rent)}</span>
        {renewal.proposed_rent && (
          <span className="text-xs text-green-600">→ {formatCurrency(renewal.proposed_rent)}</span>
        )}
      </div>
    </div>
  );
}

export default LeaseRenewalPage;
