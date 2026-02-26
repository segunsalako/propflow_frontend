// 1099 Tax Forms Management
// src/features/tax/TaxFormsPage.tsx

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

interface TaxRecipient {
  id: string;
  type: 'vendor' | 'owner' | 'contractor';
  name: string;
  company_name?: string;
  tax_id_type: 'ssn' | 'ein';
  tax_id_last4: string;
  has_w9: boolean;
  w9_date?: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  total_payments: number;
  requires_1099: boolean;
  form_status: 'not_required' | 'pending' | 'generated' | 'sent' | 'filed';
  filing_year: number;
}

interface TaxPayment {
  id: string;
  recipient_id: string;
  recipient_name: string;
  date: string;
  description: string;
  property_name?: string;
  amount: number;
  box_type: 'box1_rent' | 'box7_nec' | 'box6_medical' | 'other';
  check_number?: string;
  excluded: boolean;
  exclusion_reason?: string;
}

export function TaxFormsPage() {
  const [activeTab, setActiveTab] = useState('recipients');
  const [recipients, setRecipients] = useState<TaxRecipient[]>([]);
  const [payments, setPayments] = useState<TaxPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2025');
  const [showW9Modal, setShowW9Modal] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<TaxRecipient | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedYear]);

  const loadData = async () => {
    try {
      setRecipients([
        {
          id: '1',
          type: 'vendor',
          name: 'Mike\'s Plumbing',
          company_name: 'Mike\'s Plumbing LLC',
          tax_id_type: 'ein',
          tax_id_last4: '5678',
          has_w9: true,
          w9_date: '2025-01-15',
          address: '123 Main St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94102',
          total_payments: 8500,
          requires_1099: true,
          form_status: 'generated',
          filing_year: 2025,
        },
        {
          id: '2',
          type: 'vendor',
          name: 'ABC Landscaping',
          company_name: 'ABC Landscaping Inc',
          tax_id_type: 'ein',
          tax_id_last4: '1234',
          has_w9: true,
          w9_date: '2024-06-01',
          address: '456 Oak Ave',
          city: 'Oakland',
          state: 'CA',
          zip: '94612',
          total_payments: 12400,
          requires_1099: true,
          form_status: 'pending',
          filing_year: 2025,
        },
        {
          id: '3',
          type: 'owner',
          name: 'Robert Johnson',
          tax_id_type: 'ssn',
          tax_id_last4: '9876',
          has_w9: true,
          w9_date: '2024-01-01',
          address: '789 Elm St',
          city: 'Berkeley',
          state: 'CA',
          zip: '94704',
          total_payments: 73200,
          requires_1099: true,
          form_status: 'sent',
          filing_year: 2025,
        },
        {
          id: '4',
          type: 'vendor',
          name: 'Quick Electric',
          company_name: 'Quick Electric Services',
          tax_id_type: 'ein',
          tax_id_last4: '4321',
          has_w9: false,
          address: '321 Pine Rd',
          city: 'San Francisco',
          state: 'CA',
          zip: '94110',
          total_payments: 3200,
          requires_1099: true,
          form_status: 'pending',
          filing_year: 2025,
        },
        {
          id: '5',
          type: 'contractor',
          name: 'John Handyman',
          tax_id_type: 'ssn',
          tax_id_last4: '5432',
          has_w9: true,
          w9_date: '2025-03-15',
          address: '555 Market St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94103',
          total_payments: 450,
          requires_1099: false,
          form_status: 'not_required',
          filing_year: 2025,
        },
      ]);

      setPayments([
        { id: '1', recipient_id: '1', recipient_name: 'Mike\'s Plumbing', date: '2025-03-15', description: 'Plumbing repairs - Unit 203', property_name: 'Sunset Apartments', amount: 850, box_type: 'box7_nec', check_number: '1234', excluded: false },
        { id: '2', recipient_id: '1', recipient_name: 'Mike\'s Plumbing', date: '2025-06-22', description: 'Water heater replacement', property_name: 'Parkview Residences', amount: 2400, box_type: 'box7_nec', check_number: '1456', excluded: false },
        { id: '3', recipient_id: '2', recipient_name: 'ABC Landscaping', date: '2025-04-01', description: 'Monthly landscaping', property_name: 'Sunset Apartments', amount: 1200, box_type: 'box7_nec', excluded: false },
        { id: '4', recipient_id: '3', recipient_name: 'Robert Johnson', date: '2025-12-31', description: 'Owner distribution - December', amount: 6100, box_type: 'box1_rent', excluded: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: TaxRecipient['form_status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      not_required: { variant: 'gray', label: 'Not Required' },
      pending: { variant: 'warning', label: 'Pending' },
      generated: { variant: 'info', label: 'Generated' },
      sent: { variant: 'success', label: 'Sent' },
      filed: { variant: 'success', label: 'Filed' },
    };
    return config[status];
  };

  const recipientsRequiring1099 = recipients.filter(r => r.requires_1099);
  const missingW9 = recipients.filter(r => r.requires_1099 && !r.has_w9);
  const pendingForms = recipients.filter(r => r.form_status === 'pending').length;
  const totalReportable = recipientsRequiring1099.reduce((sum, r) => sum + r.total_payments, 0);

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
        title="1099 Tax Forms"
        description="Manage W-9s and generate 1099 forms"
        actions={
          <div className="flex gap-2">
            <Select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              options={[
                { value: '2025', label: 'Tax Year 2025' },
                { value: '2024', label: 'Tax Year 2024' },
                { value: '2023', label: 'Tax Year 2023' },
              ]}
              className="w-36"
            />
            <Button variant="outline">📥 Import W-9</Button>
            <Button>Generate 1099s</Button>
          </div>
        }
      />

      {/* Alerts */}
      {missingW9.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-medium text-red-800">{missingW9.length} Recipient(s) Missing W-9</p>
              <p className="text-sm text-red-600">W-9 forms are required before generating 1099s</p>
            </div>
          </div>
          <Button size="sm" variant="outline">Request W-9s</Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Recipients Requiring 1099</p>
          <p className="text-2xl font-bold">{recipientsRequiring1099.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Missing W-9</p>
          <p className="text-2xl font-bold text-red-600">{missingW9.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Forms</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingForms}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Reportable</p>
          <p className="text-2xl font-bold">{formatCurrency(totalReportable)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Filing Deadline</p>
          <p className="text-2xl font-bold">Jan 31</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="recipients">Recipients</Tab>
          <Tab value="payments">Payments</Tab>
          <Tab value="forms">Generated Forms</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        {/* Recipients Tab */}
        <TabPanel value="recipients">
          <Card>
            <CardHeader 
              title="1099 Recipients"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'vendor', label: 'Vendors' },
                      { value: 'owner', label: 'Owners' },
                      { value: 'contractor', label: 'Contractors' },
                    ]}
                    className="w-32"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'missing_w9', label: 'Missing W-9' },
                      { value: 'pending', label: 'Pending' },
                    ]}
                    className="w-36"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Recipient</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Tax ID</TableHeader>
                  <TableHeader>W-9 Status</TableHeader>
                  <TableHeader>Total Payments</TableHeader>
                  <TableHeader>1099 Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {recipients.map((recipient) => {
                  const statusConfig = getStatusBadge(recipient.form_status);
                  return (
                    <TableRow key={recipient.id} className={!recipient.has_w9 && recipient.requires_1099 ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{recipient.name}</p>
                          {recipient.company_name && (
                            <p className="text-sm text-gray-500">{recipient.company_name}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="gray" size="sm">{recipient.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{recipient.tax_id_type.toUpperCase()}</p>
                          <p className="text-sm text-gray-500">***-**-{recipient.tax_id_last4}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {recipient.has_w9 ? (
                          <div>
                            <Badge variant="success" size="sm">On File</Badge>
                            <p className="text-xs text-gray-400 mt-1">{formatDate(recipient.w9_date!)}</p>
                          </div>
                        ) : (
                          <Badge variant="danger" size="sm">Missing</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(recipient.total_payments)}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {!recipient.has_w9 && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedRecipient(recipient);
                                setShowW9Modal(true);
                              }}
                            >
                              Request W-9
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

        {/* Payments Tab */}
        <TabPanel value="payments">
          <Card>
            <CardHeader 
              title="Reportable Payments"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Recipients' },
                      ...recipients.map(r => ({ value: r.id, label: r.name }))
                    ]}
                    className="w-48"
                  />
                  <Button variant="outline" size="sm">Export</Button>
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Recipient</TableHeader>
                  <TableHeader>Description</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Amount</TableHeader>
                  <TableHeader>Box</TableHeader>
                  <TableHeader>Included</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id} className={payment.excluded ? 'bg-gray-50' : ''}>
                    <TableCell>{formatDate(payment.date)}</TableCell>
                    <TableCell className="font-medium">{payment.recipient_name}</TableCell>
                    <TableCell>{payment.description}</TableCell>
                    <TableCell>{payment.property_name || '-'}</TableCell>
                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <Badge variant="gray" size="sm">
                        {payment.box_type === 'box1_rent' ? 'Box 1 - Rent' : 
                         payment.box_type === 'box7_nec' ? 'Box 7 - NEC' : 'Other'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {payment.excluded ? (
                        <span className="text-gray-400">Excluded</span>
                      ) : (
                        <span className="text-green-600">✓</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Forms Tab */}
        <TabPanel value="forms">
          <Card>
            <CardHeader 
              title="Generated 1099 Forms"
              action={
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Download All</Button>
                  <Button size="sm">E-File with IRS</Button>
                </div>
              }
            />
            <div className="space-y-4">
              {recipients.filter(r => r.form_status !== 'not_required' && r.form_status !== 'pending').map((recipient) => (
                <div key={recipient.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📄</span>
                    </div>
                    <div>
                      <p className="font-medium">1099-NEC - {recipient.name}</p>
                      <p className="text-sm text-gray-500">Tax Year {recipient.filing_year} • {formatCurrency(recipient.total_payments)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={getStatusBadge(recipient.form_status).variant}>
                      {getStatusBadge(recipient.form_status).label}
                    </Badge>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm">View</Button>
                      <Button variant="outline" size="sm">Download</Button>
                      {recipient.form_status === 'generated' && (
                        <Button variant="ghost" size="sm">Send</Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Settings Tab */}
        <TabPanel value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="1099 Thresholds" />
              <div className="space-y-4">
                <Input label="1099-NEC Threshold" type="number" defaultValue="600" />
                <Input label="1099-MISC Threshold" type="number" defaultValue="600" />
                <p className="text-sm text-gray-500">
                  Recipients with payments at or above these thresholds will require a 1099.
                </p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Company Information (Payer)" />
              <div className="space-y-4">
                <Input label="Company Name" defaultValue="PropFlow Management LLC" />
                <Input label="EIN" defaultValue="12-3456789" />
                <Input label="Address" defaultValue="100 Main St, Suite 200" />
                <div className="grid grid-cols-3 gap-2">
                  <Input label="City" defaultValue="San Francisco" />
                  <Input label="State" defaultValue="CA" />
                  <Input label="ZIP" defaultValue="94102" />
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Filing Options" />
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">E-file with IRS (FIRE System)</span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">E-file state copies</span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Mail paper copies to recipients</span>
                  </label>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Important Deadlines" />
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <span>1099 to Recipients</span>
                  <span className="font-medium">January 31, 2026</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span>E-File with IRS</span>
                  <span className="font-medium">March 31, 2026</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span>Paper File with IRS</span>
                  <span className="font-medium">February 28, 2026</span>
                </div>
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* W-9 Request Modal */}
      <Modal 
        isOpen={showW9Modal} 
        onClose={() => { setShowW9Modal(false); setSelectedRecipient(null); }}
        title="Request W-9"
      >
        {selectedRecipient && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium">{selectedRecipient.name}</p>
              {selectedRecipient.company_name && (
                <p className="text-sm text-gray-500">{selectedRecipient.company_name}</p>
              )}
              <p className="text-sm text-gray-500">
                Total Payments: {formatCurrency(selectedRecipient.total_payments)}
              </p>
            </div>

            <Input label="Email Address" type="email" placeholder="vendor@example.com" />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea 
                className="w-full p-2 border rounded-lg" 
                rows={4}
                defaultValue={`Hello,

We are preparing our tax filings and need a completed W-9 form from you for our records.

Please complete and return the attached W-9 form at your earliest convenience.

Thank you,
PropFlow Management`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Attach blank W-9 form</span>
              </label>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowW9Modal(false); setSelectedRecipient(null); }}>Cancel</Button>
              <Button>Send Request</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default TaxFormsPage;
