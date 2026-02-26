// Vacancy Loss Tracking
// src/features/vacancy/VacancyTrackingPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate, formatPercent } from '../../lib/utils';

interface VacantUnit {
  id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  unit_type: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  market_rent: number;
  last_rent: number;
  vacancy_start: string;
  days_vacant: number;
  vacancy_reason: 'move_out' | 'eviction' | 'renovation' | 'new_construction' | 'other';
  status: 'make_ready' | 'available' | 'leased_pending' | 'off_market';
  make_ready_status?: 'not_started' | 'in_progress' | 'completed';
  estimated_ready_date?: string;
  marketing_active: boolean;
  leads_count: number;
  showings_count: number;
  applications_count: number;
  vacancy_loss_mtd: number;
  vacancy_loss_ytd: number;
}

interface VacancyMetrics {
  total_units: number;
  vacant_units: number;
  occupancy_rate: number;
  avg_days_vacant: number;
  vacancy_loss_mtd: number;
  vacancy_loss_ytd: number;
  units_in_make_ready: number;
  units_available: number;
  units_leased_pending: number;
}

interface TurnoverHistory {
  id: string;
  property_name: string;
  unit_number: string;
  move_out_date: string;
  move_in_date: string;
  days_vacant: number;
  vacancy_loss: number;
  turn_cost: number;
  previous_rent: number;
  new_rent: number;
  rent_change: number;
}

export function VacancyTrackingPage() {
  const [activeTab, setActiveTab] = useState('current');
  const [vacantUnits, setVacantUnits] = useState<VacantUnit[]>([]);
  const [metrics, setMetrics] = useState<VacancyMetrics | null>(null);
  const [turnoverHistory, setTurnoverHistory] = useState<TurnoverHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('ytd');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setVacantUnits([
        {
          id: '1',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_number: '205',
          unit_type: '2BR/2BA',
          bedrooms: 2,
          bathrooms: 2,
          sqft: 1050,
          market_rent: 3400,
          last_rent: 3200,
          vacancy_start: '2026-01-01',
          days_vacant: 12,
          vacancy_reason: 'move_out',
          status: 'make_ready',
          make_ready_status: 'in_progress',
          estimated_ready_date: '2026-01-20',
          marketing_active: true,
          leads_count: 8,
          showings_count: 3,
          applications_count: 1,
          vacancy_loss_mtd: 1360,
          vacancy_loss_ytd: 1360,
        },
        {
          id: '2',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_number: '312',
          unit_type: '1BR/1BA',
          bedrooms: 1,
          bathrooms: 1,
          sqft: 750,
          market_rent: 2800,
          last_rent: 2700,
          vacancy_start: '2025-12-15',
          days_vacant: 28,
          vacancy_reason: 'move_out',
          status: 'available',
          make_ready_status: 'completed',
          marketing_active: true,
          leads_count: 12,
          showings_count: 6,
          applications_count: 2,
          vacancy_loss_mtd: 1120,
          vacancy_loss_ytd: 2520,
        },
        {
          id: '3',
          property_id: '2',
          property_name: 'Parkview Residences',
          unit_number: '108',
          unit_type: '2BR/1BA',
          bedrooms: 2,
          bathrooms: 1,
          sqft: 900,
          market_rent: 2600,
          last_rent: 2500,
          vacancy_start: '2026-01-08',
          days_vacant: 5,
          vacancy_reason: 'eviction',
          status: 'make_ready',
          make_ready_status: 'not_started',
          estimated_ready_date: '2026-01-25',
          marketing_active: false,
          leads_count: 0,
          showings_count: 0,
          applications_count: 0,
          vacancy_loss_mtd: 433,
          vacancy_loss_ytd: 433,
        },
        {
          id: '4',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_number: '410',
          unit_type: 'Studio',
          bedrooms: 0,
          bathrooms: 1,
          sqft: 500,
          market_rent: 2200,
          last_rent: 2100,
          vacancy_start: '2026-01-10',
          days_vacant: 3,
          vacancy_reason: 'move_out',
          status: 'leased_pending',
          make_ready_status: 'completed',
          marketing_active: false,
          leads_count: 15,
          showings_count: 5,
          applications_count: 3,
          vacancy_loss_mtd: 220,
          vacancy_loss_ytd: 220,
        },
      ]);

      setMetrics({
        total_units: 44,
        vacant_units: 4,
        occupancy_rate: 90.9,
        avg_days_vacant: 12,
        vacancy_loss_mtd: 3133,
        vacancy_loss_ytd: 4533,
        units_in_make_ready: 2,
        units_available: 1,
        units_leased_pending: 1,
      });

      setTurnoverHistory([
        { id: '1', property_name: 'Sunset Apartments', unit_number: '101', move_out_date: '2025-11-30', move_in_date: '2025-12-15', days_vacant: 15, vacancy_loss: 1550, turn_cost: 850, previous_rent: 3100, new_rent: 3200, rent_change: 3.2 },
        { id: '2', property_name: 'Parkview Residences', unit_number: '203', move_out_date: '2025-11-15', move_in_date: '2025-12-01', days_vacant: 16, vacancy_loss: 1440, turn_cost: 650, previous_rent: 2700, new_rent: 2800, rent_change: 3.7 },
        { id: '3', property_name: 'Downtown Lofts', unit_number: '305', move_out_date: '2025-10-31', move_in_date: '2025-11-10', days_vacant: 10, vacancy_loss: 1400, turn_cost: 1200, previous_rent: 4200, new_rent: 4350, rent_change: 3.6 },
        { id: '4', property_name: 'Sunset Apartments', unit_number: '402', move_out_date: '2025-10-15', move_in_date: '2025-11-01', days_vacant: 17, vacancy_loss: 1813, turn_cost: 920, previous_rent: 3200, new_rent: 3300, rent_change: 3.1 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: VacantUnit['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      make_ready: { variant: 'warning', label: 'Make Ready' },
      available: { variant: 'success', label: 'Available' },
      leased_pending: { variant: 'info', label: 'Leased Pending' },
      off_market: { variant: 'gray', label: 'Off Market' },
    };
    return config[status];
  };

  const getMakeReadyBadge = (status?: VacantUnit['make_ready_status']) => {
    if (!status) return null;
    const config: Record<string, { variant: 'success' | 'warning' | 'gray'; label: string }> = {
      not_started: { variant: 'gray', label: 'Not Started' },
      in_progress: { variant: 'warning', label: 'In Progress' },
      completed: { variant: 'success', label: 'Completed' },
    };
    return config[status];
  };

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Vacancy Tracking"
        description="Monitor vacant units and minimize vacancy loss"
        actions={
          <div className="flex gap-2">
            <Select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              options={[
                { value: 'mtd', label: 'Month to Date' },
                { value: 'qtd', label: 'Quarter to Date' },
                { value: 'ytd', label: 'Year to Date' },
              ]}
              className="w-40"
            />
            <Button variant="outline">📊 Export Report</Button>
          </div>
        }
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Occupancy Rate</p>
          <p className="text-2xl font-bold">{formatPercent(metrics.occupancy_rate)}</p>
          <p className="text-xs text-gray-400">{metrics.vacant_units} of {metrics.total_units} vacant</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Vacancy Loss (MTD)</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(metrics.vacancy_loss_mtd)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Vacancy Loss (YTD)</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(metrics.vacancy_loss_ytd)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Days Vacant</p>
          <p className="text-2xl font-bold">{metrics.avg_days_vacant}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">In Make Ready</p>
          <p className="text-2xl font-bold text-yellow-600">{metrics.units_in_make_ready}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Available Now</p>
          <p className="text-2xl font-bold text-green-600">{metrics.units_available}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="current">Current Vacancies ({metrics.vacant_units})</Tab>
          <Tab value="pipeline">Leasing Pipeline</Tab>
          <Tab value="history">Turnover History</Tab>
          <Tab value="analysis">Analysis</Tab>
        </TabList>

        {/* Current Vacancies Tab */}
        <TabPanel value="current">
          <Card>
            <CardHeader 
              title="Vacant Units"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Properties' },
                      { value: '1', label: 'Sunset Apartments' },
                      { value: '2', label: 'Parkview Residences' },
                    ]}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'make_ready', label: 'Make Ready' },
                      { value: 'available', label: 'Available' },
                      { value: 'leased_pending', label: 'Leased Pending' },
                    ]}
                    className="w-36"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Market Rent</TableHeader>
                  <TableHeader>Days Vacant</TableHeader>
                  <TableHeader>Vacancy Loss</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Make Ready</TableHeader>
                  <TableHeader>Leads / Apps</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {vacantUnits.map((unit) => {
                  const statusConfig = getStatusBadge(unit.status);
                  const makeReadyConfig = getMakeReadyBadge(unit.make_ready_status);
                  
                  return (
                    <TableRow key={unit.id} className={unit.days_vacant > 30 ? 'bg-red-50' : unit.days_vacant > 14 ? 'bg-yellow-50' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{unit.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {unit.unit_number}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{unit.unit_type}</p>
                          <p className="text-xs text-gray-400">{unit.sqft} sqft</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{formatCurrency(unit.market_rent)}</p>
                          <p className="text-xs text-gray-400">Last: {formatCurrency(unit.last_rent)}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={unit.days_vacant > 30 ? 'text-red-600 font-bold' : unit.days_vacant > 14 ? 'text-yellow-600 font-bold' : ''}>
                          {unit.days_vacant} days
                        </span>
                      </TableCell>
                      <TableCell className="text-red-600">
                        <div>
                          <p>{formatCurrency(unit.vacancy_loss_mtd)} MTD</p>
                          <p className="text-xs">{formatCurrency(unit.vacancy_loss_ytd)} YTD</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {makeReadyConfig && (
                          <div>
                            <Badge variant={makeReadyConfig.variant} size="sm">{makeReadyConfig.label}</Badge>
                            {unit.estimated_ready_date && (
                              <p className="text-xs text-gray-400 mt-1">Est. {formatDate(unit.estimated_ready_date)}</p>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{unit.leads_count} leads</p>
                          <p className="text-gray-500">{unit.applications_count} apps</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">View Details</Button>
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
          <div className="grid grid-cols-4 gap-4">
            {/* Make Ready */}
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-yellow-800">Make Ready</h4>
                <Badge variant="warning">{vacantUnits.filter(u => u.status === 'make_ready').length}</Badge>
              </div>
              <div className="space-y-2">
                {vacantUnits.filter(u => u.status === 'make_ready').map((unit) => (
                  <div key={unit.id} className="bg-white p-3 rounded-lg shadow-sm">
                    <p className="font-medium">{unit.property_name} - {unit.unit_number}</p>
                    <p className="text-sm text-gray-500">{unit.unit_type}</p>
                    <p className="text-sm text-yellow-600">{unit.days_vacant} days vacant</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Available */}
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-green-800">Available</h4>
                <Badge variant="success">{vacantUnits.filter(u => u.status === 'available').length}</Badge>
              </div>
              <div className="space-y-2">
                {vacantUnits.filter(u => u.status === 'available').map((unit) => (
                  <div key={unit.id} className="bg-white p-3 rounded-lg shadow-sm">
                    <p className="font-medium">{unit.property_name} - {unit.unit_number}</p>
                    <p className="text-sm text-gray-500">{unit.unit_type}</p>
                    <p className="text-sm text-green-600">{unit.leads_count} leads, {unit.showings_count} showings</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Applications */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-blue-800">Applications</h4>
                <Badge variant="info">{vacantUnits.filter(u => u.applications_count > 0 && u.status !== 'leased_pending').length}</Badge>
              </div>
              <div className="space-y-2">
                {vacantUnits.filter(u => u.applications_count > 0 && u.status !== 'leased_pending').map((unit) => (
                  <div key={unit.id} className="bg-white p-3 rounded-lg shadow-sm">
                    <p className="font-medium">{unit.property_name} - {unit.unit_number}</p>
                    <p className="text-sm text-gray-500">{unit.unit_type}</p>
                    <p className="text-sm text-blue-600">{unit.applications_count} application(s)</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Leased Pending */}
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-purple-800">Leased Pending</h4>
                <Badge variant="info">{vacantUnits.filter(u => u.status === 'leased_pending').length}</Badge>
              </div>
              <div className="space-y-2">
                {vacantUnits.filter(u => u.status === 'leased_pending').map((unit) => (
                  <div key={unit.id} className="bg-white p-3 rounded-lg shadow-sm">
                    <p className="font-medium">{unit.property_name} - {unit.unit_number}</p>
                    <p className="text-sm text-gray-500">{unit.unit_type}</p>
                    <p className="text-sm text-purple-600">Move-in pending</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabPanel>

        {/* History Tab */}
        <TabPanel value="history">
          <Card>
            <CardHeader 
              title="Turnover History"
              action={
                <div className="flex gap-2">
                  <Input type="month" className="w-40" />
                  <Button variant="outline" size="sm">Export</Button>
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Move Out</TableHeader>
                  <TableHeader>Move In</TableHeader>
                  <TableHeader>Days Vacant</TableHeader>
                  <TableHeader>Vacancy Loss</TableHeader>
                  <TableHeader>Turn Cost</TableHeader>
                  <TableHeader>Rent Change</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {turnoverHistory.map((turn) => (
                  <TableRow key={turn.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{turn.property_name}</p>
                        <p className="text-sm text-gray-500">Unit {turn.unit_number}</p>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(turn.move_out_date)}</TableCell>
                    <TableCell>{formatDate(turn.move_in_date)}</TableCell>
                    <TableCell>{turn.days_vacant} days</TableCell>
                    <TableCell className="text-red-600">{formatCurrency(turn.vacancy_loss)}</TableCell>
                    <TableCell>{formatCurrency(turn.turn_cost)}</TableCell>
                    <TableCell>
                      <div>
                        <p className="text-green-600">+{formatPercent(turn.rent_change)}</p>
                        <p className="text-xs text-gray-500">{formatCurrency(turn.previous_rent)} → {formatCurrency(turn.new_rent)}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Analysis Tab */}
        <TabPanel value="analysis">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Vacancy by Property" />
              <div className="space-y-4">
                {[
                  { name: 'Sunset Apartments', units: 24, vacant: 3, rate: 87.5, loss: 2700 },
                  { name: 'Parkview Residences', units: 12, vacant: 1, rate: 91.7, loss: 433 },
                  { name: 'Downtown Lofts', units: 8, vacant: 0, rate: 100, loss: 0 },
                ].map((prop) => (
                  <div key={prop.name} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{prop.name}</span>
                      <Badge variant={prop.rate >= 95 ? 'success' : prop.rate >= 90 ? 'warning' : 'danger'}>
                        {formatPercent(prop.rate)}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>{prop.vacant} of {prop.units} vacant</span>
                      <span className="text-red-600">{formatCurrency(prop.loss)} loss MTD</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Vacancy Trends" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Vacancy rate trend chart</p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Turn Time Analysis" />
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Avg Make Ready Time</p>
                  <p className="text-2xl font-bold">8 days</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Avg Lease-Up Time</p>
                  <p className="text-2xl font-bold">12 days</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Avg Total Turn Time</p>
                  <p className="text-2xl font-bold">20 days</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Avg Turn Cost</p>
                  <p className="text-2xl font-bold">{formatCurrency(905)}</p>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Vacancy Cost Breakdown" />
              <div className="space-y-3">
                {[
                  { reason: 'Move Out', count: 3, loss: 3580 },
                  { reason: 'Eviction', count: 1, loss: 433 },
                  { reason: 'Renovation', count: 0, loss: 0 },
                ].map((item) => (
                  <div key={item.reason} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.reason}</p>
                      <p className="text-sm text-gray-500">{item.count} unit(s)</p>
                    </div>
                    <span className="text-red-600 font-medium">{formatCurrency(item.loss)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}

export default VacancyTrackingPage;
