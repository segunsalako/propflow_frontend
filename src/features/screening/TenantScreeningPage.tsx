// Tenant Screening Integration
// src/features/screening/TenantScreeningPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { Avatar } from '../../components/ui/Avatar';
import { formatCurrency, formatDate } from '../../lib/utils';

interface ScreeningReport {
  id: string;
  applicant_name: string;
  applicant_email: string;
  application_id: string;
  property: string;
  unit: string;
  status: 'pending' | 'processing' | 'completed' | 'expired';
  created_at: string;
  completed_at?: string;
  reports: {
    credit?: CreditReport;
    criminal?: CriminalReport;
    eviction?: EvictionReport;
    income?: IncomeVerification;
  };
  recommendation: 'approve' | 'conditional' | 'decline' | 'pending';
  recommendation_score: number;
}

interface CreditReport {
  score: number;
  score_range: string;
  rating: 'excellent' | 'good' | 'fair' | 'poor';
  accounts: number;
  delinquencies: number;
  collections: number;
  bankruptcies: number;
  public_records: number;
  inquiries_12m: number;
  oldest_account: string;
  total_debt: number;
  debt_to_income: number;
}

interface CriminalReport {
  status: 'clear' | 'records_found';
  felonies: number;
  misdemeanors: number;
  sex_offender: boolean;
  records: Array<{
    type: string;
    date: string;
    description: string;
    disposition: string;
  }>;
}

interface EvictionReport {
  status: 'clear' | 'records_found';
  eviction_count: number;
  records: Array<{
    date: string;
    court: string;
    outcome: string;
    amount?: number;
  }>;
}

interface IncomeVerification {
  status: 'verified' | 'pending' | 'failed';
  employer: string;
  position: string;
  start_date: string;
  annual_income: number;
  monthly_income: number;
  income_to_rent_ratio: number;
}

export function TenantScreeningPage() {
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState<ScreeningReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ScreeningReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setReports([
        {
          id: '1',
          applicant_name: 'Sarah Johnson',
          applicant_email: 'sarah@email.com',
          application_id: 'APP-2026-0001',
          property: 'Sunset Apartments',
          unit: '203',
          status: 'completed',
          created_at: '2026-01-10',
          completed_at: '2026-01-11',
          reports: {
            credit: {
              score: 720,
              score_range: '300-850',
              rating: 'good',
              accounts: 8,
              delinquencies: 0,
              collections: 0,
              bankruptcies: 0,
              public_records: 0,
              inquiries_12m: 2,
              oldest_account: '2018-05',
              total_debt: 45000,
              debt_to_income: 28,
            },
            criminal: {
              status: 'clear',
              felonies: 0,
              misdemeanors: 0,
              sex_offender: false,
              records: [],
            },
            eviction: {
              status: 'clear',
              eviction_count: 0,
              records: [],
            },
            income: {
              status: 'verified',
              employer: 'Tech Corp Inc.',
              position: 'Software Engineer',
              start_date: '2021-03-15',
              annual_income: 125000,
              monthly_income: 10417,
              income_to_rent_ratio: 3.36,
            },
          },
          recommendation: 'approve',
          recommendation_score: 92,
        },
        {
          id: '2',
          applicant_name: 'Michael Brown',
          applicant_email: 'michael@email.com',
          application_id: 'APP-2026-0002',
          property: 'Parkview Residences',
          unit: '105',
          status: 'completed',
          created_at: '2026-01-08',
          completed_at: '2026-01-09',
          reports: {
            credit: {
              score: 580,
              score_range: '300-850',
              rating: 'poor',
              accounts: 5,
              delinquencies: 3,
              collections: 2,
              bankruptcies: 0,
              public_records: 0,
              inquiries_12m: 8,
              oldest_account: '2020-01',
              total_debt: 28000,
              debt_to_income: 45,
            },
            criminal: {
              status: 'clear',
              felonies: 0,
              misdemeanors: 0,
              sex_offender: false,
              records: [],
            },
            eviction: {
              status: 'records_found',
              eviction_count: 1,
              records: [
                { date: '2023-06', court: 'San Francisco County', outcome: 'Judgment for plaintiff', amount: 4500 },
              ],
            },
            income: {
              status: 'verified',
              employer: 'Retail Store LLC',
              position: 'Store Manager',
              start_date: '2024-01-10',
              annual_income: 52000,
              monthly_income: 4333,
              income_to_rent_ratio: 1.97,
            },
          },
          recommendation: 'decline',
          recommendation_score: 38,
        },
        {
          id: '3',
          applicant_name: 'Emily Chen',
          applicant_email: 'emily@email.com',
          application_id: 'APP-2026-0003',
          property: 'Downtown Lofts',
          unit: '401',
          status: 'processing',
          created_at: '2026-01-12',
          reports: {},
          recommendation: 'pending',
          recommendation_score: 0,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getCreditRatingColor = (rating: string) => {
    const colors: Record<string, string> = {
      excellent: 'bg-green-100 text-green-700',
      good: 'bg-blue-100 text-blue-700',
      fair: 'bg-yellow-100 text-yellow-700',
      poor: 'bg-red-100 text-red-700',
    };
    return colors[rating] || 'bg-gray-100 text-gray-700';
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
        title="Tenant Screening"
        description="Background checks, credit reports, and income verification"
        actions={
          <Button onClick={() => setShowRequestModal(true)}>
            + Request Screening
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Screenings</p>
          <p className="text-2xl font-bold text-yellow-600">
            {reports.filter(r => r.status === 'pending' || r.status === 'processing').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Completed (30d)</p>
          <p className="text-2xl font-bold text-green-600">
            {reports.filter(r => r.status === 'completed').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Approval Rate</p>
          <p className="text-2xl font-bold">75%</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg. Turnaround</p>
          <p className="text-2xl font-bold">24h</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="reports">Screening Reports</Tab>
          <Tab value="criteria">Approval Criteria</Tab>
          <Tab value="providers">Screening Providers</Tab>
        </TabList>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Reports List */}
            <Card className="lg:col-span-1">
              <CardHeader 
                title="Recent Screenings"
                action={
                  <Select
                    options={[
                      { value: 'all', label: 'All' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'completed', label: 'Completed' },
                    ]}
                    className="w-28"
                  />
                }
              />
              <div className="divide-y">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => setSelectedReport(report)}
                    className={`p-3 cursor-pointer hover:bg-gray-50 ${
                      selectedReport?.id === report.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{report.applicant_name}</span>
                      {report.status === 'completed' && (
                        <span className={`text-lg font-bold ${getScoreColor(report.recommendation_score)}`}>
                          {report.recommendation_score}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {report.property} • Unit {report.unit}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={
                        report.status === 'completed' ? 'success' :
                        report.status === 'processing' ? 'warning' : 'info'
                      } size="sm">
                        {report.status}
                      </Badge>
                      {report.recommendation !== 'pending' && (
                        <Badge variant={
                          report.recommendation === 'approve' ? 'success' :
                          report.recommendation === 'conditional' ? 'warning' : 'danger'
                        } size="sm">
                          {report.recommendation}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Report Details */}
            <Card className="lg:col-span-2">
              {selectedReport ? (
                <ScreeningReportDetail report={selectedReport} />
              ) : (
                <div className="flex items-center justify-center h-96 text-gray-400">
                  Select a screening report to view details
                </div>
              )}
            </Card>
          </div>
        </TabPanel>

        {/* Criteria Tab */}
        <TabPanel value="criteria">
          <Card>
            <CardHeader title="Approval Criteria" action={<Button size="sm">Edit Criteria</Button>} />
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-4">📊 Credit Requirements</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Minimum Credit Score</span>
                      <span className="font-medium">620</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Collections Accounts</span>
                      <span className="font-medium">2</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Bankruptcies (7 years)</span>
                      <span className="font-medium">0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Debt-to-Income Ratio</span>
                      <span className="font-medium">45%</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-4">💰 Income Requirements</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Min Income-to-Rent Ratio</span>
                      <span className="font-medium">2.5x</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Employment Verification</span>
                      <span className="font-medium">Required</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Min Employment Length</span>
                      <span className="font-medium">6 months</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-4">⚖️ Criminal Background</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Felony Lookback Period</span>
                      <span className="font-medium">7 years</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sex Offender Registry</span>
                      <span className="font-medium">Disqualifying</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Drug Offenses</span>
                      <span className="font-medium">Case-by-case</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-4">🏠 Rental History</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Eviction Lookback</span>
                      <span className="font-medium">7 years</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Evictions</span>
                      <span className="font-medium">0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Landlord References</span>
                      <span className="font-medium">2 required</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabPanel>

        {/* Providers Tab */}
        <TabPanel value="providers">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'TransUnion SmartMove', type: 'Credit & Background', status: 'connected', cost: '$35/report' },
              { name: 'Experian RentBureau', type: 'Rental History', status: 'connected', cost: '$15/report' },
              { name: 'Plaid', type: 'Income Verification', status: 'connected', cost: '$5/verification' },
            ].map((provider) => (
              <Card key={provider.name}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">🔒</span>
                  </div>
                  <div>
                    <h4 className="font-medium">{provider.name}</h4>
                    <p className="text-sm text-gray-500">{provider.type}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="success">{provider.status}</Badge>
                  <span className="text-sm text-gray-500">{provider.cost}</span>
                </div>
                <Button variant="outline" className="w-full">Configure</Button>
              </Card>
            ))}
          </div>
        </TabPanel>
      </Tabs>

      {/* Request Screening Modal */}
      <Modal 
        isOpen={showRequestModal} 
        onClose={() => setShowRequestModal(false)}
        title="Request Tenant Screening"
      >
        <div className="space-y-4">
          <Input label="Applicant Name *" placeholder="Full legal name" />
          <Input label="Email *" type="email" placeholder="applicant@email.com" />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Property *"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
            <Select
              label="Unit *"
              options={[
                { value: '', label: 'Select unit...' },
                { value: '1', label: 'Unit 203' },
                { value: '2', label: 'Unit 105' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Reports to Include</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span>Credit Report ($25)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span>Criminal Background ($15)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span>Eviction History ($10)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span>Income Verification ($5)</span>
              </label>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex justify-between">
              <span>Total Cost:</span>
              <span className="font-bold">$50.00</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Billed to applicant or property account</p>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowRequestModal(false)}>Cancel</Button>
            <Button>Send Screening Request</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

function ScreeningReportDetail({ report }: { report: ScreeningReport }) {
  const getScoreGauge = (score: number) => {
    const percentage = (score / 100) * 100;
    const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';
    return (
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="64" cy="64" r="56" stroke="#E5E7EB" strokeWidth="12" fill="none" />
          <circle 
            cx="64" cy="64" r="56" 
            stroke={color} 
            strokeWidth="12" 
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${percentage * 3.52} 352`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold">{score}</span>
          <span className="text-xs text-gray-500">Score</span>
        </div>
      </div>
    );
  };

  if (report.status !== 'completed') {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
        <h3 className="font-medium mb-2">Screening in Progress</h3>
        <p className="text-gray-500">We're gathering background information. This usually takes 1-2 hours.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Avatar name={report.applicant_name} size="lg" />
          <div>
            <h3 className="text-xl font-bold">{report.applicant_name}</h3>
            <p className="text-gray-500">{report.property} • Unit {report.unit}</p>
          </div>
        </div>
        {getScoreGauge(report.recommendation_score)}
      </div>

      {/* Recommendation */}
      <div className={`p-4 rounded-lg mb-6 ${
        report.recommendation === 'approve' ? 'bg-green-50 border border-green-200' :
        report.recommendation === 'conditional' ? 'bg-yellow-50 border border-yellow-200' :
        'bg-red-50 border border-red-200'
      }`}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">
            {report.recommendation === 'approve' ? '✅' : report.recommendation === 'conditional' ? '⚠️' : '❌'}
          </span>
          <div>
            <p className="font-medium">
              {report.recommendation === 'approve' ? 'Recommended for Approval' :
               report.recommendation === 'conditional' ? 'Conditional Approval' :
               'Not Recommended'}
            </p>
            <p className="text-sm opacity-75">
              {report.recommendation === 'approve' ? 'Applicant meets all screening criteria' :
               report.recommendation === 'conditional' ? 'Consider additional deposit or guarantor' :
               'Significant risk factors identified'}
            </p>
          </div>
        </div>
      </div>

      {/* Report Sections */}
      <div className="space-y-4">
        {/* Credit Report */}
        {report.reports.credit && (
          <div className="border rounded-lg p-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              📊 Credit Report
              <Badge className={
                report.reports.credit.rating === 'excellent' ? 'bg-green-100 text-green-700' :
                report.reports.credit.rating === 'good' ? 'bg-blue-100 text-blue-700' :
                report.reports.credit.rating === 'fair' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }>
                {report.reports.credit.score} - {report.reports.credit.rating}
              </Badge>
            </h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><span className="text-gray-500">Accounts:</span> {report.reports.credit.accounts}</div>
              <div><span className="text-gray-500">Delinquencies:</span> {report.reports.credit.delinquencies}</div>
              <div><span className="text-gray-500">Collections:</span> {report.reports.credit.collections}</div>
              <div><span className="text-gray-500">Bankruptcies:</span> {report.reports.credit.bankruptcies}</div>
              <div><span className="text-gray-500">DTI Ratio:</span> {report.reports.credit.debt_to_income}%</div>
              <div><span className="text-gray-500">Total Debt:</span> {formatCurrency(report.reports.credit.total_debt)}</div>
            </div>
          </div>
        )}

        {/* Criminal Report */}
        {report.reports.criminal && (
          <div className="border rounded-lg p-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              ⚖️ Criminal Background
              <Badge variant={report.reports.criminal.status === 'clear' ? 'success' : 'warning'}>
                {report.reports.criminal.status === 'clear' ? 'Clear' : 'Records Found'}
              </Badge>
            </h4>
            {report.reports.criminal.status === 'clear' ? (
              <p className="text-sm text-green-600">No criminal records found</p>
            ) : (
              <div className="text-sm">
                <p>Felonies: {report.reports.criminal.felonies}</p>
                <p>Misdemeanors: {report.reports.criminal.misdemeanors}</p>
              </div>
            )}
          </div>
        )}

        {/* Eviction Report */}
        {report.reports.eviction && (
          <div className="border rounded-lg p-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              🏠 Eviction History
              <Badge variant={report.reports.eviction.status === 'clear' ? 'success' : 'danger'}>
                {report.reports.eviction.status === 'clear' ? 'Clear' : `${report.reports.eviction.eviction_count} Found`}
              </Badge>
            </h4>
            {report.reports.eviction.records.length > 0 ? (
              <div className="space-y-2">
                {report.reports.eviction.records.map((record, i) => (
                  <div key={i} className="text-sm p-2 bg-red-50 rounded">
                    <p><strong>{record.date}</strong> - {record.court}</p>
                    <p>Outcome: {record.outcome}</p>
                    {record.amount && <p>Amount: {formatCurrency(record.amount)}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-green-600">No eviction records found</p>
            )}
          </div>
        )}

        {/* Income Verification */}
        {report.reports.income && (
          <div className="border rounded-lg p-4">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              💰 Income Verification
              <Badge variant={report.reports.income.status === 'verified' ? 'success' : 'warning'}>
                {report.reports.income.status}
              </Badge>
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Employer:</span> {report.reports.income.employer}</div>
              <div><span className="text-gray-500">Position:</span> {report.reports.income.position}</div>
              <div><span className="text-gray-500">Annual Income:</span> {formatCurrency(report.reports.income.annual_income)}</div>
              <div><span className="text-gray-500">Income-to-Rent:</span> {report.reports.income.income_to_rent_ratio.toFixed(2)}x</div>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-6 pt-6 border-t">
        <Button variant="outline" className="flex-1">Download PDF</Button>
        <Button variant="outline" className="flex-1">Share Report</Button>
        {report.recommendation === 'approve' && (
          <Button className="flex-1">Approve & Create Lease</Button>
        )}
      </div>
    </div>
  );
}

export default TenantScreeningPage;
