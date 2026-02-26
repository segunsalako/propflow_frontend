// Vendor Management System
// src/features/vendors/VendorsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '../../components/ui/Table';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Vendor {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  category: string;
  services: string[];
  address: string;
  city: string;
  state: string;
  zip: string;
  tax_id: string;
  w9_on_file: boolean;
  insurance_expiry: string;
  license_number: string;
  license_expiry: string;
  rating: number;
  total_jobs: number;
  ytd_payments: number;
  status: 'active' | 'inactive' | 'pending';
  notes: string;
  created_at: string;
}

interface VendorInvoice {
  id: string;
  vendor_id: string;
  vendor_name: string;
  invoice_number: string;
  date: string;
  due_date: string;
  amount: number;
  status: 'pending' | 'approved' | 'paid' | 'disputed';
  property: string;
  work_order_id?: string;
  description: string;
}

export function VendorsPage() {
  const [activeTab, setActiveTab] = useState('vendors');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [invoices, setInvoices] = useState<VendorInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setVendors([
        {
          id: '1',
          company_name: 'ABC Plumbing Services',
          contact_name: 'Mike Johnson',
          email: 'mike@abcplumbing.com',
          phone: '(415) 555-0101',
          category: 'Plumbing',
          services: ['Emergency Repairs', 'Pipe Installation', 'Drain Cleaning', 'Water Heaters'],
          address: '123 Trade St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94102',
          tax_id: '12-3456789',
          w9_on_file: true,
          insurance_expiry: '2026-12-31',
          license_number: 'PLB-123456',
          license_expiry: '2027-06-30',
          rating: 4.8,
          total_jobs: 156,
          ytd_payments: 45600,
          status: 'active',
          notes: 'Preferred vendor for emergency plumbing',
          created_at: '2023-01-15',
        },
        {
          id: '2',
          company_name: 'Elite HVAC Solutions',
          contact_name: 'Sarah Chen',
          email: 'sarah@elitehvac.com',
          phone: '(415) 555-0102',
          category: 'HVAC',
          services: ['AC Repair', 'Heating', 'Installation', 'Maintenance'],
          address: '456 Service Ave',
          city: 'San Francisco',
          state: 'CA',
          zip: '94103',
          tax_id: '98-7654321',
          w9_on_file: true,
          insurance_expiry: '2026-08-15',
          license_number: 'HVAC-789012',
          license_expiry: '2026-12-31',
          rating: 4.9,
          total_jobs: 89,
          ytd_payments: 32400,
          status: 'active',
          notes: '',
          created_at: '2023-03-20',
        },
        {
          id: '3',
          company_name: 'Quick Electric Co',
          contact_name: 'Tom Williams',
          email: 'tom@quickelectric.com',
          phone: '(415) 555-0103',
          category: 'Electrical',
          services: ['Wiring', 'Panel Upgrades', 'Lighting', 'Emergency'],
          address: '789 Power Rd',
          city: 'San Francisco',
          state: 'CA',
          zip: '94104',
          tax_id: '45-6789012',
          w9_on_file: true,
          insurance_expiry: '2026-05-20',
          license_number: 'ELEC-345678',
          license_expiry: '2026-09-30',
          rating: 4.6,
          total_jobs: 72,
          ytd_payments: 28900,
          status: 'active',
          notes: '',
          created_at: '2023-06-10',
        },
        {
          id: '4',
          company_name: 'Green Landscaping',
          contact_name: 'Maria Garcia',
          email: 'maria@greenlandscaping.com',
          phone: '(415) 555-0104',
          category: 'Landscaping',
          services: ['Lawn Care', 'Tree Trimming', 'Irrigation', 'Snow Removal'],
          address: '321 Garden Way',
          city: 'San Francisco',
          state: 'CA',
          zip: '94105',
          tax_id: '67-8901234',
          w9_on_file: false,
          insurance_expiry: '2026-03-10',
          license_number: 'LAND-901234',
          license_expiry: '2027-01-15',
          rating: 4.7,
          total_jobs: 48,
          ytd_payments: 18200,
          status: 'active',
          notes: 'Need updated W9',
          created_at: '2024-01-05',
        },
        {
          id: '5',
          company_name: 'CleanPro Services',
          contact_name: 'David Lee',
          email: 'david@cleanpro.com',
          phone: '(415) 555-0105',
          category: 'Cleaning',
          services: ['Unit Turnover', 'Common Areas', 'Carpet Cleaning', 'Window Washing'],
          address: '555 Clean St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94106',
          tax_id: '89-0123456',
          w9_on_file: true,
          insurance_expiry: '2026-11-30',
          license_number: '',
          license_expiry: '',
          rating: 4.5,
          total_jobs: 234,
          ytd_payments: 52100,
          status: 'active',
          notes: '',
          created_at: '2022-08-20',
        },
      ]);

      setInvoices([
        { id: '1', vendor_id: '1', vendor_name: 'ABC Plumbing Services', invoice_number: 'INV-2026-001', date: '2026-01-08', due_date: '2026-02-07', amount: 850, status: 'pending', property: 'Sunset Apartments', work_order_id: 'WO-001', description: 'Emergency pipe repair - Unit 305' },
        { id: '2', vendor_id: '2', vendor_name: 'Elite HVAC Solutions', invoice_number: 'INV-4521', date: '2026-01-05', due_date: '2026-02-04', amount: 1250, status: 'approved', property: 'Parkview Residences', work_order_id: 'WO-002', description: 'HVAC maintenance - Building A' },
        { id: '3', vendor_id: '5', vendor_name: 'CleanPro Services', invoice_number: 'CP-2026-012', date: '2026-01-10', due_date: '2026-01-25', amount: 450, status: 'paid', property: 'Sunset Apartments', description: 'Unit 203 turnover cleaning' },
        { id: '4', vendor_id: '3', vendor_name: 'Quick Electric Co', invoice_number: 'QE-8892', date: '2026-01-03', due_date: '2026-02-02', amount: 620, status: 'paid', property: 'Downtown Lofts', work_order_id: 'WO-003', description: 'Outlet repair and panel inspection' },
        { id: '5', vendor_id: '4', vendor_name: 'Green Landscaping', invoice_number: 'GL-2026-003', date: '2026-01-12', due_date: '2026-02-11', amount: 1800, status: 'pending', property: 'All Properties', description: 'January landscaping services' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', 'Plumbing', 'HVAC', 'Electrical', 'Landscaping', 'Cleaning', 'General', 'Appliance', 'Roofing', 'Painting'];

  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         v.contact_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || v.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const pendingInvoices = invoices.filter(i => i.status === 'pending' || i.status === 'approved');
  const totalPending = pendingInvoices.reduce((sum, i) => sum + i.amount, 0);
  const ytdPayments = vendors.reduce((sum, v) => sum + v.ytd_payments, 0);

  // Check for expiring documents
  const expiringDocs = vendors.filter(v => {
    const insuranceDate = new Date(v.insurance_expiry);
    const licenseDate = new Date(v.license_expiry);
    const warningDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    return insuranceDate < warningDate || (v.license_expiry && licenseDate < warningDate);
  });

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
        title="Vendors"
        description="Manage vendors, invoices, and compliance"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowInvoiceModal(true)}>
              + Add Invoice
            </Button>
            <Button onClick={() => setShowVendorModal(true)}>
              + Add Vendor
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Vendors</p>
          <p className="text-2xl font-bold">{vendors.filter(v => v.status === 'active').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Invoices</p>
          <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalPending)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">YTD Payments</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(ytdPayments)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Expiring Docs</p>
          <p className="text-2xl font-bold text-red-600">{expiringDocs.length}</p>
        </Card>
      </div>

      {/* Alerts */}
      {expiringDocs.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-yellow-800 flex items-center gap-2">
            ⚠️ Document Expiration Alerts
          </h4>
          <div className="mt-2 space-y-1">
            {expiringDocs.map(v => (
              <p key={v.id} className="text-sm text-yellow-700">
                {v.company_name}: {new Date(v.insurance_expiry) < new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) && `Insurance expires ${formatDate(v.insurance_expiry)}`}
              </p>
            ))}
          </div>
        </div>
      )}

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="vendors">Vendors</Tab>
          <Tab value="invoices">Invoices</Tab>
          <Tab value="1099">1099 Tracking</Tab>
          <Tab value="compliance">Compliance</Tab>
        </TabList>

        {/* Vendors Tab */}
        <TabPanel value="vendors">
          <Card>
            <CardHeader 
              title="Vendor Directory"
              action={
                <div className="flex gap-2">
                  <Input 
                    placeholder="Search vendors..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-48"
                  />
                  <Select
                    options={categories.map(c => ({ value: c, label: c === 'all' ? 'All Categories' : c }))}
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-40"
                  />
                </div>
              }
            />
            
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Vendor</TableHeader>
                  <TableHeader>Category</TableHeader>
                  <TableHeader>Contact</TableHeader>
                  <TableHeader>Rating</TableHeader>
                  <TableHeader>Jobs</TableHeader>
                  <TableHeader>YTD Paid</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredVendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{vendor.company_name}</p>
                        <p className="text-sm text-gray-500">{vendor.contact_name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="gray">{vendor.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{vendor.phone}</p>
                      <p className="text-sm text-gray-500">{vendor.email}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500">★</span>
                        <span>{vendor.rating}</span>
                      </div>
                    </TableCell>
                    <TableCell>{vendor.total_jobs}</TableCell>
                    <TableCell>{formatCurrency(vendor.ytd_payments)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant={vendor.status === 'active' ? 'success' : 'gray'}>{vendor.status}</Badge>
                        {!vendor.w9_on_file && <Badge variant="warning" size="sm">Missing W9</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedVendor(vendor)}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Invoices Tab */}
        <TabPanel value="invoices">
          <Card>
            <CardHeader 
              title="Vendor Invoices"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'approved', label: 'Approved' },
                      { value: 'paid', label: 'Paid' },
                    ]}
                    className="w-32"
                  />
                  <Button onClick={() => setShowInvoiceModal(true)}>+ Add Invoice</Button>
                </div>
              }
            />
            
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Invoice #</TableHeader>
                  <TableHeader>Vendor</TableHeader>
                  <TableHeader>Description</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader>Amount</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono">{invoice.invoice_number}</TableCell>
                    <TableCell>{invoice.vendor_name}</TableCell>
                    <TableCell className="max-w-xs truncate">{invoice.description}</TableCell>
                    <TableCell>{invoice.property}</TableCell>
                    <TableCell>{formatDate(invoice.date)}</TableCell>
                    <TableCell>{formatDate(invoice.due_date)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(invoice.amount)}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          invoice.status === 'paid' ? 'success' : 
                          invoice.status === 'approved' ? 'info' : 
                          invoice.status === 'disputed' ? 'danger' : 'warning'
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {invoice.status === 'pending' && (
                          <Button variant="ghost" size="sm">Approve</Button>
                        )}
                        {invoice.status === 'approved' && (
                          <Button variant="ghost" size="sm">Pay</Button>
                        )}
                        <Button variant="ghost" size="sm">View</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* 1099 Tracking Tab */}
        <TabPanel value="1099">
          <Card>
            <CardHeader 
              title="1099 Tracking - Tax Year 2025"
              action={
                <div className="flex gap-2">
                  <Button variant="outline">Export 1099s</Button>
                  <Button variant="outline">Generate 1099-NEC</Button>
                </div>
              }
            />
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-blue-800 text-sm">
                📋 Vendors paid $600 or more require 1099-NEC forms. Due date: January 31, 2026.
              </p>
            </div>

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Vendor</TableHeader>
                  <TableHeader>Tax ID</TableHeader>
                  <TableHeader>W9 Status</TableHeader>
                  <TableHeader>Total Payments</TableHeader>
                  <TableHeader>1099 Required</TableHeader>
                  <TableHeader>1099 Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {vendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <p className="font-medium">{vendor.company_name}</p>
                      <p className="text-sm text-gray-500">{vendor.address}, {vendor.city}, {vendor.state}</p>
                    </TableCell>
                    <TableCell className="font-mono">{vendor.tax_id || '—'}</TableCell>
                    <TableCell>
                      <Badge variant={vendor.w9_on_file ? 'success' : 'danger'}>
                        {vendor.w9_on_file ? 'On File' : 'Missing'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(vendor.ytd_payments)}</TableCell>
                    <TableCell>
                      {vendor.ytd_payments >= 600 ? (
                        <Badge variant="warning">Yes</Badge>
                      ) : (
                        <Badge variant="gray">No</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {vendor.ytd_payments >= 600 ? (
                        <Badge variant="info">Pending</Badge>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">Generate</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Compliance Tab */}
        <TabPanel value="compliance">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Insurance Tracking" />
              <div className="space-y-3">
                {vendors.map((vendor) => (
                  <div key={vendor.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{vendor.company_name}</p>
                      <p className="text-sm text-gray-500">Expires: {formatDate(vendor.insurance_expiry)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {new Date(vendor.insurance_expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) ? (
                        <Badge variant="danger">Expiring Soon</Badge>
                      ) : new Date(vendor.insurance_expiry) < new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) ? (
                        <Badge variant="warning">60 Days</Badge>
                      ) : (
                        <Badge variant="success">Current</Badge>
                      )}
                      <Button variant="ghost" size="sm">Request</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="License Tracking" />
              <div className="space-y-3">
                {vendors.filter(v => v.license_number).map((vendor) => (
                  <div key={vendor.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{vendor.company_name}</p>
                      <p className="text-sm text-gray-500">
                        {vendor.license_number} • Expires: {formatDate(vendor.license_expiry)}
                      </p>
                    </div>
                    <Badge 
                      variant={
                        new Date(vendor.license_expiry) < new Date() ? 'danger' :
                        new Date(vendor.license_expiry) < new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) ? 'warning' : 'success'
                      }
                    >
                      {new Date(vendor.license_expiry) < new Date() ? 'Expired' : 'Current'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="W9 Status" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {vendors.map((vendor) => (
                  <div key={vendor.id} className={`p-3 rounded-lg border ${vendor.w9_on_file ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <p className="font-medium text-sm">{vendor.company_name}</p>
                    <div className="flex items-center justify-between mt-2">
                      <Badge variant={vendor.w9_on_file ? 'success' : 'danger'} size="sm">
                        {vendor.w9_on_file ? 'On File' : 'Missing'}
                      </Badge>
                      {!vendor.w9_on_file && (
                        <Button variant="ghost" size="sm">Request</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Add/Edit Vendor Modal */}
      <Modal 
        isOpen={showVendorModal || !!selectedVendor} 
        onClose={() => { setShowVendorModal(false); setSelectedVendor(null); }}
        title={selectedVendor ? 'Edit Vendor' : 'Add Vendor'}
        size="lg"
      >
        <VendorForm 
          vendor={selectedVendor}
          onClose={() => { setShowVendorModal(false); setSelectedVendor(null); }}
        />
      </Modal>

      {/* Add Invoice Modal */}
      <Modal 
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        title="Add Invoice"
      >
        <InvoiceForm vendors={vendors} onClose={() => setShowInvoiceModal(false)} />
      </Modal>
    </div>
  );
}

function VendorForm({ vendor, onClose }: { vendor: Vendor | null; onClose: () => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Company Name *" defaultValue={vendor?.company_name} />
        <Select
          label="Category *"
          options={[
            { value: 'Plumbing', label: 'Plumbing' },
            { value: 'HVAC', label: 'HVAC' },
            { value: 'Electrical', label: 'Electrical' },
            { value: 'Landscaping', label: 'Landscaping' },
            { value: 'Cleaning', label: 'Cleaning' },
            { value: 'General', label: 'General Contractor' },
            { value: 'Appliance', label: 'Appliance Repair' },
            { value: 'Roofing', label: 'Roofing' },
            { value: 'Painting', label: 'Painting' },
          ]}
          value={vendor?.category || ''}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <Input label="Contact Name *" defaultValue={vendor?.contact_name} />
        <Input label="Phone *" type="tel" defaultValue={vendor?.phone} />
      </div>

      <Input label="Email" type="email" defaultValue={vendor?.email} />
      
      <div className="grid grid-cols-4 gap-4">
        <Input label="Address" className="col-span-2" defaultValue={vendor?.address} />
        <Input label="City" defaultValue={vendor?.city} />
        <Input label="State" defaultValue={vendor?.state} />
      </div>

      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Tax & Compliance</h4>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Tax ID (EIN/SSN)" defaultValue={vendor?.tax_id} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">W9 on File</label>
            <div className="flex items-center gap-4 mt-2">
              <label className="flex items-center gap-2">
                <input type="radio" name="w9" defaultChecked={vendor?.w9_on_file} /> Yes
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="w9" defaultChecked={!vendor?.w9_on_file} /> No
              </label>
            </div>
          </div>
          <Input label="License Number" defaultValue={vendor?.license_number} />
          <Input label="License Expiry" type="date" defaultValue={vendor?.license_expiry} />
          <Input label="Insurance Expiry" type="date" defaultValue={vendor?.insurance_expiry} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea className="w-full p-2 border rounded-lg" rows={2} defaultValue={vendor?.notes} />
      </div>

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button>{vendor ? 'Update Vendor' : 'Add Vendor'}</Button>
      </ModalFooter>
    </div>
  );
}

function InvoiceForm({ vendors, onClose }: { vendors: Vendor[]; onClose: () => void }) {
  return (
    <div className="space-y-4">
      <Select
        label="Vendor *"
        options={[
          { value: '', label: 'Select vendor...' },
          ...vendors.map(v => ({ value: v.id, label: v.company_name }))
        ]}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Invoice Number *" />
        <Input label="Amount *" type="number" placeholder="$" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Invoice Date *" type="date" />
        <Input label="Due Date *" type="date" />
      </div>
      <Select
        label="Property"
        options={[
          { value: '', label: 'Select property...' },
          { value: '1', label: 'Sunset Apartments' },
          { value: '2', label: 'Parkview Residences' },
          { value: '3', label: 'Downtown Lofts' },
          { value: 'all', label: 'All Properties' },
        ]}
      />
      <Input label="Work Order (optional)" placeholder="WO-XXXX" />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="Describe the work performed..." />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Attach Invoice</label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
          <p className="text-gray-500 text-sm">Drop file or click to upload</p>
        </div>
      </div>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button>Add Invoice</Button>
      </ModalFooter>
    </div>
  );
}

export default VendorsPage;
