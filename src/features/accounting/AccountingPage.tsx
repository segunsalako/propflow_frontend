// Accounting Module - Main Page
// src/features/accounting/AccountingPage.tsx

import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Account {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
  subtype: string;
  balance: number;
  parent_id?: string;
  is_active: boolean;
}

interface Transaction {
  id: string;
  date: string;
  reference: string;
  description: string;
  entries: Array<{
    account_id: string;
    account_name: string;
    debit: number;
    credit: number;
  }>;
  status: 'pending' | 'posted' | 'void';
  created_by: string;
}

interface BankAccount {
  id: string;
  name: string;
  institution: string;
  account_number: string;
  type: string;
  balance: number;
  last_reconciled: string;
  unreconciled_count: number;
}

export function AccountingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJournalModal, setShowJournalModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Demo data
      setAccounts([
        // Assets
        { id: '1', code: '1000', name: 'Operating Cash', type: 'asset', subtype: 'Cash', balance: 125000, is_active: true },
        { id: '2', code: '1010', name: 'Security Deposit Trust', type: 'asset', subtype: 'Cash', balance: 45000, is_active: true },
        { id: '3', code: '1100', name: 'Accounts Receivable', type: 'asset', subtype: 'Receivable', balance: 8500, is_active: true },
        { id: '4', code: '1200', name: 'Prepaid Insurance', type: 'asset', subtype: 'Prepaid', balance: 12000, is_active: true },
        
        // Liabilities
        { id: '5', code: '2000', name: 'Accounts Payable', type: 'liability', subtype: 'Payable', balance: 15200, is_active: true },
        { id: '6', code: '2100', name: 'Security Deposits Held', type: 'liability', subtype: 'Deposits', balance: 45000, is_active: true },
        { id: '7', code: '2200', name: 'Prepaid Rent', type: 'liability', subtype: 'Deferred Revenue', balance: 4200, is_active: true },
        
        // Income
        { id: '8', code: '4000', name: 'Rental Income', type: 'income', subtype: 'Operating', balance: 89500, is_active: true },
        { id: '9', code: '4100', name: 'Late Fees', type: 'income', subtype: 'Operating', balance: 1200, is_active: true },
        { id: '10', code: '4200', name: 'Application Fees', type: 'income', subtype: 'Operating', balance: 800, is_active: true },
        { id: '11', code: '4300', name: 'Pet Fees', type: 'income', subtype: 'Operating', balance: 2400, is_active: true },
        
        // Expenses
        { id: '12', code: '5000', name: 'Property Management Fee', type: 'expense', subtype: 'Operating', balance: 7160, is_active: true },
        { id: '13', code: '5100', name: 'Repairs & Maintenance', type: 'expense', subtype: 'Operating', balance: 4500, is_active: true },
        { id: '14', code: '5200', name: 'Utilities', type: 'expense', subtype: 'Operating', balance: 3200, is_active: true },
        { id: '15', code: '5300', name: 'Insurance', type: 'expense', subtype: 'Operating', balance: 2800, is_active: true },
        { id: '16', code: '5400', name: 'Property Tax', type: 'expense', subtype: 'Operating', balance: 8500, is_active: true },
      ]);

      setTransactions([
        {
          id: '1',
          date: '2026-01-10',
          reference: 'JE-2026-0042',
          description: 'January Rent Collection - Sunset Apartments',
          entries: [
            { account_id: '1', account_name: 'Operating Cash', debit: 52800, credit: 0 },
            { account_id: '8', account_name: 'Rental Income', debit: 0, credit: 52800 },
          ],
          status: 'posted',
          created_by: 'System',
        },
        {
          id: '2',
          date: '2026-01-08',
          reference: 'JE-2026-0041',
          description: 'Property Insurance Payment',
          entries: [
            { account_id: '15', account_name: 'Insurance', debit: 4200, credit: 0 },
            { account_id: '1', account_name: 'Operating Cash', debit: 0, credit: 4200 },
          ],
          status: 'posted',
          created_by: 'Jane Admin',
        },
        {
          id: '3',
          date: '2026-01-05',
          reference: 'JE-2026-0040',
          description: 'HVAC Repair - Unit 305',
          entries: [
            { account_id: '13', account_name: 'Repairs & Maintenance', debit: 1850, credit: 0 },
            { account_id: '5', account_name: 'Accounts Payable', debit: 0, credit: 1850 },
          ],
          status: 'posted',
          created_by: 'Jane Admin',
        },
      ]);

      setBankAccounts([
        { id: '1', name: 'Operating Account', institution: 'Chase Bank', account_number: '****4521', type: 'checking', balance: 125000, last_reconciled: '2025-12-31', unreconciled_count: 15 },
        { id: '2', name: 'Security Deposit Trust', institution: 'Chase Bank', account_number: '****8832', type: 'savings', balance: 45000, last_reconciled: '2025-12-31', unreconciled_count: 3 },
        { id: '3', name: 'Reserve Fund', institution: 'Wells Fargo', account_number: '****2210', type: 'savings', balance: 75000, last_reconciled: '2025-12-15', unreconciled_count: 0 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getAccountsByType = (type: Account['type']) => accounts.filter(a => a.type === type);
  
  const getTotalByType = (type: Account['type']) => 
    accounts.filter(a => a.type === type).reduce((sum, a) => sum + a.balance, 0);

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
        title="Accounting"
        description="Financial management and general ledger"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAccountModal(true)}>
              + Add Account
            </Button>
            <Button onClick={() => setShowJournalModal(true)}>
              + Journal Entry
            </Button>
          </div>
        }
      />

      <Tabs value={activeTab} onChange={(v) => { setActiveTab(v); setSearchParams({ tab: v }); }}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="chart">Chart of Accounts</Tab>
          <Tab value="journal">General Ledger</Tab>
          <Tab value="bank">Bank Reconciliation</Tab>
          <Tab value="reports">Financial Reports</Tab>
        </TabList>

        {/* Overview Tab */}
        <TabPanel value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="text-center">
              <p className="text-sm text-gray-500">Total Assets</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(getTotalByType('asset'))}</p>
            </Card>
            <Card className="text-center">
              <p className="text-sm text-gray-500">Total Liabilities</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(getTotalByType('liability'))}</p>
            </Card>
            <Card className="text-center">
              <p className="text-sm text-gray-500">YTD Revenue</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(getTotalByType('income'))}</p>
            </Card>
            <Card className="text-center">
              <p className="text-sm text-gray-500">YTD Expenses</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(getTotalByType('expense'))}</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <Card>
              <CardHeader title="Recent Transactions" action={<Link to="?tab=journal" className="text-sm text-blue-600">View All</Link>} />
              <div className="divide-y">
                {transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{tx.description}</span>
                      <Badge variant={tx.status === 'posted' ? 'success' : 'warning'}>{tx.status}</Badge>
                    </div>
                    <p className="text-sm text-gray-500">{tx.reference} • {formatDate(tx.date)}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Bank Accounts */}
            <Card>
              <CardHeader title="Bank Accounts" action={<Link to="?tab=bank" className="text-sm text-blue-600">Reconcile</Link>} />
              <div className="divide-y">
                {bankAccounts.map((bank) => (
                  <div key={bank.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{bank.name}</p>
                      <p className="text-sm text-gray-500">{bank.institution} {bank.account_number}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(bank.balance)}</p>
                      {bank.unreconciled_count > 0 && (
                        <Badge variant="warning">{bank.unreconciled_count} unreconciled</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quick Income Statement */}
            <Card className="lg:col-span-2">
              <CardHeader title="Income Statement (YTD)" action={<Button variant="outline" size="sm">Export</Button>} />
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h4 className="font-medium text-green-600 mb-2">Revenue</h4>
                  {getAccountsByType('income').map((account) => (
                    <div key={account.id} className="flex justify-between py-1 text-sm">
                      <span>{account.name}</span>
                      <span>{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-2 font-bold border-t mt-2">
                    <span>Total Revenue</span>
                    <span className="text-green-600">{formatCurrency(getTotalByType('income'))}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-red-600 mb-2">Expenses</h4>
                  {getAccountsByType('expense').map((account) => (
                    <div key={account.id} className="flex justify-between py-1 text-sm">
                      <span>{account.name}</span>
                      <span>{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-2 font-bold border-t mt-2">
                    <span>Total Expenses</span>
                    <span className="text-red-600">{formatCurrency(getTotalByType('expense'))}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between items-center">
                <span className="text-lg font-bold">Net Operating Income</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatCurrency(getTotalByType('income') - getTotalByType('expense'))}
                </span>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Chart of Accounts Tab */}
        <TabPanel value="chart">
          <Card>
            <CardHeader 
              title="Chart of Accounts" 
              action={<Button size="sm" onClick={() => setShowAccountModal(true)}>+ Add Account</Button>}
            />
            
            {['asset', 'liability', 'equity', 'income', 'expense'].map((type) => (
              <div key={type} className="mb-6">
                <h3 className="text-lg font-semibold capitalize mb-3 text-gray-700">
                  {type === 'asset' ? '📊 Assets' :
                   type === 'liability' ? '📋 Liabilities' :
                   type === 'equity' ? '💰 Equity' :
                   type === 'income' ? '📈 Income' : '📉 Expenses'}
                </h3>
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-2 w-24">Code</th>
                      <th className="pb-2">Account Name</th>
                      <th className="pb-2">Subtype</th>
                      <th className="pb-2 text-right">Balance</th>
                      <th className="pb-2 w-20">Status</th>
                      <th className="pb-2 w-20"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {getAccountsByType(type as Account['type']).map((account) => (
                      <tr key={account.id} className="hover:bg-gray-50">
                        <td className="py-2 font-mono text-sm">{account.code}</td>
                        <td className="py-2 font-medium">{account.name}</td>
                        <td className="py-2 text-gray-500">{account.subtype}</td>
                        <td className="py-2 text-right font-medium">
                          {formatCurrency(account.balance)}
                        </td>
                        <td className="py-2">
                          <Badge variant={account.is_active ? 'success' : 'gray'}>
                            {account.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="py-2 text-right">
                          <Button variant="ghost" size="sm">Edit</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </Card>
        </TabPanel>

        {/* General Ledger Tab */}
        <TabPanel value="journal">
          <Card>
            <CardHeader 
              title="Journal Entries" 
              action={
                <div className="flex gap-2">
                  <Input placeholder="Search transactions..." className="w-64" />
                  <Button onClick={() => setShowJournalModal(true)}>+ New Entry</Button>
                </div>
              }
            />
            
            <div className="divide-y">
              {transactions.map((tx) => (
                <div key={tx.id} className="py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{tx.reference}</span>
                      <span className="font-medium">{tx.description}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={tx.status === 'posted' ? 'success' : tx.status === 'pending' ? 'warning' : 'gray'}>
                        {tx.status}
                      </Badge>
                      <span className="text-sm text-gray-500">{formatDate(tx.date)}</span>
                    </div>
                  </div>
                  <table className="w-full ml-4">
                    <tbody>
                      {tx.entries.map((entry, i) => (
                        <tr key={i} className="text-sm">
                          <td className="py-1 w-1/2">{entry.account_name}</td>
                          <td className="py-1 text-right w-24">
                            {entry.debit > 0 ? formatCurrency(entry.debit) : ''}
                          </td>
                          <td className="py-1 text-right w-24">
                            {entry.credit > 0 ? formatCurrency(entry.credit) : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-gray-400 mt-2 ml-4">Created by {tx.created_by}</p>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Bank Reconciliation Tab */}
        <TabPanel value="bank">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bank Accounts List */}
            <Card>
              <CardHeader title="Bank Accounts" />
              <div className="space-y-3">
                {bankAccounts.map((bank) => (
                  <div 
                    key={bank.id} 
                    className="p-3 border rounded-lg cursor-pointer hover:border-blue-300"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{bank.name}</span>
                      <span className="font-medium">{formatCurrency(bank.balance)}</span>
                    </div>
                    <p className="text-sm text-gray-500">{bank.institution} {bank.account_number}</p>
                    <div className="flex items-center justify-between mt-2 text-xs">
                      <span className="text-gray-400">Last reconciled: {formatDate(bank.last_reconciled)}</span>
                      {bank.unreconciled_count > 0 && (
                        <Badge variant="warning" size="sm">{bank.unreconciled_count} to review</Badge>
                      )}
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">+ Connect Bank Account</Button>
              </div>
            </Card>

            {/* Reconciliation Workspace */}
            <Card className="lg:col-span-2">
              <CardHeader title="Reconciliation - Operating Account" action={<Badge variant="warning">15 unreconciled</Badge>} />
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Statement Balance</p>
                  <p className="text-xl font-bold">{formatCurrency(125450)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Book Balance</p>
                  <p className="text-xl font-bold">{formatCurrency(125000)}</p>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Unreconciled Transactions</h4>
                <div className="space-y-2">
                  {[
                    { date: '2026-01-10', desc: 'Rent Deposit - Smith', amount: 2100, type: 'deposit' },
                    { date: '2026-01-09', desc: 'Rent Deposit - Johnson', amount: 2200, type: 'deposit' },
                    { date: '2026-01-08', desc: 'Insurance Payment', amount: -4200, type: 'withdrawal' },
                    { date: '2026-01-07', desc: 'Vendor Payment - ABC Plumbing', amount: -350, type: 'withdrawal' },
                  ].map((tx, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                      <input type="checkbox" className="rounded" />
                      <div className="flex-1">
                        <p className="font-medium">{tx.desc}</p>
                        <p className="text-sm text-gray-500">{formatDate(tx.date)}</p>
                      </div>
                      <span className={`font-medium ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline">Import Statement</Button>
                <Button>Reconcile Selected</Button>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Financial Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Income Statement', icon: '📊', desc: 'Revenue and expenses for a period' },
              { name: 'Balance Sheet', icon: '⚖️', desc: 'Assets, liabilities, and equity' },
              { name: 'Cash Flow Statement', icon: '💰', desc: 'Cash inflows and outflows' },
              { name: 'Rent Roll', icon: '📋', desc: 'All leases and rent amounts' },
              { name: 'Trial Balance', icon: '📑', desc: 'All account balances' },
              { name: 'General Ledger', icon: '📖', desc: 'Complete transaction history' },
              { name: 'Accounts Receivable Aging', icon: '⏰', desc: 'Outstanding balances by age' },
              { name: 'Accounts Payable Aging', icon: '📝', desc: 'Vendor balances by age' },
              { name: 'Owner Statement', icon: '👤', desc: 'Property performance for owners' },
              { name: '1099 Report', icon: '📄', desc: 'Vendor payments for tax reporting' },
              { name: 'Security Deposit Report', icon: '🔒', desc: 'All held security deposits' },
              { name: 'Budget vs Actual', icon: '📈', desc: 'Compare budget to actual' },
            ].map((report) => (
              <Card key={report.name} className="cursor-pointer hover:border-blue-300 transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{report.icon}</span>
                  <div>
                    <h4 className="font-medium">{report.name}</h4>
                    <p className="text-sm text-gray-500">{report.desc}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>
      </Tabs>

      {/* Journal Entry Modal */}
      <Modal isOpen={showJournalModal} onClose={() => setShowJournalModal(false)} title="New Journal Entry" size="lg">
        <JournalEntryForm accounts={accounts} onClose={() => setShowJournalModal(false)} />
      </Modal>

      {/* Add Account Modal */}
      <Modal isOpen={showAccountModal} onClose={() => setShowAccountModal(false)} title="Add Account">
        <AccountForm onClose={() => setShowAccountModal(false)} />
      </Modal>
    </div>
  );
}

// Journal Entry Form Component
function JournalEntryForm({ accounts, onClose }: { accounts: Account[]; onClose: () => void }) {
  const [entries, setEntries] = useState([
    { account_id: '', debit: '', credit: '' },
    { account_id: '', debit: '', credit: '' },
  ]);

  const addLine = () => {
    setEntries([...entries, { account_id: '', debit: '', credit: '' }]);
  };

  const totalDebits = entries.reduce((sum, e) => sum + (parseFloat(e.debit) || 0), 0);
  const totalCredits = entries.reduce((sum, e) => sum + (parseFloat(e.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
        <Input label="Reference" placeholder="JE-2026-XXXX" />
      </div>
      <Input label="Description" placeholder="Enter transaction description" />
      
      <div>
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm text-gray-500 border-b">
              <th className="pb-2">Account</th>
              <th className="pb-2 w-28">Debit</th>
              <th className="pb-2 w-28">Credit</th>
              <th className="pb-2 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, i) => (
              <tr key={i}>
                <td className="py-2 pr-2">
                  <Select
                    options={[
                      { value: '', label: 'Select account...' },
                      ...accounts.map(a => ({ value: a.id, label: `${a.code} - ${a.name}` }))
                    ]}
                    value={entry.account_id}
                    onChange={(e) => {
                      const updated = [...entries];
                      updated[i].account_id = e.target.value;
                      setEntries(updated);
                    }}
                  />
                </td>
                <td className="py-2 pr-2">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={entry.debit}
                    onChange={(e) => {
                      const updated = [...entries];
                      updated[i].debit = e.target.value;
                      updated[i].credit = '';
                      setEntries(updated);
                    }}
                  />
                </td>
                <td className="py-2 pr-2">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={entry.credit}
                    onChange={(e) => {
                      const updated = [...entries];
                      updated[i].credit = e.target.value;
                      updated[i].debit = '';
                      setEntries(updated);
                    }}
                  />
                </td>
                <td className="py-2">
                  {entries.length > 2 && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setEntries(entries.filter((_, idx) => idx !== i))}
                    >
                      ✕
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t font-medium">
              <td className="pt-2">Totals</td>
              <td className="pt-2">{formatCurrency(totalDebits)}</td>
              <td className="pt-2">{formatCurrency(totalCredits)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
        <Button variant="outline" size="sm" onClick={addLine} className="mt-2">+ Add Line</Button>
      </div>

      {!isBalanced && totalDebits > 0 && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          ⚠️ Entry is not balanced. Difference: {formatCurrency(Math.abs(totalDebits - totalCredits))}
        </div>
      )}

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button disabled={!isBalanced || totalDebits === 0}>Post Entry</Button>
      </ModalFooter>
    </div>
  );
}

// Account Form Component
function AccountForm({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Account Code" placeholder="e.g., 5500" />
        <Select
          label="Account Type"
          options={[
            { value: 'asset', label: 'Asset' },
            { value: 'liability', label: 'Liability' },
            { value: 'equity', label: 'Equity' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expense' },
          ]}
        />
      </div>
      <Input label="Account Name" placeholder="Enter account name" />
      <Input label="Subtype" placeholder="e.g., Operating, Non-Operating" />
      <div>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="rounded" defaultChecked />
          <span className="text-sm">Active</span>
        </label>
      </div>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button>Create Account</Button>
      </ModalFooter>
    </div>
  );
}

export default AccountingPage;
