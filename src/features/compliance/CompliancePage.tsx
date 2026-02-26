// Compliance & Legal Management
// src/features/compliance/CompliancePage.tsx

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
import { formatDate, formatCurrency } from '../../lib/utils';

interface ComplianceItem {
  id: string;
  category: 'fair_housing' | 'safety' | 'environmental' | 'accessibility' | 'licensing' | 'tax' | 'other';
  property_id?: string;
  property_name?: string;
  title: string;
  description: string;
  requirement: string;
  due_date?: string;
  completed_date?: string;
  frequency: 'one_time' | 'annual' | 'biannual' | 'quarterly' | 'monthly';
  status: 'compliant' | 'due_soon' | 'overdue' | 'in_progress' | 'not_applicable';
  responsible_party: string;
  documentation?: string[];
  notes?: string;
}

interface LegalCase {
  id: string;
  case_number: string;
  case_type: 'eviction' | 'lawsuit' | 'dispute' | 'collection' | 'violation' | 'other';
  property_name: string;
  unit?: string;
  tenant_name?: string;
  opposing_party?: string;
  attorney?: string;
  court?: string;
  filing_date: string;
  next_hearing?: string;
  amount_at_stake?: number;
  status: 'open' | 'pending' | 'settled' | 'won' | 'lost' | 'dismissed';
  description: string;
  documents: string[];
  timeline: Array<{
    date: string;
    event: string;
    notes?: string;
  }>;
}

interface Disclosure {
  id: string;
  type: 'lead_paint' | 'mold' | 'flood_zone' | 'asbestos' | 'bed_bugs' | 'crime' | 'sex_offender' | 'hoa' | 'other';
  property_id: string;
  property_name: string;
  required_by_law: boolean;
  disclosure_text: string;
  last_updated: string;
  included_in_lease: boolean;
  tenant_acknowledged?: boolean;
}

export function CompliancePage() {
  const [activeTab, setActiveTab] = useState('checklist');
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([]);
  const [legalCases, setLegalCases] = useState<LegalCase[]>([]);
  const [disclosures, setDisclosures] = useState<Disclosure[]>([]);
  const [loading, setLoading] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showCaseModal, setShowCaseModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setComplianceItems([
        {
          id: '1',
          category: 'safety',
          property_name: 'Sunset Apartments',
          title: 'Fire Alarm Inspection',
          description: 'Annual fire alarm system inspection and certification',
          requirement: 'California Fire Code requires annual inspection',
          due_date: '2026-02-15',
          frequency: 'annual',
          status: 'due_soon',
          responsible_party: 'Property Manager',
          notes: 'Schedule with ABC Fire Safety',
        },
        {
          id: '2',
          category: 'safety',
          property_name: 'Sunset Apartments',
          title: 'Smoke Detector Batteries',
          description: 'Replace all smoke detector batteries',
          requirement: 'State law requires working smoke detectors',
          due_date: '2026-01-15',
          completed_date: '2026-01-10',
          frequency: 'annual',
          status: 'compliant',
          responsible_party: 'Maintenance',
        },
        {
          id: '3',
          category: 'environmental',
          property_name: 'Parkview Residences',
          title: 'Lead Paint Disclosure',
          description: 'Provide lead paint disclosure to all tenants',
          requirement: 'Federal law for pre-1978 buildings',
          frequency: 'one_time',
          status: 'compliant',
          responsible_party: 'Leasing Agent',
        },
        {
          id: '4',
          category: 'licensing',
          title: 'Property Management License',
          description: 'Renew state property management license',
          requirement: 'State licensing requirement',
          due_date: '2026-06-30',
          frequency: 'biannual',
          status: 'compliant',
          responsible_party: 'Owner',
        },
        {
          id: '5',
          category: 'fair_housing',
          title: 'Fair Housing Training',
          description: 'Complete annual fair housing training for all staff',
          requirement: 'Best practice and legal protection',
          due_date: '2026-01-31',
          frequency: 'annual',
          status: 'in_progress',
          responsible_party: 'HR / All Staff',
          notes: '3 of 5 staff members completed',
        },
        {
          id: '6',
          category: 'tax',
          title: '1099 Forms',
          description: 'Issue 1099 forms to all vendors paid over $600',
          requirement: 'IRS requirement',
          due_date: '2026-01-31',
          frequency: 'annual',
          status: 'due_soon',
          responsible_party: 'Accounting',
        },
        {
          id: '7',
          category: 'accessibility',
          property_name: 'Downtown Lofts',
          title: 'ADA Compliance Review',
          description: 'Review accessibility of common areas',
          requirement: 'ADA requirements for multi-family housing',
          due_date: '2025-12-31',
          frequency: 'annual',
          status: 'overdue',
          responsible_party: 'Property Manager',
        },
      ]);

      setLegalCases([
        {
          id: '1',
          case_number: 'CV-2025-12345',
          case_type: 'eviction',
          property_name: 'Sunset Apartments',
          unit: '305',
          tenant_name: 'Tom Wilson',
          attorney: 'Smith & Associates',
          court: 'San Francisco Superior Court',
          filing_date: '2025-12-01',
          next_hearing: '2026-01-20',
          amount_at_stake: 8500,
          status: 'pending',
          description: 'Non-payment of rent for 3 months',
          documents: ['complaint.pdf', 'notice_to_pay.pdf'],
          timeline: [
            { date: '2025-10-05', event: '3-Day Notice to Pay served' },
            { date: '2025-11-01', event: '30-Day Notice to Vacate served' },
            { date: '2025-12-01', event: 'Unlawful Detainer filed' },
            { date: '2025-12-15', event: 'Tenant filed response' },
          ],
        },
        {
          id: '2',
          case_number: 'SC-2025-54321',
          case_type: 'dispute',
          property_name: 'Parkview Residences',
          unit: '102',
          tenant_name: 'Jane Doe',
          court: 'Small Claims Court',
          filing_date: '2025-11-15',
          amount_at_stake: 2500,
          status: 'settled',
          description: 'Security deposit dispute',
          documents: ['settlement.pdf'],
          timeline: [
            { date: '2025-10-01', event: 'Tenant moved out' },
            { date: '2025-10-15', event: 'Security deposit disposition sent' },
            { date: '2025-11-15', event: 'Tenant filed small claims' },
            { date: '2025-12-20', event: 'Settled - $1,000 additional refund' },
          ],
        },
      ]);

      setDisclosures([
        { id: '1', type: 'lead_paint', property_id: '1', property_name: 'Sunset Apartments', required_by_law: true, disclosure_text: 'Property was built in 1965. Lead-based paint may be present...', last_updated: '2025-01-01', included_in_lease: true },
        { id: '2', type: 'mold', property_id: '1', property_name: 'Sunset Apartments', required_by_law: true, disclosure_text: 'California law requires disclosure about mold...', last_updated: '2025-01-01', included_in_lease: true },
        { id: '3', type: 'bed_bugs', property_id: '1', property_name: 'Sunset Apartments', required_by_law: true, disclosure_text: 'No known bed bug infestations in the past 12 months...', last_updated: '2025-06-01', included_in_lease: true },
        { id: '4', type: 'flood_zone', property_id: '2', property_name: 'Parkview Residences', required_by_law: true, disclosure_text: 'Property is located in FEMA flood zone X...', last_updated: '2024-01-01', included_in_lease: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: ComplianceItem['category']) => {
    const icons: Record<string, string> = {
      fair_housing: '⚖️',
      safety: '🔥',
      environmental: '🌿',
      accessibility: '♿',
      licensing: '📜',
      tax: '💰',
      other: '📋',
    };
    return icons[category];
  };

  const getStatusBadge = (status: ComplianceItem['status'] | LegalCase['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info' | 'gray'; label: string }> = {
      compliant: { variant: 'success', label: 'Compliant' },
      due_soon: { variant: 'warning', label: 'Due Soon' },
      overdue: { variant: 'danger', label: 'Overdue' },
      in_progress: { variant: 'info', label: 'In Progress' },
      not_applicable: { variant: 'gray', label: 'N/A' },
      open: { variant: 'info', label: 'Open' },
      pending: { variant: 'warning', label: 'Pending' },
      settled: { variant: 'success', label: 'Settled' },
      won: { variant: 'success', label: 'Won' },
      lost: { variant: 'danger', label: 'Lost' },
      dismissed: { variant: 'gray', label: 'Dismissed' },
    };
    return config[status];
  };

  const overdueCount = complianceItems.filter(i => i.status === 'overdue').length;
  const dueSoonCount = complianceItems.filter(i => i.status === 'due_soon').length;
  const openCases = legalCases.filter(c => c.status === 'open' || c.status === 'pending').length;
  const complianceRate = Math.round(
    (complianceItems.filter(i => i.status === 'compliant').length / complianceItems.length) * 100
  );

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
        title="Compliance & Legal"
        description="Regulatory compliance tracking and legal case management"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowCaseModal(true)}>
              ⚖️ Add Legal Case
            </Button>
            <Button onClick={() => setShowItemModal(true)}>
              + Add Compliance Item
            </Button>
          </div>
        }
      />

      {/* Alerts */}
      {overdueCount > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚨</span>
            <div>
              <p className="font-medium text-red-800">{overdueCount} Compliance Item(s) Overdue</p>
              <p className="text-sm text-red-600">Immediate attention required</p>
            </div>
          </div>
          <Button size="sm">View Overdue Items</Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Compliance Rate</p>
          <p className={`text-2xl font-bold ${complianceRate >= 80 ? 'text-green-600' : complianceRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
            {complianceRate}%
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Due Soon</p>
          <p className="text-2xl font-bold text-yellow-600">{dueSoonCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Open Legal Cases</p>
          <p className="text-2xl font-bold text-blue-600">{openCases}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Amount at Stake</p>
          <p className="text-2xl font-bold">
            {formatCurrency(legalCases.filter(c => c.status === 'open' || c.status === 'pending').reduce((sum, c) => sum + (c.amount_at_stake || 0), 0))}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="checklist">Compliance Checklist</Tab>
          <Tab value="legal">Legal Cases ({openCases})</Tab>
          <Tab value="disclosures">Disclosures</Tab>
          <Tab value="calendar">Calendar</Tab>
        </TabList>

        {/* Compliance Checklist Tab */}
        <TabPanel value="checklist">
          <Card>
            <CardHeader 
              title="Compliance Requirements"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Categories' },
                      { value: 'safety', label: '🔥 Safety' },
                      { value: 'fair_housing', label: '⚖️ Fair Housing' },
                      { value: 'environmental', label: '🌿 Environmental' },
                      { value: 'licensing', label: '📜 Licensing' },
                    ]}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'overdue', label: 'Overdue' },
                      { value: 'due_soon', label: 'Due Soon' },
                      { value: 'compliant', label: 'Compliant' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Category</TableHeader>
                  <TableHeader>Item</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Requirement</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader>Responsible</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {complianceItems.map((item) => {
                  const statusConfig = getStatusBadge(item.status);
                  return (
                    <TableRow key={item.id} className={item.status === 'overdue' ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getCategoryIcon(item.category)}</span>
                          <span className="capitalize">{item.category.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-gray-500">{item.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>{item.property_name || 'All Properties'}</TableCell>
                      <TableCell className="max-w-xs text-sm">{item.requirement}</TableCell>
                      <TableCell>
                        {item.due_date ? (
                          <span className={item.status === 'overdue' ? 'text-red-600 font-medium' : ''}>
                            {formatDate(item.due_date)}
                          </span>
                        ) : '-'}
                      </TableCell>
                      <TableCell>{item.responsible_party}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {item.status !== 'compliant' && (
                            <Button variant="outline" size="sm">Mark Complete</Button>
                          )}
                          <Button variant="ghost" size="sm">Edit</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Legal Cases Tab */}
        <TabPanel value="legal">
          <div className="space-y-4">
            {legalCases.map((legalCase) => {
              const statusConfig = getStatusBadge(legalCase.status);
              return (
                <Card key={legalCase.id}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <Badge variant="info">{legalCase.case_type}</Badge>
                        <span className="font-mono text-sm">{legalCase.case_number}</span>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </div>
                      <h4 className="font-semibold text-lg mt-2">{legalCase.description}</h4>
                      <p className="text-gray-500">
                        {legalCase.property_name} {legalCase.unit && `- Unit ${legalCase.unit}`}
                        {legalCase.tenant_name && ` • ${legalCase.tenant_name}`}
                      </p>
                    </div>
                    {legalCase.amount_at_stake && (
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Amount at Stake</p>
                        <p className="text-xl font-bold">{formatCurrency(legalCase.amount_at_stake)}</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-gray-500">Filed</p>
                      <p>{formatDate(legalCase.filing_date)}</p>
                    </div>
                    {legalCase.next_hearing && (
                      <div>
                        <p className="text-gray-500">Next Hearing</p>
                        <p className="font-medium text-blue-600">{formatDate(legalCase.next_hearing)}</p>
                      </div>
                    )}
                    {legalCase.court && (
                      <div>
                        <p className="text-gray-500">Court</p>
                        <p>{legalCase.court}</p>
                      </div>
                    )}
                    {legalCase.attorney && (
                      <div>
                        <p className="text-gray-500">Attorney</p>
                        <p>{legalCase.attorney}</p>
                      </div>
                    )}
                  </div>

                  {/* Timeline */}
                  <div className="border-t pt-4">
                    <h5 className="font-medium mb-2">Timeline</h5>
                    <div className="space-y-2">
                      {legalCase.timeline.map((event, i) => (
                        <div key={i} className="flex gap-4 text-sm">
                          <span className="text-gray-500 w-24">{formatDate(event.date)}</span>
                          <span>{event.event}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    <Button variant="outline" size="sm">View Documents</Button>
                    <Button variant="outline" size="sm">Add Event</Button>
                    <Button variant="ghost" size="sm">Edit Case</Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabPanel>

        {/* Disclosures Tab */}
        <TabPanel value="disclosures">
          <Card>
            <CardHeader title="Required Disclosures" action={<Button size="sm">+ Add Disclosure</Button>} />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Required by Law</TableHeader>
                  <TableHeader>Last Updated</TableHeader>
                  <TableHeader>In Lease</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {disclosures.map((disclosure) => (
                  <TableRow key={disclosure.id}>
                    <TableCell className="capitalize font-medium">{disclosure.type.replace('_', ' ')}</TableCell>
                    <TableCell>{disclosure.property_name}</TableCell>
                    <TableCell>
                      <Badge variant={disclosure.required_by_law ? 'danger' : 'gray'}>
                        {disclosure.required_by_law ? 'Required' : 'Optional'}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(disclosure.last_updated)}</TableCell>
                    <TableCell>
                      {disclosure.included_in_lease ? (
                        <span className="text-green-600">✓ Yes</span>
                      ) : (
                        <span className="text-red-600">✗ No</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">View</Button>
                        <Button variant="ghost" size="sm">Edit</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Calendar Tab */}
        <TabPanel value="calendar">
          <Card>
            <CardHeader title="Compliance Calendar" />
            <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-4xl mb-2">📅</p>
                <p className="text-gray-500">Calendar view showing compliance deadlines and legal dates</p>
              </div>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Add Compliance Item Modal */}
      <Modal 
        isOpen={showItemModal} 
        onClose={() => setShowItemModal(false)}
        title="Add Compliance Item"
      >
        <div className="space-y-4">
          <Input label="Title *" placeholder="e.g., Fire Alarm Inspection" />
          <Select
            label="Category *"
            options={[
              { value: 'safety', label: '🔥 Safety' },
              { value: 'fair_housing', label: '⚖️ Fair Housing' },
              { value: 'environmental', label: '🌿 Environmental' },
              { value: 'accessibility', label: '♿ Accessibility' },
              { value: 'licensing', label: '📜 Licensing' },
              { value: 'tax', label: '💰 Tax' },
              { value: 'other', label: '📋 Other' },
            ]}
          />
          <Select
            label="Property"
            options={[
              { value: '', label: 'All Properties' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Requirement/Regulation</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="What law or regulation requires this?" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Due Date" type="date" />
            <Select
              label="Frequency"
              options={[
                { value: 'one_time', label: 'One Time' },
                { value: 'monthly', label: 'Monthly' },
                { value: 'quarterly', label: 'Quarterly' },
                { value: 'biannual', label: 'Biannual' },
                { value: 'annual', label: 'Annual' },
              ]}
            />
          </div>
          <Input label="Responsible Party" placeholder="e.g., Property Manager" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowItemModal(false)}>Cancel</Button>
            <Button>Add Item</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Add Legal Case Modal */}
      <Modal 
        isOpen={showCaseModal} 
        onClose={() => setShowCaseModal(false)}
        title="Add Legal Case"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Case Number" placeholder="e.g., CV-2026-XXXXX" />
            <Select
              label="Case Type *"
              options={[
                { value: 'eviction', label: 'Eviction' },
                { value: 'dispute', label: 'Tenant Dispute' },
                { value: 'lawsuit', label: 'Lawsuit' },
                { value: 'collection', label: 'Collections' },
                { value: 'violation', label: 'Code Violation' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Property *"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
            <Input label="Unit" placeholder="e.g., 305" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tenant/Opposing Party" placeholder="Name" />
            <Input label="Attorney" placeholder="Law firm or attorney name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Court" placeholder="e.g., San Francisco Superior Court" />
            <Input label="Amount at Stake" type="number" placeholder="$" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Filing Date" type="date" />
            <Input label="Next Hearing" type="date" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Case description and notes..." />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowCaseModal(false)}>Cancel</Button>
            <Button>Add Case</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default CompliancePage;
