// Lease Violations & Enforcement
// src/features/violations/LeaseViolationsPage.tsx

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
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface LeaseViolation {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  unit: string;
  violation_type: 'noise' | 'unauthorized_occupant' | 'pet' | 'parking' | 'property_damage' | 'cleanliness' | 'illegal_activity' | 'lease_terms' | 'other';
  description: string;
  severity: 'warning' | 'minor' | 'major' | 'severe';
  reported_by: string;
  reported_date: string;
  evidence?: string[];
  status: 'open' | 'notice_sent' | 'cure_period' | 'resolved' | 'escalated' | 'eviction';
  cure_deadline?: string;
  notices_sent: Array<{
    type: string;
    sent_date: string;
    sent_by: string;
  }>;
  resolution_date?: string;
  resolution_notes?: string;
  prior_violations: number;
}

export function LeaseViolationsPage() {
  const [activeTab, setActiveTab] = useState('active');
  const [violations, setViolations] = useState<LeaseViolation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [selectedViolation, setSelectedViolation] = useState<LeaseViolation | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setViolations([
        {
          id: '1',
          tenant_id: '1',
          tenant_name: 'John Smith',
          property_name: 'Sunset Apartments',
          unit: '101',
          violation_type: 'noise',
          description: 'Multiple noise complaints from neighbors regarding loud music after 10pm on weeknights.',
          severity: 'minor',
          reported_by: 'Neighbor (Unit 102)',
          reported_date: '2026-01-08',
          status: 'notice_sent',
          cure_deadline: '2026-01-22',
          notices_sent: [
            { type: 'First Warning', sent_date: '2026-01-09', sent_by: 'Jane Admin' },
          ],
          prior_violations: 0,
        },
        {
          id: '2',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          property_name: 'Sunset Apartments',
          unit: '203',
          violation_type: 'unauthorized_occupant',
          description: 'Additional person living in unit not on lease. Observed for past 3 weeks.',
          severity: 'major',
          reported_by: 'Property Manager',
          reported_date: '2026-01-05',
          status: 'cure_period',
          cure_deadline: '2026-01-19',
          notices_sent: [
            { type: 'Notice to Cure', sent_date: '2026-01-06', sent_by: 'Jane Admin' },
          ],
          prior_violations: 1,
        },
        {
          id: '3',
          tenant_id: '5',
          tenant_name: 'Tom Wilson',
          property_name: 'Sunset Apartments',
          unit: '305',
          violation_type: 'pet',
          description: 'Unauthorized dog observed in unit. No pet addendum on file.',
          severity: 'major',
          reported_by: 'Maintenance Staff',
          reported_date: '2026-01-02',
          evidence: ['photo_evidence.jpg'],
          status: 'resolved',
          notices_sent: [
            { type: 'Notice to Cure', sent_date: '2026-01-03', sent_by: 'Jane Admin' },
          ],
          resolution_date: '2026-01-10',
          resolution_notes: 'Tenant added pet addendum and paid pet deposit',
          prior_violations: 0,
        },
        {
          id: '4',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          property_name: 'Parkview Residences',
          unit: '105',
          violation_type: 'property_damage',
          description: 'Damage to common area wall near unit entrance. Appears intentional.',
          severity: 'major',
          reported_by: 'Security',
          reported_date: '2025-12-28',
          evidence: ['damage_photo1.jpg', 'damage_photo2.jpg'],
          status: 'escalated',
          notices_sent: [
            { type: 'Notice to Cure', sent_date: '2025-12-29', sent_by: 'Jane Admin' },
            { type: 'Final Warning', sent_date: '2026-01-05', sent_by: 'Jane Admin' },
          ],
          prior_violations: 2,
        },
        {
          id: '5',
          tenant_id: '4',
          tenant_name: 'Emily Chen',
          property_name: 'Downtown Lofts',
          unit: '401',
          violation_type: 'parking',
          description: 'Consistently parking in visitor spots instead of assigned space.',
          severity: 'warning',
          reported_by: 'Other Residents',
          reported_date: '2026-01-10',
          status: 'open',
          notices_sent: [],
          prior_violations: 0,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getViolationTypeIcon = (type: LeaseViolation['violation_type']) => {
    const icons: Record<string, string> = {
      noise: '🔊',
      unauthorized_occupant: '👥',
      pet: '🐕',
      parking: '🚗',
      property_damage: '🔨',
      cleanliness: '🧹',
      illegal_activity: '⚠️',
      lease_terms: '📋',
      other: '📌',
    };
    return icons[type];
  };

  const getSeverityBadge = (severity: LeaseViolation['severity']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      warning: { variant: 'gray', label: 'Warning' },
      minor: { variant: 'info', label: 'Minor' },
      major: { variant: 'warning', label: 'Major' },
      severe: { variant: 'danger', label: 'Severe' },
    };
    return config[severity];
  };

  const getStatusBadge = (status: LeaseViolation['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      open: { variant: 'info', label: 'Open' },
      notice_sent: { variant: 'warning', label: 'Notice Sent' },
      cure_period: { variant: 'warning', label: 'Cure Period' },
      resolved: { variant: 'success', label: 'Resolved' },
      escalated: { variant: 'danger', label: 'Escalated' },
      eviction: { variant: 'danger', label: 'Eviction' },
    };
    return config[status];
  };

  const activeViolations = violations.filter(v => !['resolved'].includes(v.status));
  const escalatedCount = violations.filter(v => v.status === 'escalated').length;
  const curePeriodCount = violations.filter(v => v.status === 'cure_period').length;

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
        title="Lease Violations"
        description="Track and enforce lease compliance"
        actions={
          <Button onClick={() => setShowViolationModal(true)}>
            + Report Violation
          </Button>
        }
      />

      {/* Alerts */}
      {escalatedCount > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-medium text-red-800">{escalatedCount} Escalated Violation(s)</p>
              <p className="text-sm text-red-600">May require legal action</p>
            </div>
          </div>
          <Button size="sm" variant="outline">Review</Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Violations</p>
          <p className="text-2xl font-bold text-red-600">{activeViolations.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">In Cure Period</p>
          <p className="text-2xl font-bold text-yellow-600">{curePeriodCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Escalated</p>
          <p className="text-2xl font-bold text-red-600">{escalatedCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Resolved (MTD)</p>
          <p className="text-2xl font-bold text-green-600">{violations.filter(v => v.status === 'resolved').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Repeat Offenders</p>
          <p className="text-2xl font-bold">{violations.filter(v => v.prior_violations > 0).length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="active">Active ({activeViolations.length})</Tab>
          <Tab value="resolved">Resolved</Tab>
          <Tab value="notices">Notices</Tab>
          <Tab value="policies">Policies</Tab>
        </TabList>

        {/* Active Tab */}
        <TabPanel value="active">
          <Card>
            <CardHeader 
              title="Active Violations"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'noise', label: '🔊 Noise' },
                      { value: 'pet', label: '🐕 Pet' },
                      { value: 'parking', label: '🚗 Parking' },
                      { value: 'unauthorized_occupant', label: '👥 Unauthorized Occupant' },
                    ]}
                    className="w-48"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'open', label: 'Open' },
                      { value: 'notice_sent', label: 'Notice Sent' },
                      { value: 'cure_period', label: 'Cure Period' },
                      { value: 'escalated', label: 'Escalated' },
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
                  <TableHeader>Violation</TableHeader>
                  <TableHeader>Severity</TableHeader>
                  <TableHeader>Reported</TableHeader>
                  <TableHeader>Cure Deadline</TableHeader>
                  <TableHeader>Prior</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {activeViolations.map((violation) => {
                  const severityConfig = getSeverityBadge(violation.severity);
                  const statusConfig = getStatusBadge(violation.status);
                  const isOverdue = violation.cure_deadline && new Date(violation.cure_deadline) < new Date();
                  
                  return (
                    <TableRow key={violation.id} className={violation.status === 'escalated' ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={violation.tenant_name} size="sm" />
                          <div>
                            <p className="font-medium">{violation.tenant_name}</p>
                            <p className="text-sm text-gray-500">{violation.property_name} - {violation.unit}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getViolationTypeIcon(violation.violation_type)}</span>
                          <div>
                            <p className="capitalize">{violation.violation_type.replace('_', ' ')}</p>
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">{violation.description}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={severityConfig.variant}>{severityConfig.label}</Badge>
                      </TableCell>
                      <TableCell>{formatDate(violation.reported_date)}</TableCell>
                      <TableCell>
                        {violation.cure_deadline ? (
                          <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                            {formatDate(violation.cure_deadline)}
                            {isOverdue && <p className="text-xs text-red-500">Overdue</p>}
                          </span>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {violation.prior_violations > 0 ? (
                          <Badge variant="warning">{violation.prior_violations} prior</Badge>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {violation.status === 'open' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedViolation(violation);
                                setShowNoticeModal(true);
                              }}
                            >
                              Send Notice
                            </Button>
                          )}
                          {violation.status === 'cure_period' && (
                            <Button variant="outline" size="sm">Mark Resolved</Button>
                          )}
                          {violation.status === 'escalated' && (
                            <Button variant="outline" size="sm">Legal Action</Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedViolation(violation)}
                          >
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

        {/* Resolved Tab */}
        <TabPanel value="resolved">
          <Card>
            <CardHeader title="Resolved Violations" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Violation</TableHeader>
                  <TableHeader>Reported</TableHeader>
                  <TableHeader>Resolved</TableHeader>
                  <TableHeader>Resolution</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {violations.filter(v => v.status === 'resolved').map((violation) => (
                  <TableRow key={violation.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={violation.tenant_name} size="sm" />
                        <div>
                          <p className="font-medium">{violation.tenant_name}</p>
                          <p className="text-sm text-gray-500">{violation.property_name} - {violation.unit}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        {getViolationTypeIcon(violation.violation_type)}
                        <span className="capitalize">{violation.violation_type.replace('_', ' ')}</span>
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(violation.reported_date)}</TableCell>
                    <TableCell>{violation.resolution_date ? formatDate(violation.resolution_date) : '-'}</TableCell>
                    <TableCell className="text-sm text-gray-500">{violation.resolution_notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Notices Tab */}
        <TabPanel value="notices">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'First Warning', desc: 'Initial notice for minor violations', usage: 23 },
              { name: 'Notice to Cure', desc: 'Formal notice with cure period', usage: 15 },
              { name: 'Final Warning', desc: 'Last chance before escalation', usage: 8 },
              { name: 'Notice to Quit', desc: 'Eviction notice for severe violations', usage: 2 },
              { name: 'Pet Violation Notice', desc: 'Specific to unauthorized pet issues', usage: 5 },
              { name: 'Noise Complaint Notice', desc: 'Specific to noise violations', usage: 12 },
            ].map((notice) => (
              <Card key={notice.name}>
                <h4 className="font-semibold mb-1">{notice.name}</h4>
                <p className="text-sm text-gray-500 mb-3">{notice.desc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Used {notice.usage} times</span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">Preview</Button>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Policies Tab */}
        <TabPanel value="policies">
          <div className="space-y-4">
            <Card>
              <CardHeader title="Violation Escalation Policy" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">First Offense</p>
                    <p className="text-sm text-gray-500">Written warning with 14-day cure period</p>
                  </div>
                  <Badge variant="info">Warning</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Second Offense</p>
                    <p className="text-sm text-gray-500">Notice to Cure with 7-day cure period</p>
                  </div>
                  <Badge variant="warning">Minor</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Third Offense</p>
                    <p className="text-sm text-gray-500">Final warning, consider lease non-renewal</p>
                  </div>
                  <Badge variant="warning">Major</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Severe Violation</p>
                    <p className="text-sm text-gray-500">Immediate escalation to legal</p>
                  </div>
                  <Badge variant="danger">Severe</Badge>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Cure Periods by Violation Type" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Violation Type</TableHeader>
                    <TableHeader>Default Cure Period</TableHeader>
                    <TableHeader>Max Extensions</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { type: 'Noise', cure: '7 days', extensions: 1 },
                    { type: 'Unauthorized Occupant', cure: '14 days', extensions: 0 },
                    { type: 'Unauthorized Pet', cure: '14 days', extensions: 1 },
                    { type: 'Parking', cure: '3 days', extensions: 1 },
                    { type: 'Property Damage', cure: '14 days', extensions: 2 },
                    { type: 'Cleanliness', cure: '7 days', extensions: 1 },
                  ].map((policy) => (
                    <TableRow key={policy.type}>
                      <TableCell>{policy.type}</TableCell>
                      <TableCell>{policy.cure}</TableCell>
                      <TableCell>{policy.extensions}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Report Violation Modal */}
      <Modal 
        isOpen={showViolationModal} 
        onClose={() => setShowViolationModal(false)}
        title="Report Lease Violation"
        size="lg"
      >
        <div className="space-y-4">
          <Select
            label="Tenant *"
            options={[
              { value: '', label: 'Select tenant...' },
              { value: '1', label: 'John Smith - Sunset Apt 101' },
              { value: '2', label: 'Sarah Johnson - Sunset Apt 203' },
              { value: '3', label: 'Mike Brown - Parkview 105' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Violation Type *"
              options={[
                { value: 'noise', label: '🔊 Noise Complaint' },
                { value: 'unauthorized_occupant', label: '👥 Unauthorized Occupant' },
                { value: 'pet', label: '🐕 Unauthorized Pet' },
                { value: 'parking', label: '🚗 Parking Violation' },
                { value: 'property_damage', label: '🔨 Property Damage' },
                { value: 'cleanliness', label: '🧹 Cleanliness' },
                { value: 'lease_terms', label: '📋 Other Lease Terms' },
              ]}
            />
            <Select
              label="Severity *"
              options={[
                { value: 'warning', label: 'Warning' },
                { value: 'minor', label: 'Minor' },
                { value: 'major', label: 'Major' },
                { value: 'severe', label: 'Severe' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea className="w-full p-2 border rounded-lg" rows={4} placeholder="Describe the violation in detail..." />
          </div>
          <Input label="Reported By" placeholder="e.g., Neighbor, Staff, Security" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Evidence (Photos)</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-gray-500">Drop files here or click to upload</p>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowViolationModal(false)}>Cancel</Button>
            <Button>Report Violation</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Send Notice Modal */}
      <Modal 
        isOpen={showNoticeModal} 
        onClose={() => { setShowNoticeModal(false); setSelectedViolation(null); }}
        title="Send Violation Notice"
      >
        {selectedViolation && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Avatar name={selectedViolation.tenant_name} size="sm" />
                <div>
                  <p className="font-medium">{selectedViolation.tenant_name}</p>
                  <p className="text-sm text-gray-500">{selectedViolation.property_name} - {selectedViolation.unit}</p>
                </div>
              </div>
            </div>

            <Select
              label="Notice Type *"
              options={[
                { value: 'first_warning', label: 'First Warning' },
                { value: 'notice_to_cure', label: 'Notice to Cure' },
                { value: 'final_warning', label: 'Final Warning' },
                { value: 'notice_to_quit', label: 'Notice to Quit' },
              ]}
            />

            <Input label="Cure Deadline" type="date" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={3} />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Send via email</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Send via certified mail</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Post to tenant portal</span>
              </label>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowNoticeModal(false); setSelectedViolation(null); }}>Cancel</Button>
              <Button variant="outline">Preview</Button>
              <Button>Send Notice</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Violation Detail Drawer */}
      {selectedViolation && !showNoticeModal && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl border-l z-50 overflow-y-auto">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold">Violation Details</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelectedViolation(null)}>✕</Button>
          </div>
          <div className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={selectedViolation.tenant_name} size="lg" />
              <div>
                <h4 className="font-semibold">{selectedViolation.tenant_name}</h4>
                <p className="text-sm text-gray-500">{selectedViolation.property_name} - {selectedViolation.unit}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Badge variant={getSeverityBadge(selectedViolation.severity).variant}>
                {getSeverityBadge(selectedViolation.severity).label}
              </Badge>
              <Badge variant={getStatusBadge(selectedViolation.status).variant}>
                {getStatusBadge(selectedViolation.status).label}
              </Badge>
            </div>

            <div>
              <p className="text-sm text-gray-500">Violation Type</p>
              <p className="flex items-center gap-2">
                {getViolationTypeIcon(selectedViolation.violation_type)}
                <span className="capitalize">{selectedViolation.violation_type.replace('_', ' ')}</span>
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Description</p>
              <p>{selectedViolation.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Reported</p>
                <p>{formatDate(selectedViolation.reported_date)}</p>
              </div>
              <div>
                <p className="text-gray-500">By</p>
                <p>{selectedViolation.reported_by}</p>
              </div>
              {selectedViolation.cure_deadline && (
                <div>
                  <p className="text-gray-500">Cure Deadline</p>
                  <p>{formatDate(selectedViolation.cure_deadline)}</p>
                </div>
              )}
              <div>
                <p className="text-gray-500">Prior Violations</p>
                <p>{selectedViolation.prior_violations}</p>
              </div>
            </div>

            {/* Notices Timeline */}
            {selectedViolation.notices_sent.length > 0 && (
              <div className="border-t pt-4">
                <h5 className="font-medium mb-3">Notices Sent</h5>
                <div className="space-y-3">
                  {selectedViolation.notices_sent.map((notice, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5" />
                      <div>
                        <p className="font-medium">{notice.type}</p>
                        <p className="text-xs text-gray-400">{formatDate(notice.sent_date)} by {notice.sent_by}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2 pt-4 border-t">
              {selectedViolation.status === 'open' && (
                <Button className="w-full" onClick={() => setShowNoticeModal(true)}>Send Notice</Button>
              )}
              {selectedViolation.status === 'cure_period' && (
                <>
                  <Button className="w-full">Mark as Resolved</Button>
                  <Button variant="outline" className="w-full">Escalate</Button>
                </>
              )}
              <Button variant="outline" className="w-full">Add Note</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeaseViolationsPage;
