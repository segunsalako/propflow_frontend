// Owner Statements
// src/features/statements/OwnerStatementsPage.tsx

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

interface OwnerStatement {
  id: string;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  period_start: string;
  period_end: string;
  properties: Array<{
    id: string;
    name: string;
    units: number;
    income: number;
    expenses: number;
    noi: number;
  }>;
  total_income: number;
  total_expenses: number;
  management_fee: number;
  net_to_owner: number;
  status: 'draft' | 'pending_approval' | 'approved' | 'sent' | 'paid';
  created_date: string;
  sent_date?: string;
  payment_date?: string;
  payment_method?: 'ach' | 'check' | 'wire';
}

interface StatementLineItem {
  id: string;
  date: string;
  description: string;
  property: string;
  unit?: string;
  category: 'income' | 'expense' | 'fee';
  amount: number;
  reference?: string;
}

export function OwnerStatementsPage() {
  const [activeTab, setActiveTab] = useState('statements');
  const [statements, setStatements] = useState<OwnerStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [selectedStatement, setSelectedStatement] = useState<OwnerStatement | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('2025-12');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setStatements([
        {
          id: '1',
          owner_id: '1',
          owner_name: 'Robert Johnson',
          owner_email: 'robert.j@email.com',
          period_start: '2025-12-01',
          period_end: '2025-12-31',
          properties: [
            { id: '1', name: 'Sunset Apartments', units: 24, income: 74400, expenses: 18500, noi: 55900 },
            { id: '2', name: 'Parkview Residences', units: 12, income: 33600, expenses: 8200, noi: 25400 },
          ],
          total_income: 108000,
          total_expenses: 26700,
          management_fee: 8100,
          net_to_owner: 73200,
          status: 'sent',
          created_date: '2026-01-05',
          sent_date: '2026-01-05',
        },
        {
          id: '2',
          owner_id: '2',
          owner_name: 'Sarah Williams',
          owner_email: 'sarah.w@email.com',
          period_start: '2025-12-01',
          period_end: '2025-12-31',
          properties: [
            { id: '3', name: 'Downtown Lofts', units: 8, income: 35200, expenses: 9100, noi: 26100 },
          ],
          total_income: 35200,
          total_expenses: 9100,
          management_fee: 2640,
          net_to_owner: 23460,
          status: 'paid',
          created_date: '2026-01-05',
          sent_date: '2026-01-05',
          payment_date: '2026-01-10',
          payment_method: 'ach',
        },
        {
          id: '3',
          owner_id: '1',
          owner_name: 'Robert Johnson',
          owner_email: 'robert.j@email.com',
          period_start: '2026-01-01',
          period_end: '2026-01-31',
          properties: [
            { id: '1', name: 'Sunset Apartments', units: 24, income: 75500, expenses: 12300, noi: 63200 },
            { id: '2', name: 'Parkview Residences', units: 12, income: 34200, expenses: 6800, noi: 27400 },
          ],
          total_income: 109700,
          total_expenses: 19100,
          management_fee: 8227.50,
          net_to_owner: 82372.50,
          status: 'draft',
          created_date: '2026-01-12',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: OwnerStatement['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray'; label: string }> = {
      draft: { variant: 'gray', label: 'Draft' },
      pending_approval: { variant: 'warning', label: 'Pending Approval' },
      approved: { variant: 'info', label: 'Approved' },
      sent: { variant: 'info', label: 'Sent' },
      paid: { variant: 'success', label: 'Paid' },
    };
    return config[status];
  };

  const draftStatements = statements.filter(s => s.status === 'draft').length;
  const pendingPayment = statements.filter(s => s.status === 'sent').length;
  const totalOwed = statements.filter(s => s.status === 'sent').reduce((sum, s) => sum + s.net_to_owner, 0);

  // Sample line items for statement detail
  const sampleLineItems: StatementLineItem[] = [
    { id: '1', date: '2025-12-01', description: 'Rent - Unit 101', property: 'Sunset Apartments', unit: '101', category: 'income', amount: 3100 },
    { id: '2', date: '2025-12-01', description: 'Rent - Unit 102', property: 'Sunset Apartments', unit: '102', category: 'income', amount: 3200 },
    { id: '3', date: '2025-12-01', description: 'Rent - Unit 103', property: 'Sunset Apartments', unit: '103', category: 'income', amount: 3000 },
    { id: '4', date: '2025-12-05', description: 'Plumbing Repair - Unit 102', property: 'Sunset Apartments', unit: '102', category: 'expense', amount: -250, reference: 'WO-1001' },
    { id: '5', date: '2025-12-10', description: 'Landscaping Service', property: 'Sunset Apartments', category: 'expense', amount: -450 },
    { id: '6', date: '2025-12-15', description: 'Property Tax (Monthly)', property: 'Sunset Apartments', category: 'expense', amount: -1250 },
    { id: '7', date: '2025-12-31', description: 'Management Fee (7.5%)', property: 'Sunset Apartments', category: 'fee', amount: -5580 },
  ];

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
        title="Owner Statements"
        description="Generate and manage monthly owner statements"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">📧 Send All Pending</Button>
            <Button onClick={() => setShowGenerateModal(true)}>
              + Generate Statements
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Draft Statements</p>
          <p className="text-2xl font-bold text-gray-600">{draftStatements}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Payment</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingPayment}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Owed to Owners</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalOwed)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Paid This Month</p>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(statements.filter(s => s.status === 'paid').reduce((sum, s) => sum + s.net_to_owner, 0))}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="statements">Statements</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        {/* Statements Tab */}
        <TabPanel value="statements">
          <Card>
            <CardHeader 
              title="Owner Statements"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: '2026-01', label: 'January 2026' },
                      { value: '2025-12', label: 'December 2025' },
                      { value: '2025-11', label: 'November 2025' },
                    ]}
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'draft', label: 'Draft' },
                      { value: 'sent', label: 'Sent' },
                      { value: 'paid', label: 'Paid' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Owner</TableHeader>
                  <TableHeader>Period</TableHeader>
                  <TableHeader>Properties</TableHeader>
                  <TableHeader>Total Income</TableHeader>
                  <TableHeader>Expenses</TableHeader>
                  <TableHeader>Mgmt Fee</TableHeader>
                  <TableHeader>Net to Owner</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {statements.map((statement) => {
                  const statusConfig = getStatusBadge(statement.status);
                  return (
                    <TableRow key={statement.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{statement.owner_name}</p>
                          <p className="text-sm text-gray-500">{statement.owner_email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatDate(statement.period_start)} - {formatDate(statement.period_end)}
                      </TableCell>
                      <TableCell>
                        <div>
                          {statement.properties.map((p, i) => (
                            <p key={i} className="text-sm">{p.name}</p>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-green-600">{formatCurrency(statement.total_income)}</TableCell>
                      <TableCell className="text-red-600">({formatCurrency(statement.total_expenses)})</TableCell>
                      <TableCell className="text-gray-500">({formatCurrency(statement.management_fee)})</TableCell>
                      <TableCell className="font-bold">{formatCurrency(statement.net_to_owner)}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        {statement.payment_date && (
                          <p className="text-xs text-gray-500 mt-1">Paid {formatDate(statement.payment_date)}</p>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {statement.status === 'draft' && (
                            <>
                              <Button variant="outline" size="sm">Approve</Button>
                              <Button variant="ghost" size="sm">Edit</Button>
                            </>
                          )}
                          {statement.status === 'approved' && (
                            <Button variant="outline" size="sm">Send</Button>
                          )}
                          {statement.status === 'sent' && (
                            <Button variant="outline" size="sm">Mark Paid</Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setSelectedStatement(statement);
                              setShowStatementModal(true);
                            }}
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

        {/* Templates Tab */}
        <TabPanel value="templates">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Statement Template" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold">Monthly Owner Statement</h3>
                  <p className="text-gray-500">[Company Name]</p>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Owner:</span>
                    <span>[Owner Name]</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Period:</span>
                    <span>[Statement Period]</span>
                  </div>
                  <div className="mt-4">
                    <p className="font-medium">Income Summary</p>
                    <p className="text-gray-500 text-xs">Itemized rent and other income...</p>
                  </div>
                  <div className="mt-4">
                    <p className="font-medium">Expense Summary</p>
                    <p className="text-gray-500 text-xs">Itemized expenses by category...</p>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between font-bold">
                      <span>Net to Owner:</span>
                      <span>[Amount]</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Email Template" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <div className="space-y-4">
                <Input label="Subject" defaultValue="Your Monthly Owner Statement - [Month Year]" />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Body</label>
                  <textarea 
                    className="w-full p-3 border rounded-lg text-sm" 
                    rows={8}
                    defaultValue={`Dear [Owner Name],

Please find attached your monthly owner statement for [Period].

Summary:
- Total Income: [Income]
- Total Expenses: [Expenses]
- Management Fee: [Fee]
- Net to Owner: [Net]

Your distribution will be processed within [X] business days.

Best regards,
[Company Name]`}
                  />
                </div>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Settings Tab */}
        <TabPanel value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Statement Settings" />
              <div className="space-y-4">
                <Select
                  label="Statement Frequency"
                  options={[
                    { value: 'monthly', label: 'Monthly' },
                    { value: 'quarterly', label: 'Quarterly' },
                  ]}
                />
                <Input label="Default Management Fee (%)" type="number" defaultValue="7.5" />
                <Input label="Statement Generation Day" type="number" defaultValue="5" placeholder="Day of month" />
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Auto-generate statements</span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm">Auto-send after approval</span>
                  </label>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Payment Settings" />
              <div className="space-y-4">
                <Select
                  label="Default Payment Method"
                  options={[
                    { value: 'ach', label: 'ACH Transfer' },
                    { value: 'check', label: 'Check' },
                    { value: 'wire', label: 'Wire Transfer' },
                  ]}
                />
                <Input label="Days to Process Payment" type="number" defaultValue="5" />
                <div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Hold minimum reserve</span>
                  </label>
                </div>
                <Input label="Reserve Amount" type="number" placeholder="$" />
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Generate Statements Modal */}
      <Modal 
        isOpen={showGenerateModal} 
        onClose={() => setShowGenerateModal(false)}
        title="Generate Owner Statements"
      >
        <div className="space-y-4">
          <Select
            label="Statement Period *"
            options={[
              { value: '2026-01', label: 'January 2026' },
              { value: '2025-12', label: 'December 2025' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Owners</label>
            <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-2">
              {['Robert Johnson', 'Sarah Williams', 'Michael Chen'].map((owner) => (
                <label key={owner} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="text-sm">{owner}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
            <p className="font-medium">Preview</p>
            <p>3 statements will be generated for January 2026</p>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowGenerateModal(false)}>Cancel</Button>
            <Button>Generate Statements</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Statement Detail Modal */}
      <Modal 
        isOpen={showStatementModal} 
        onClose={() => { setShowStatementModal(false); setSelectedStatement(null); }}
        title="Owner Statement Detail"
        size="lg"
      >
        {selectedStatement && (
          <div className="space-y-4">
            {/* Header */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Owner</p>
                  <p className="font-medium">{selectedStatement.owner_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Period</p>
                  <p className="font-medium">
                    {formatDate(selectedStatement.period_start)} - {formatDate(selectedStatement.period_end)}
                  </p>
                </div>
              </div>
            </div>

            {/* Property Summary */}
            <div>
              <h4 className="font-medium mb-2">Property Summary</h4>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Property</TableHeader>
                    <TableHeader>Units</TableHeader>
                    <TableHeader>Income</TableHeader>
                    <TableHeader>Expenses</TableHeader>
                    <TableHeader>NOI</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedStatement.properties.map((prop) => (
                    <TableRow key={prop.id}>
                      <TableCell className="font-medium">{prop.name}</TableCell>
                      <TableCell>{prop.units}</TableCell>
                      <TableCell className="text-green-600">{formatCurrency(prop.income)}</TableCell>
                      <TableCell className="text-red-600">({formatCurrency(prop.expenses)})</TableCell>
                      <TableCell className="font-medium">{formatCurrency(prop.noi)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Line Items */}
            <div>
              <h4 className="font-medium mb-2">Transaction Detail</h4>
              <div className="max-h-48 overflow-y-auto border rounded-lg">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>Date</TableHeader>
                      <TableHeader>Description</TableHeader>
                      <TableHeader>Property</TableHeader>
                      <TableHeader>Amount</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sampleLineItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{formatDate(item.date)}</TableCell>
                        <TableCell>{item.description}</TableCell>
                        <TableCell>{item.property}</TableCell>
                        <TableCell className={item.amount >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {item.amount >= 0 ? formatCurrency(item.amount) : `(${formatCurrency(Math.abs(item.amount))})`}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Summary */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Income:</span>
                  <span className="text-green-600">{formatCurrency(selectedStatement.total_income)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Expenses:</span>
                  <span className="text-red-600">({formatCurrency(selectedStatement.total_expenses)})</span>
                </div>
                <div className="flex justify-between">
                  <span>Management Fee:</span>
                  <span className="text-gray-600">({formatCurrency(selectedStatement.management_fee)})</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Net to Owner:</span>
                  <span>{formatCurrency(selectedStatement.net_to_owner)}</span>
                </div>
              </div>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowStatementModal(false); setSelectedStatement(null); }}>
                Close
              </Button>
              <Button variant="outline">Download PDF</Button>
              {selectedStatement.status === 'draft' && <Button>Approve & Send</Button>}
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default OwnerStatementsPage;
