// Maintenance SLA Tracking
// src/features/sla/MaintenanceSLAPage.tsx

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
import { formatDate, formatPercent } from '../../lib/utils';

interface SLAPolicy {
  id: string;
  name: string;
  priority: 'emergency' | 'urgent' | 'normal' | 'low';
  response_time_hours: number;
  resolution_time_hours: number;
  escalation_time_hours: number;
  escalation_contact: string;
  applies_to: string[];
  is_active: boolean;
}

interface WorkOrderSLA {
  id: string;
  work_order_id: string;
  work_order_title: string;
  property_name: string;
  unit: string;
  priority: 'emergency' | 'urgent' | 'normal' | 'low';
  created_at: string;
  response_deadline: string;
  resolution_deadline: string;
  first_response_at?: string;
  resolved_at?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  response_sla_status: 'on_track' | 'at_risk' | 'breached' | 'met';
  resolution_sla_status: 'on_track' | 'at_risk' | 'breached' | 'met';
  assigned_to?: string;
  escalated: boolean;
  escalation_reason?: string;
}

interface SLAMetrics {
  total_work_orders: number;
  response_sla_met: number;
  response_sla_breached: number;
  resolution_sla_met: number;
  resolution_sla_breached: number;
  avg_response_time: number;
  avg_resolution_time: number;
  escalation_count: number;
}

export function MaintenanceSLAPage() {
  const [activeTab, setActiveTab] = useState('tracking');
  const [policies, setPolicies] = useState<SLAPolicy[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrderSLA[]>([]);
  const [metrics, setMetrics] = useState<SLAMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('mtd');

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  const loadData = async () => {
    try {
      setPolicies([
        {
          id: '1',
          name: 'Emergency Response',
          priority: 'emergency',
          response_time_hours: 1,
          resolution_time_hours: 4,
          escalation_time_hours: 2,
          escalation_contact: 'On-Call Manager',
          applies_to: ['No heat', 'No AC (above 90°F)', 'Fire', 'Flood', 'Gas leak', 'No power', 'Security breach'],
          is_active: true,
        },
        {
          id: '2',
          name: 'Urgent Response',
          priority: 'urgent',
          response_time_hours: 4,
          resolution_time_hours: 24,
          escalation_time_hours: 8,
          escalation_contact: 'Property Manager',
          applies_to: ['No hot water', 'Appliance not working', 'Plumbing leak', 'HVAC malfunction'],
          is_active: true,
        },
        {
          id: '3',
          name: 'Normal Response',
          priority: 'normal',
          response_time_hours: 24,
          resolution_time_hours: 72,
          escalation_time_hours: 48,
          escalation_contact: 'Maintenance Supervisor',
          applies_to: ['Minor repairs', 'Cosmetic issues', 'Preventive maintenance'],
          is_active: true,
        },
        {
          id: '4',
          name: 'Low Priority',
          priority: 'low',
          response_time_hours: 48,
          resolution_time_hours: 168,
          escalation_time_hours: 96,
          escalation_contact: 'Maintenance Supervisor',
          applies_to: ['Enhancement requests', 'Non-urgent improvements'],
          is_active: true,
        },
      ]);

      setWorkOrders([
        {
          id: '1',
          work_order_id: 'WO-1001',
          work_order_title: 'No heat in unit',
          property_name: 'Sunset Apartments',
          unit: '305',
          priority: 'emergency',
          created_at: '2026-01-12T08:00:00',
          response_deadline: '2026-01-12T09:00:00',
          resolution_deadline: '2026-01-12T12:00:00',
          first_response_at: '2026-01-12T08:25:00',
          status: 'in_progress',
          response_sla_status: 'met',
          resolution_sla_status: 'on_track',
          assigned_to: 'Mike Rodriguez',
          escalated: false,
        },
        {
          id: '2',
          work_order_id: 'WO-1002',
          work_order_title: 'Leaky faucet in bathroom',
          property_name: 'Sunset Apartments',
          unit: '203',
          priority: 'normal',
          created_at: '2026-01-11T14:00:00',
          response_deadline: '2026-01-12T14:00:00',
          resolution_deadline: '2026-01-14T14:00:00',
          first_response_at: '2026-01-11T16:30:00',
          resolved_at: '2026-01-12T10:00:00',
          status: 'resolved',
          response_sla_status: 'met',
          resolution_sla_status: 'met',
          assigned_to: 'Mike Rodriguez',
          escalated: false,
        },
        {
          id: '3',
          work_order_id: 'WO-998',
          work_order_title: 'Dishwasher not draining',
          property_name: 'Parkview Residences',
          unit: '105',
          priority: 'urgent',
          created_at: '2026-01-10T09:00:00',
          response_deadline: '2026-01-10T13:00:00',
          resolution_deadline: '2026-01-11T09:00:00',
          first_response_at: '2026-01-10T15:00:00',
          resolved_at: '2026-01-11T14:00:00',
          status: 'closed',
          response_sla_status: 'breached',
          resolution_sla_status: 'breached',
          assigned_to: 'Tom Wilson',
          escalated: true,
          escalation_reason: 'Response time exceeded by 2 hours',
        },
        {
          id: '4',
          work_order_id: 'WO-999',
          work_order_title: 'Touch up paint needed',
          property_name: 'Downtown Lofts',
          unit: '401',
          priority: 'low',
          created_at: '2026-01-09T10:00:00',
          response_deadline: '2026-01-11T10:00:00',
          resolution_deadline: '2026-01-16T10:00:00',
          first_response_at: '2026-01-10T09:00:00',
          status: 'open',
          response_sla_status: 'met',
          resolution_sla_status: 'on_track',
          escalated: false,
        },
        {
          id: '5',
          work_order_id: 'WO-1003',
          work_order_title: 'AC not cooling',
          property_name: 'Sunset Apartments',
          unit: '402',
          priority: 'urgent',
          created_at: '2026-01-12T10:00:00',
          response_deadline: '2026-01-12T14:00:00',
          resolution_deadline: '2026-01-13T10:00:00',
          status: 'open',
          response_sla_status: 'at_risk',
          resolution_sla_status: 'on_track',
          escalated: false,
        },
      ]);

      setMetrics({
        total_work_orders: 156,
        response_sla_met: 142,
        response_sla_breached: 14,
        resolution_sla_met: 138,
        resolution_sla_breached: 18,
        avg_response_time: 2.4,
        avg_resolution_time: 18.5,
        escalation_count: 8,
      });
    } finally {
      setLoading(false);
    }
  };

  const getPriorityBadge = (priority: SLAPolicy['priority']) => {
    const config: Record<string, { variant: 'danger' | 'warning' | 'info' | 'gray'; label: string }> = {
      emergency: { variant: 'danger', label: 'Emergency' },
      urgent: { variant: 'warning', label: 'Urgent' },
      normal: { variant: 'info', label: 'Normal' },
      low: { variant: 'gray', label: 'Low' },
    };
    return config[priority];
  };

  const getSLAStatusBadge = (status: WorkOrderSLA['response_sla_status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
      on_track: { variant: 'info', label: 'On Track' },
      at_risk: { variant: 'warning', label: 'At Risk' },
      breached: { variant: 'danger', label: 'Breached' },
      met: { variant: 'success', label: 'Met' },
    };
    return config[status];
  };

  const atRiskOrders = workOrders.filter(w => w.response_sla_status === 'at_risk' || w.resolution_sla_status === 'at_risk');
  const breachedOrders = workOrders.filter(w => w.response_sla_status === 'breached' || w.resolution_sla_status === 'breached');

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const responseSLARate = (metrics.response_sla_met / metrics.total_work_orders) * 100;
  const resolutionSLARate = (metrics.resolution_sla_met / metrics.total_work_orders) * 100;

  return (
    <div>
      <PageHeader
        title="Maintenance SLA Tracking"
        description="Monitor service level agreements and response times"
        actions={
          <div className="flex gap-2">
            <Select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              options={[
                { value: 'today', label: 'Today' },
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

      {/* Alerts */}
      {(atRiskOrders.length > 0 || breachedOrders.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {atRiskOrders.length > 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-medium text-yellow-800">{atRiskOrders.length} Work Order(s) At Risk</p>
                <p className="text-sm text-yellow-600">SLA deadline approaching</p>
              </div>
            </div>
          )}
          {breachedOrders.length > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">🚨</span>
              <div>
                <p className="font-medium text-red-800">{breachedOrders.length} SLA Breach(es)</p>
                <p className="text-sm text-red-600">Immediate attention required</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Response SLA</p>
          <p className={`text-2xl font-bold ${responseSLARate >= 90 ? 'text-green-600' : responseSLARate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
            {formatPercent(responseSLARate)}
          </p>
          <p className="text-xs text-gray-400">{metrics.response_sla_met}/{metrics.total_work_orders}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Resolution SLA</p>
          <p className={`text-2xl font-bold ${resolutionSLARate >= 90 ? 'text-green-600' : resolutionSLARate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
            {formatPercent(resolutionSLARate)}
          </p>
          <p className="text-xs text-gray-400">{metrics.resolution_sla_met}/{metrics.total_work_orders}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Response Time</p>
          <p className="text-2xl font-bold">{metrics.avg_response_time}h</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Resolution Time</p>
          <p className="text-2xl font-bold">{metrics.avg_resolution_time}h</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">SLA Breaches</p>
          <p className="text-2xl font-bold text-red-600">{metrics.response_sla_breached + metrics.resolution_sla_breached}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Escalations</p>
          <p className="text-2xl font-bold text-yellow-600">{metrics.escalation_count}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="tracking">Active Tracking</Tab>
          <Tab value="policies">SLA Policies</Tab>
          <Tab value="breaches">Breaches & Escalations</Tab>
          <Tab value="reports">Reports</Tab>
        </TabList>

        {/* Tracking Tab */}
        <TabPanel value="tracking">
          <Card>
            <CardHeader 
              title="Work Order SLA Status"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'at_risk', label: 'At Risk' },
                      { value: 'breached', label: 'Breached' },
                    ]}
                    className="w-32"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Priority' },
                      { value: 'emergency', label: 'Emergency' },
                      { value: 'urgent', label: 'Urgent' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Work Order</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Priority</TableHeader>
                  <TableHeader>Created</TableHeader>
                  <TableHeader>Response SLA</TableHeader>
                  <TableHeader>Resolution SLA</TableHeader>
                  <TableHeader>Assigned</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {workOrders.map((wo) => {
                  const priorityConfig = getPriorityBadge(wo.priority);
                  const responseSLAConfig = getSLAStatusBadge(wo.response_sla_status);
                  const resolutionSLAConfig = getSLAStatusBadge(wo.resolution_sla_status);
                  
                  return (
                    <TableRow 
                      key={wo.id} 
                      className={
                        wo.response_sla_status === 'breached' || wo.resolution_sla_status === 'breached' ? 'bg-red-50' :
                        wo.response_sla_status === 'at_risk' || wo.resolution_sla_status === 'at_risk' ? 'bg-yellow-50' : ''
                      }
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">{wo.work_order_id}</p>
                          <p className="text-sm text-gray-500">{wo.work_order_title}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{wo.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {wo.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={priorityConfig.variant}>{priorityConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{formatDate(wo.created_at)}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(wo.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Badge variant={responseSLAConfig.variant} size="sm">{responseSLAConfig.label}</Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            Due: {new Date(wo.response_deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Badge variant={resolutionSLAConfig.variant} size="sm">{resolutionSLAConfig.label}</Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            Due: {formatDate(wo.resolution_deadline)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{wo.assigned_to || '-'}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {wo.escalated && <Badge variant="warning" size="sm">Escalated</Badge>}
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

        {/* Policies Tab */}
        <TabPanel value="policies">
          <div className="space-y-4">
            {policies.map((policy) => {
              const priorityConfig = getPriorityBadge(policy.priority);
              return (
                <Card key={policy.id}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Badge variant={priorityConfig.variant} size="sm">{priorityConfig.label}</Badge>
                      <h4 className="font-semibold">{policy.name}</h4>
                      {!policy.is_active && <Badge variant="gray" size="sm">Inactive</Badge>}
                    </div>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">Response Time</p>
                      <p className="font-bold text-lg">{policy.response_time_hours} hours</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">Resolution Time</p>
                      <p className="font-bold text-lg">{policy.resolution_time_hours} hours</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">Escalation After</p>
                      <p className="font-bold text-lg">{policy.escalation_time_hours} hours</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500">Escalation Contact</p>
                      <p className="font-bold text-lg">{policy.escalation_contact}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-2">Applies To:</p>
                    <div className="flex flex-wrap gap-1">
                      {policy.applies_to.map((item, i) => (
                        <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">{item}</span>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}

            <Card className="border-dashed">
              <Button variant="ghost" className="w-full py-8" onClick={() => setShowPolicyModal(true)}>
                + Create Custom SLA Policy
              </Button>
            </Card>
          </div>
        </TabPanel>

        {/* Breaches Tab */}
        <TabPanel value="breaches">
          <Card>
            <CardHeader title="SLA Breaches & Escalations" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Work Order</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Priority</TableHeader>
                  <TableHeader>Breach Type</TableHeader>
                  <TableHeader>Breach Amount</TableHeader>
                  <TableHeader>Escalated</TableHeader>
                  <TableHeader>Resolution</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {workOrders.filter(w => w.response_sla_status === 'breached' || w.resolution_sla_status === 'breached' || w.escalated).map((wo) => (
                  <TableRow key={wo.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{wo.work_order_id}</p>
                        <p className="text-sm text-gray-500">{wo.work_order_title}</p>
                      </div>
                    </TableCell>
                    <TableCell>{wo.property_name} - {wo.unit}</TableCell>
                    <TableCell>
                      <Badge variant={getPriorityBadge(wo.priority).variant}>
                        {getPriorityBadge(wo.priority).label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {wo.response_sla_status === 'breached' && (
                          <Badge variant="danger" size="sm">Response</Badge>
                        )}
                        {wo.resolution_sla_status === 'breached' && (
                          <Badge variant="danger" size="sm">Resolution</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-red-600">
                      {wo.escalation_reason || '+2h over SLA'}
                    </TableCell>
                    <TableCell>
                      {wo.escalated ? (
                        <Badge variant="warning">Yes</Badge>
                      ) : (
                        <span className="text-gray-400">No</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={wo.status === 'closed' ? 'success' : 'info'}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="SLA Performance by Priority" />
              <div className="space-y-4">
                {policies.map((policy) => (
                  <div key={policy.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant={getPriorityBadge(policy.priority).variant}>
                        {getPriorityBadge(policy.priority).label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Response</p>
                        <p className="font-bold text-green-600">94%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Resolution</p>
                        <p className="font-bold text-green-600">89%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="SLA Trend" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 SLA performance trend chart</p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Technician Performance" />
              <div className="space-y-3">
                {[
                  { name: 'Mike Rodriguez', response: 96, resolution: 92, orders: 45 },
                  { name: 'Tom Wilson', response: 88, resolution: 85, orders: 38 },
                  { name: 'Sarah Chen', response: 94, resolution: 91, orders: 42 },
                ].map((tech) => (
                  <div key={tech.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">{tech.name}</span>
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-gray-500">Response:</span>
                        <span className={`ml-1 font-bold ${tech.response >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                          {tech.response}%
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Resolution:</span>
                        <span className={`ml-1 font-bold ${tech.resolution >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                          {tech.resolution}%
                        </span>
                      </div>
                      <span className="text-gray-400">{tech.orders} orders</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Property Performance" />
              <div className="space-y-3">
                {[
                  { name: 'Sunset Apartments', response: 93, resolution: 90 },
                  { name: 'Parkview Residences', response: 88, resolution: 86 },
                  { name: 'Downtown Lofts', response: 96, resolution: 94 },
                ].map((prop) => (
                  <div key={prop.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">{prop.name}</span>
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-gray-500">Response:</span>
                        <span className={`ml-1 font-bold ${prop.response >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                          {prop.response}%
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Resolution:</span>
                        <span className={`ml-1 font-bold ${prop.resolution >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                          {prop.resolution}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Create Policy Modal */}
      <Modal 
        isOpen={showPolicyModal} 
        onClose={() => setShowPolicyModal(false)}
        title="Create SLA Policy"
      >
        <div className="space-y-4">
          <Input label="Policy Name *" placeholder="e.g., Premium Response" />
          <Select
            label="Priority Level *"
            options={[
              { value: 'emergency', label: 'Emergency' },
              { value: 'urgent', label: 'Urgent' },
              { value: 'normal', label: 'Normal' },
              { value: 'low', label: 'Low' },
            ]}
          />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Response Time (hours)" type="number" />
            <Input label="Resolution Time (hours)" type="number" />
            <Input label="Escalation After (hours)" type="number" />
          </div>
          <Input label="Escalation Contact" placeholder="e.g., Property Manager" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Applies To (comma separated)</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="No heat, No AC, Fire..." />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPolicyModal(false)}>Cancel</Button>
            <Button>Create Policy</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default MaintenanceSLAPage;
