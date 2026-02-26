// Accounting API Client
// src/api/accountingApi.ts

import { apiClient } from './client';

export interface Transaction {
  id: string;
  transaction_number: string;
  date: string;
  type: 'charge' | 'payment' | 'credit' | 'refund' | 'adjustment' | 'transfer';
  category: string;
  description: string;
  amount: number;
  property_id?: string;
  property_name?: string;
  unit_id?: string;
  unit_number?: string;
  tenant_id?: string;
  tenant_name?: string;
  vendor_id?: string;
  vendor_name?: string;
  account_id?: string;
  account_name?: string;
  reference?: string;
  notes?: string;
  status: 'pending' | 'posted' | 'voided';
  created_by: string;
  created_at: string;
}

export interface Payment {
  id: string;
  payment_number: string;
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  amount: number;
  payment_method: 'ach' | 'credit_card' | 'check' | 'cash' | 'money_order';
  payment_date: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  reference?: string;
  processor_id?: string;
  applied_to: {
    charge_id: string;
    description: string;
    amount: number;
  }[];
  notes?: string;
  created_at: string;
}

export interface Charge {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  unit_id: string;
  unit_number: string;
  type: string;
  description: string;
  amount: number;
  due_date: string;
  balance: number;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'waived';
  recurring: boolean;
  late_fee_applied: boolean;
  created_at: string;
}

export interface Account {
  id: string;
  account_number: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
  subtype?: string;
  description?: string;
  balance: number;
  is_bank_account: boolean;
  bank_name?: string;
  bank_account_number?: string;
  bank_routing_number?: string;
  parent_account_id?: string;
  active: boolean;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  vendor_id: string;
  vendor_name: string;
  property_id?: string;
  property_name?: string;
  invoice_date: string;
  due_date: string;
  amount: number;
  tax: number;
  total: number;
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'voided';
  line_items: {
    description: string;
    quantity: number;
    unit_price: number;
    amount: number;
    account_id?: string;
  }[];
  notes?: string;
  attachments?: string[];
  approved_by?: string;
  approved_at?: string;
  paid_date?: string;
  payment_method?: string;
  payment_reference?: string;
  created_at: string;
}

export interface Budget {
  id: string;
  name: string;
  property_id?: string;
  property_name?: string;
  fiscal_year: number;
  status: 'draft' | 'active' | 'closed';
  categories: BudgetCategory[];
  total_budget: number;
  total_actual: number;
  variance: number;
  variance_percent: number;
  created_at: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  account_id?: string;
  budget_amount: number;
  actual_amount: number;
  variance: number;
  variance_percent: number;
  monthly_breakdown?: {
    month: number;
    budget: number;
    actual: number;
  }[];
}

class AccountingApi {
  // ============ TRANSACTIONS ============

  async getTransactions(filters?: {
    type?: string;
    category?: string;
    property_id?: string;
    tenant_id?: string;
    vendor_id?: string;
    account_id?: string;
    start_date?: string;
    end_date?: string;
    status?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ transactions: Transaction[]; total: number }> {
    return apiClient.get('/accounting/transactions', { params: filters });
  }

  async getTransaction(id: string): Promise<Transaction> {
    return apiClient.get(`/accounting/transactions/${id}`);
  }

  async createTransaction(data: Omit<Transaction, 'id' | 'transaction_number' | 'status' | 'created_by' | 'created_at'>): Promise<Transaction> {
    return apiClient.post('/accounting/transactions', data);
  }

  async voidTransaction(id: string, reason: string): Promise<Transaction> {
    return apiClient.post(`/accounting/transactions/${id}/void`, { reason });
  }

  // ============ PAYMENTS ============

  async getPayments(filters?: {
    tenant_id?: string;
    property_id?: string;
    status?: string;
    payment_method?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ payments: Payment[]; total: number }> {
    return apiClient.get('/accounting/payments', { params: filters });
  }

  async getPayment(id: string): Promise<Payment> {
    return apiClient.get(`/accounting/payments/${id}`);
  }

  async recordPayment(data: {
    tenant_id: string;
    amount: number;
    payment_method: string;
    payment_date: string;
    reference?: string;
    apply_to_charges?: string[];
    notes?: string;
  }): Promise<Payment> {
    return apiClient.post('/accounting/payments', data);
  }

  async refundPayment(id: string, data: {
    amount: number;
    reason: string;
  }): Promise<Payment> {
    return apiClient.post(`/accounting/payments/${id}/refund`, data);
  }

  async processOnlinePayment(data: {
    tenant_id: string;
    amount: number;
    payment_method_id: string;
    apply_to_charges?: string[];
  }): Promise<Payment> {
    return apiClient.post('/accounting/payments/process', data);
  }

  // ============ CHARGES ============

  async getCharges(filters?: {
    tenant_id?: string;
    property_id?: string;
    type?: string;
    status?: string;
    due_date_start?: string;
    due_date_end?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ charges: Charge[]; total: number }> {
    return apiClient.get('/accounting/charges', { params: filters });
  }

  async getCharge(id: string): Promise<Charge> {
    return apiClient.get(`/accounting/charges/${id}`);
  }

  async createCharge(data: {
    tenant_id: string;
    type: string;
    description: string;
    amount: number;
    due_date: string;
    recurring?: boolean;
  }): Promise<Charge> {
    return apiClient.post('/accounting/charges', data);
  }

  async waiveCharge(id: string, reason: string): Promise<Charge> {
    return apiClient.post(`/accounting/charges/${id}/waive`, { reason });
  }

  async applyLateFees(propertyId?: string): Promise<{ applied: number; total_amount: number }> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.post('/accounting/charges/apply-late-fees', params);
  }

  // ============ ACCOUNTS ============

  async getAccounts(filters?: {
    type?: string;
    active?: boolean;
    is_bank_account?: boolean;
  }): Promise<Account[]> {
    return apiClient.get('/accounting/accounts', { params: filters });
  }

  async getAccount(id: string): Promise<Account> {
    return apiClient.get(`/accounting/accounts/${id}`);
  }

  async createAccount(data: Omit<Account, 'id' | 'balance' | 'created_at'>): Promise<Account> {
    return apiClient.post('/accounting/accounts', data);
  }

  async updateAccount(id: string, data: Partial<Account>): Promise<Account> {
    return apiClient.patch(`/accounting/accounts/${id}`, data);
  }

  async getChartOfAccounts(): Promise<{
    assets: Account[];
    liabilities: Account[];
    equity: Account[];
    income: Account[];
    expenses: Account[];
  }> {
    return apiClient.get('/accounting/chart-of-accounts');
  }

  // ============ INVOICES (AP) ============

  async getInvoices(filters?: {
    vendor_id?: string;
    property_id?: string;
    status?: string;
    due_date_start?: string;
    due_date_end?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ invoices: Invoice[]; total: number }> {
    return apiClient.get('/accounting/invoices', { params: filters });
  }

  async getInvoice(id: string): Promise<Invoice> {
    return apiClient.get(`/accounting/invoices/${id}`);
  }

  async createInvoice(data: Omit<Invoice, 'id' | 'invoice_number' | 'status' | 'created_at'>): Promise<Invoice> {
    return apiClient.post('/accounting/invoices', data);
  }

  async approveInvoice(id: string, notes?: string): Promise<Invoice> {
    return apiClient.post(`/accounting/invoices/${id}/approve`, { notes });
  }

  async payInvoice(id: string, data: {
    payment_method: string;
    payment_reference?: string;
    payment_date?: string;
  }): Promise<Invoice> {
    return apiClient.post(`/accounting/invoices/${id}/pay`, data);
  }

  async voidInvoice(id: string, reason: string): Promise<Invoice> {
    return apiClient.post(`/accounting/invoices/${id}/void`, { reason });
  }

  // ============ BUDGETS ============

  async getBudgets(propertyId?: string): Promise<Budget[]> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/accounting/budgets', { params });
  }

  async getBudget(id: string): Promise<Budget> {
    return apiClient.get(`/accounting/budgets/${id}`);
  }

  async createBudget(data: {
    name: string;
    property_id?: string;
    fiscal_year: number;
    categories: { name: string; account_id?: string; budget_amount: number }[];
  }): Promise<Budget> {
    return apiClient.post('/accounting/budgets', data);
  }

  async updateBudget(id: string, data: Partial<Budget>): Promise<Budget> {
    return apiClient.patch(`/accounting/budgets/${id}`, data);
  }

  async getBudgetVsActual(budgetId: string): Promise<{
    categories: {
      name: string;
      budget: number;
      actual: number;
      variance: number;
      percent_used: number;
    }[];
    total_budget: number;
    total_actual: number;
    total_variance: number;
  }> {
    return apiClient.get(`/accounting/budgets/${budgetId}/vs-actual`);
  }

  // ============ REPORTS ============

  async getIncomeStatement(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
  }): Promise<{
    income: { category: string; amount: number }[];
    expenses: { category: string; amount: number }[];
    total_income: number;
    total_expenses: number;
    net_income: number;
  }> {
    return apiClient.get('/accounting/reports/income-statement', { params });
  }

  async getBalanceSheet(params?: {
    property_id?: string;
    as_of_date?: string;
  }): Promise<{
    assets: { account: string; balance: number }[];
    liabilities: { account: string; balance: number }[];
    equity: { account: string; balance: number }[];
    total_assets: number;
    total_liabilities: number;
    total_equity: number;
  }> {
    return apiClient.get('/accounting/reports/balance-sheet', { params });
  }

  async getCashFlowStatement(params: {
    property_id?: string;
    start_date: string;
    end_date: string;
  }): Promise<{
    operating: { category: string; amount: number }[];
    investing: { category: string; amount: number }[];
    financing: { category: string; amount: number }[];
    net_cash_flow: number;
    beginning_cash: number;
    ending_cash: number;
  }> {
    return apiClient.get('/accounting/reports/cash-flow', { params });
  }

  async getAgedReceivables(): Promise<{
    current: { tenant_name: string; amount: number }[];
    days_1_30: { tenant_name: string; amount: number }[];
    days_31_60: { tenant_name: string; amount: number }[];
    days_61_90: { tenant_name: string; amount: number }[];
    over_90: { tenant_name: string; amount: number }[];
    totals: {
      current: number;
      days_1_30: number;
      days_31_60: number;
      days_61_90: number;
      over_90: number;
      total: number;
    };
  }> {
    return apiClient.get('/accounting/reports/aged-receivables');
  }

  async getAgedPayables(): Promise<{
    current: { vendor_name: string; amount: number }[];
    days_1_30: { vendor_name: string; amount: number }[];
    days_31_60: { vendor_name: string; amount: number }[];
    days_61_90: { vendor_name: string; amount: number }[];
    over_90: { vendor_name: string; amount: number }[];
    totals: {
      current: number;
      days_1_30: number;
      days_31_60: number;
      days_61_90: number;
      over_90: number;
      total: number;
    };
  }> {
    return apiClient.get('/accounting/reports/aged-payables');
  }

  // ============ BANK RECONCILIATION ============

  async getBankTransactions(accountId: string, params?: {
    start_date?: string;
    end_date?: string;
    status?: 'pending' | 'matched' | 'unmatched';
  }): Promise<{
    transactions: {
      id: string;
      date: string;
      description: string;
      amount: number;
      status: string;
      matched_transaction_id?: string;
    }[];
    unreconciled_balance: number;
  }> {
    return apiClient.get(`/accounting/bank-accounts/${accountId}/transactions`, { params });
  }

  async reconcileTransaction(accountId: string, bankTransactionId: string, transactionId: string): Promise<void> {
    return apiClient.post(`/accounting/bank-accounts/${accountId}/reconcile`, {
      bank_transaction_id: bankTransactionId,
      transaction_id: transactionId
    });
  }

  async importBankTransactions(accountId: string, file: File): Promise<{ imported: number; duplicates: number }> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/accounting/bank-accounts/${accountId}/import`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
}

export const accountingApi = new AccountingApi();
export default accountingApi;
