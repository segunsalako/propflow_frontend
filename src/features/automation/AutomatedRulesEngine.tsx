// Automated Rules Engine Component
// src/features/automation/AutomatedRulesEngine.tsx

import React, { useState, useEffect } from 'react';
import {
  Zap,
  Plus,
  Search,
  Play,
  Pause,
  Edit,
  Trash2,
  Copy,
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings,
  ChevronRight,
  ChevronDown,
  Loader2,
  Mail,
  Bell,
  DollarSign,
  Calendar,
  FileText,
  Users,
  Building,
  Wrench,
  ArrowRight,
  ToggleLeft,
  ToggleRight,
  History,
  Filter
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface AutomationRule {
  id: string;
  name: string;
  description?: string;
  category: 'payments' | 'leases' | 'maintenance' | 'communications' | 'compliance';
  trigger_type: 'event' | 'schedule' | 'condition';
  trigger: RuleTrigger;
  conditions: RuleCondition[];
  actions: RuleAction[];
  is_active: boolean;
  run_count: number;
  last_run?: string;
  next_run?: string;
  created_at: string;
  created_by: string;
}

interface RuleTrigger {
  type: string;
  config: Record<string, any>;
}

interface RuleCondition {
  id: string;
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'not_contains' | 'is_empty' | 'is_not_empty';
  value: any;
  logic?: 'and' | 'or';
}

interface RuleAction {
  id: string;
  type: 'send_email' | 'send_sms' | 'create_task' | 'update_record' | 'charge_fee' | 'create_notification' | 'webhook';
  config: Record<string, any>;
  delay?: number;
  delay_unit?: 'minutes' | 'hours' | 'days';
}

interface RuleExecution {
  id: string;
  rule_id: string;
  rule_name: string;
  status: 'success' | 'failed' | 'partial';
  trigger_data: Record<string, any>;
  actions_executed: number;
  actions_failed: number;
  error_message?: string;
  executed_at: string;
  duration_ms: number;
}

const rulesApi = {
  getRules: async (): Promise<AutomationRule[]> => {
    const response = await apiClient.get('/automation/rules');
    return response.data;
  },
  getRule: async (id: string): Promise<AutomationRule> => {
    const response = await apiClient.get(`/automation/rules/${id}`);
    return response.data;
  },
  createRule: async (data: Partial<AutomationRule>): Promise<AutomationRule> => {
    const response = await apiClient.post('/automation/rules', data);
    return response.data;
  },
  updateRule: async (id: string, data: Partial<AutomationRule>): Promise<AutomationRule> => {
    const response = await apiClient.patch(`/automation/rules/${id}`, data);
    return response.data;
  },
  deleteRule: async (id: string): Promise<void> => {
    await apiClient.delete(`/automation/rules/${id}`);
  },
  toggleRule: async (id: string, active: boolean): Promise<void> => {
    await apiClient.post(`/automation/rules/${id}/toggle`, { active });
  },
  testRule: async (id: string): Promise<RuleExecution> => {
    const response = await apiClient.post(`/automation/rules/${id}/test`);
    return response.data;
  },
  duplicateRule: async (id: string): Promise<AutomationRule> => {
    const response = await apiClient.post(`/automation/rules/${id}/duplicate`);
    return response.data;
  },
  getExecutions: async (ruleId?: string): Promise<RuleExecution[]> => {
    const response = await apiClient.get('/automation/executions', {
      params: { rule_id: ruleId }
    });
    return response.data;
  }
};

const categoryConfig = {
  payments: { label: 'Payments', icon: DollarSign, color: 'bg-emerald-100 text-emerald-700' },
  leases: { label: 'Leases', icon: FileText, color: 'bg-blue-100 text-blue-700' },
  maintenance: { label: 'Maintenance', icon: Wrench, color: 'bg-amber-100 text-amber-700' },
  communications: { label: 'Communications', icon: Mail, color: 'bg-violet-100 text-violet-700' },
  compliance: { label: 'Compliance', icon: CheckCircle, color: 'bg-red-100 text-red-700' }
};

const triggerTypes = {
  event: { label: 'Event-Based', description: 'Triggered by specific events' },
  schedule: { label: 'Scheduled', description: 'Run on a schedule' },
  condition: { label: 'Condition-Based', description: 'Run when conditions are met' }
};

const actionTypes = {
  send_email: { label: 'Send Email', icon: Mail },
  send_sms: { label: 'Send SMS', icon: Bell },
  create_task: { label: 'Create Task', icon: CheckCircle },
  update_record: { label: 'Update Record', icon: Edit },
  charge_fee: { label: 'Charge Fee', icon: DollarSign },
  create_notification: { label: 'Create Notification', icon: Bell },
  webhook: { label: 'Webhook', icon: Zap }
};

export const AutomatedRulesEngine: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [executions, setExecutions] = useState<RuleExecution[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRule, setSelectedRule] = useState<AutomationRule | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'rules' | 'history'>('rules');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rulesData, executionsData] = await Promise.all([
        rulesApi.getRules(),
        rulesApi.getExecutions()
      ]);
      setRules(rulesData);
      setExecutions(executionsData);
    } catch (error) {
      showToast('Failed to load automation rules', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (rule: AutomationRule) => {
    try {
      await rulesApi.toggleRule(rule.id, !rule.is_active);
      showToast(`Rule ${rule.is_active ? 'disabled' : 'enabled'}`, 'success');
      loadData();
    } catch (error) {
      showToast('Failed to toggle rule', 'error');
    }
  };

  const handleDelete = async (rule: AutomationRule) => {
    if (!confirm(`Delete "${rule.name}"? This action cannot be undone.`)) return;
    
    try {
      await rulesApi.deleteRule(rule.id);
      showToast('Rule deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete rule', 'error');
    }
  };

  const handleDuplicate = async (rule: AutomationRule) => {
    try {
      await rulesApi.duplicateRule(rule.id);
      showToast('Rule duplicated', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to duplicate rule', 'error');
    }
  };

  const handleTest = async (rule: AutomationRule) => {
    try {
      const result = await rulesApi.testRule(rule.id);
      showToast(
        result.status === 'success' ? 'Test completed successfully' : 'Test completed with errors',
        result.status === 'success' ? 'success' : 'error'
      );
      loadData();
    } catch (error) {
      showToast('Test failed', 'error');
    }
  };

  const filteredRules = rules.filter(rule => {
    if (categoryFilter !== 'all' && rule.category !== categoryFilter) return false;
    if (statusFilter === 'active' && !rule.is_active) return false;
    if (statusFilter === 'inactive' && rule.is_active) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        rule.name.toLowerCase().includes(query) ||
        rule.description?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: rules.length,
    active: rules.filter(r => r.is_active).length,
    executionsToday: executions.filter(e => {
      const today = new Date();
      const execDate = parseISO(e.executed_at);
      return execDate.toDateString() === today.toDateString();
    }).length,
    failedToday: executions.filter(e => {
      const today = new Date();
      const execDate = parseISO(e.executed_at);
      return execDate.toDateString() === today.toDateString() && e.status === 'failed';
    }).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automation Rules</h1>
          <p className="text-gray-500 mt-1">Create and manage automated workflows</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Create Rule
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Rules</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <Zap className="text-violet-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Rules</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <Play className="text-emerald-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Executions Today</p>
              <p className="text-2xl font-bold text-blue-600">{stats.executionsToday}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <History className="text-blue-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Failed Today</p>
              <p className="text-2xl font-bold text-red-600">{stats.failedToday}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="text-red-600" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b">
        {[
          { id: 'rules', label: 'Rules', icon: Zap },
          { id: 'history', label: 'Execution History', icon: History }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
              activeTab === tab.id
                ? 'border-violet-600 text-violet-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rules Tab */}
      {activeTab === 'rules' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search rules..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value="all">All</option>
                  {Object.entries(categoryConfig).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Status:</span>
                {['all', 'active', 'inactive'].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 text-sm rounded-lg transition ${
                      statusFilter === status
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rules List */}
          <div className="space-y-4">
            {filteredRules.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <Zap className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Rules Found</h3>
                <p className="text-gray-500 mt-1">Create your first automation rule</p>
              </div>
            ) : (
              filteredRules.map(rule => {
                const category = categoryConfig[rule.category];
                const CategoryIcon = category.icon;

                return (
                  <div key={rule.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-xl ${category.color}`}>
                            <CategoryIcon size={24} />
                          </div>
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-gray-900">{rule.name}</h3>
                              <Badge className={category.color}>{category.label}</Badge>
                              <Badge className={rule.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                                {rule.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                            {rule.description && (
                              <p className="text-gray-600 mt-1">{rule.description}</p>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock size={14} />
                                {triggerTypes[rule.trigger_type].label}
                              </span>
                              <span className="flex items-center gap-1">
                                <Play size={14} />
                                {rule.run_count} executions
                              </span>
                              {rule.last_run && (
                                <span>
                                  Last run: {formatDistanceToNow(parseISO(rule.last_run), { addSuffix: true })}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggle(rule)}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                            title={rule.is_active ? 'Disable' : 'Enable'}
                          >
                            {rule.is_active ? (
                              <ToggleRight className="text-emerald-600" size={24} />
                            ) : (
                              <ToggleLeft className="text-gray-400" size={24} />
                            )}
                          </button>
                          <button
                            onClick={() => handleTest(rule)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                            title="Test"
                          >
                            <Play size={18} />
                          </button>
                          <button
                            onClick={() => setSelectedRule(rule)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDuplicate(rule)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                            title="Duplicate"
                          >
                            <Copy size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(rule)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      {/* Rule Flow */}
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center gap-4">
                          {/* Trigger */}
                          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                            <Zap className="text-blue-600" size={16} />
                            <span className="text-sm font-medium text-blue-700">
                              {rule.trigger.type}
                            </span>
                          </div>

                          <ArrowRight className="text-gray-300" size={20} />

                          {/* Conditions */}
                          {rule.conditions.length > 0 && (
                            <>
                              <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg">
                                <Filter className="text-amber-600" size={16} />
                                <span className="text-sm font-medium text-amber-700">
                                  {rule.conditions.length} condition{rule.conditions.length > 1 ? 's' : ''}
                                </span>
                              </div>
                              <ArrowRight className="text-gray-300" size={20} />
                            </>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-2">
                            {rule.actions.map((action, index) => {
                              const actionConfig = actionTypes[action.type];
                              const ActionIcon = actionConfig?.icon || Zap;

                              return (
                                <div
                                  key={action.id}
                                  className="flex items-center gap-2 px-3 py-2 bg-emerald-50 rounded-lg"
                                  title={actionConfig?.label}
                                >
                                  <ActionIcon className="text-emerald-600" size={16} />
                                  {index === 0 && (
                                    <span className="text-sm font-medium text-emerald-700">
                                      {rule.actions.length} action{rule.actions.length > 1 ? 's' : ''}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Rule</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Actions</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Duration</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Executed</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {executions.slice(0, 50).map(execution => (
                <tr key={execution.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900">{execution.rule_name}</p>
                    {execution.error_message && (
                      <p className="text-sm text-red-600 mt-1">{execution.error_message}</p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={
                      execution.status === 'success' ? 'bg-emerald-100 text-emerald-700' :
                      execution.status === 'partial' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }>
                      {execution.status === 'success' ? (
                        <CheckCircle size={14} className="mr-1" />
                      ) : (
                        <AlertTriangle size={14} className="mr-1" />
                      )}
                      {execution.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center text-gray-600">
                    {execution.actions_executed}/{execution.actions_executed + execution.actions_failed}
                  </td>
                  <td className="px-4 py-4 text-right text-gray-600">
                    {execution.duration_ms}ms
                  </td>
                  <td className="px-4 py-4 text-right text-gray-500">
                    {formatDistanceToNow(parseISO(execution.executed_at), { addSuffix: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {executions.length === 0 && (
            <div className="text-center py-12">
              <History className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="font-semibold text-gray-900">No Executions Yet</p>
              <p className="text-gray-500">Rule execution history will appear here</p>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {(showCreateModal || selectedRule) && (
        <RuleEditorModal
          rule={selectedRule}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedRule(null);
          }}
          onSaved={() => {
            setShowCreateModal(false);
            setSelectedRule(null);
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Rule Editor Modal
interface RuleEditorModalProps {
  rule?: AutomationRule | null;
  onClose: () => void;
  onSaved: () => void;
}

const RuleEditorModal: React.FC<RuleEditorModalProps> = ({ rule, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: rule?.name || '',
    description: rule?.description || '',
    category: rule?.category || 'payments',
    trigger_type: rule?.trigger_type || 'event',
    trigger: rule?.trigger || { type: '', config: {} },
    conditions: rule?.conditions || [],
    actions: rule?.actions || [],
    is_active: rule?.is_active ?? true
  });

  const eventTriggers = {
    payments: ['payment_received', 'payment_failed', 'payment_overdue', 'balance_threshold'],
    leases: ['lease_created', 'lease_expiring', 'lease_renewed', 'move_in', 'move_out', 'notice_given'],
    maintenance: ['request_created', 'request_completed', 'request_overdue', 'vendor_assigned'],
    communications: ['message_received', 'application_submitted', 'showing_scheduled'],
    compliance: ['inspection_due', 'license_expiring', 'violation_reported']
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      if (rule) {
        await rulesApi.updateRule(rule.id, formData);
        showToast('Rule updated', 'success');
      } else {
        await rulesApi.createRule(formData);
        showToast('Rule created', 'success');
      }
      onSaved();
    } catch (error) {
      showToast('Failed to save rule', 'error');
    } finally {
      setLoading(false);
    }
  };

  const addAction = () => {
    setFormData(prev => ({
      ...prev,
      actions: [...prev.actions, {
        id: `action-${Date.now()}`,
        type: 'send_email',
        config: {}
      }]
    }));
  };

  const removeAction = (index: number) => {
    setFormData(prev => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== index)
    }));
  };

  return (
    <Modal 
      isOpen={true} 
      onClose={onClose} 
      title={rule ? 'Edit Rule' : 'Create Automation Rule'} 
      size="xl"
    >
      <div className="space-y-6">
        {/* Steps */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <button
                onClick={() => setStep(s)}
                className={`w-8 h-8 rounded-full flex items-center justify-center font-medium transition ${
                  step === s
                    ? 'bg-violet-600 text-white'
                    : step > s
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {step > s ? <CheckCircle size={16} /> : s}
              </button>
              {s < 3 && (
                <div className={`flex-1 h-1 rounded ${step > s ? 'bg-emerald-200' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Basic Info & Trigger */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Send late payment reminder"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
                placeholder="Brief description of what this rule does..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  {Object.entries(categoryConfig).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trigger Type</label>
                <select
                  value={formData.trigger_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, trigger_type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  {Object.entries(triggerTypes).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trigger Event</label>
              <select
                value={formData.trigger.type}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  trigger: { ...prev.trigger, type: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="">Select trigger...</option>
                {eventTriggers[formData.category]?.map(trigger => (
                  <option key={trigger} value={trigger}>
                    {trigger.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 2: Conditions */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Add conditions to filter when this rule should run (optional)
            </p>
            {/* Conditions builder would go here */}
            <div className="p-8 border-2 border-dashed border-gray-200 rounded-lg text-center">
              <p className="text-gray-500">Conditions are optional for this rule type</p>
              <p className="text-sm text-gray-400 mt-1">The rule will run for all matching events</p>
            </div>
          </div>
        )}

        {/* Step 3: Actions */}
        {step === 3 && (
          <div className="space-y-4">
            {formData.actions.map((action, index) => (
              <div key={action.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-900">Action {index + 1}</span>
                  <button
                    onClick={() => removeAction(index)}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <select
                  value={action.type}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      actions: prev.actions.map((a, i) => 
                        i === index ? { ...a, type: e.target.value as any } : a
                      )
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  {Object.entries(actionTypes).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>
            ))}

            <button
              onClick={addAction}
              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-violet-500 hover:text-violet-500 flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Add Action
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={() => step < 3 ? setStep(step + 1) : handleSubmit()}
            disabled={loading || (step === 1 && (!formData.name || !formData.trigger.type))}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {step === 3 ? 'Save Rule' : 'Next'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AutomatedRulesEngine;
