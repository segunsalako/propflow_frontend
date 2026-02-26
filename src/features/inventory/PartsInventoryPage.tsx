// Maintenance Parts Inventory
// src/features/inventory/PartsInventoryPage.tsx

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

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'plumbing' | 'electrical' | 'hvac' | 'appliances' | 'hardware' | 'paint' | 'cleaning' | 'other';
  description?: string;
  location: string;
  quantity: number;
  min_quantity: number;
  unit_cost: number;
  supplier?: string;
  supplier_sku?: string;
  last_ordered?: string;
  last_used?: string;
  property_id?: string;
  property_name?: string;
}

interface InventoryTransaction {
  id: string;
  item_id: string;
  item_name: string;
  type: 'received' | 'used' | 'returned' | 'adjusted' | 'transferred';
  quantity: number;
  work_order_id?: string;
  work_order_title?: string;
  property_name?: string;
  unit?: string;
  performed_by: string;
  date: string;
  notes?: string;
}

interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier: string;
  items: Array<{
    item_id: string;
    item_name: string;
    quantity: number;
    unit_cost: number;
  }>;
  total_amount: number;
  status: 'draft' | 'submitted' | 'approved' | 'ordered' | 'received' | 'cancelled';
  created_date: string;
  expected_date?: string;
  received_date?: string;
  created_by: string;
}

export function PartsInventoryPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showUseModal, setShowUseModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setItems([
        { id: '1', sku: 'PLM-001', name: 'Toilet Fill Valve', category: 'plumbing', location: 'Main Storage', quantity: 12, min_quantity: 5, unit_cost: 15.99, supplier: 'HD Supply', last_used: '2026-01-10' },
        { id: '2', sku: 'PLM-002', name: 'Faucet Cartridge (Moen)', category: 'plumbing', location: 'Main Storage', quantity: 8, min_quantity: 4, unit_cost: 24.99, supplier: 'HD Supply', last_used: '2026-01-08' },
        { id: '3', sku: 'PLM-003', name: 'Garbage Disposal 1/2 HP', category: 'plumbing', location: 'Main Storage', quantity: 2, min_quantity: 2, unit_cost: 89.99, supplier: 'HD Supply', last_ordered: '2025-12-15' },
        { id: '4', sku: 'ELC-001', name: 'GFCI Outlet', category: 'electrical', location: 'Main Storage', quantity: 15, min_quantity: 10, unit_cost: 12.99, supplier: 'Grainger', last_used: '2026-01-05' },
        { id: '5', sku: 'ELC-002', name: 'Light Switch', category: 'electrical', location: 'Main Storage', quantity: 20, min_quantity: 10, unit_cost: 3.99, supplier: 'Grainger' },
        { id: '6', sku: 'ELC-003', name: 'Smoke Detector (Battery)', category: 'electrical', location: 'Main Storage', quantity: 8, min_quantity: 10, unit_cost: 19.99, supplier: 'Grainger', last_used: '2026-01-10' },
        { id: '7', sku: 'HVC-001', name: 'HVAC Filter 20x25x1', category: 'hvac', location: 'Main Storage', quantity: 50, min_quantity: 20, unit_cost: 8.99, supplier: 'FilterBuy', last_used: '2026-01-01' },
        { id: '8', sku: 'HVC-002', name: 'Thermostat (Smart)', category: 'hvac', location: 'Main Storage', quantity: 3, min_quantity: 2, unit_cost: 149.99, supplier: 'HD Supply' },
        { id: '9', sku: 'APP-001', name: 'Refrigerator Water Filter', category: 'appliances', location: 'Main Storage', quantity: 6, min_quantity: 4, unit_cost: 34.99, supplier: 'ApplianceParts' },
        { id: '10', sku: 'HRD-001', name: 'Door Lock (Kwikset)', category: 'hardware', location: 'Main Storage', quantity: 4, min_quantity: 3, unit_cost: 45.99, supplier: 'HD Supply' },
        { id: '11', sku: 'PNT-001', name: 'Paint - Eggshell White (Gal)', category: 'paint', location: 'Paint Storage', quantity: 10, min_quantity: 5, unit_cost: 32.99, supplier: 'Sherwin Williams' },
        { id: '12', sku: 'CLN-001', name: 'Carpet Cleaner Solution', category: 'cleaning', location: 'Cleaning Closet', quantity: 5, min_quantity: 3, unit_cost: 24.99, supplier: 'Grainger' },
      ]);

      setTransactions([
        { id: '1', item_id: '1', item_name: 'Toilet Fill Valve', type: 'used', quantity: 1, work_order_id: '1001', work_order_title: 'Running toilet - Unit 305', property_name: 'Sunset Apartments', unit: '305', performed_by: 'Mike Rodriguez', date: '2026-01-10' },
        { id: '2', item_id: '6', item_name: 'Smoke Detector (Battery)', type: 'used', quantity: 5, work_order_id: '1002', work_order_title: 'Annual smoke detector replacement', property_name: 'Sunset Apartments', performed_by: 'Tom Wilson', date: '2026-01-10' },
        { id: '3', item_id: '7', item_name: 'HVAC Filter 20x25x1', type: 'used', quantity: 12, work_order_id: '1003', work_order_title: 'Quarterly filter change - Building A', property_name: 'Parkview Residences', performed_by: 'Sarah Chen', date: '2026-01-01' },
        { id: '4', item_id: '4', item_name: 'GFCI Outlet', type: 'received', quantity: 20, performed_by: 'Jane Admin', date: '2025-12-28', notes: 'PO #2025-0145' },
        { id: '5', item_id: '2', item_name: 'Faucet Cartridge (Moen)', type: 'used', quantity: 1, work_order_id: '998', work_order_title: 'Leaky faucet - Unit 203', property_name: 'Sunset Apartments', unit: '203', performed_by: 'Mike Rodriguez', date: '2026-01-08' },
      ]);

      setPurchaseOrders([
        {
          id: '1',
          po_number: 'PO-2026-0001',
          supplier: 'HD Supply',
          items: [
            { item_id: '3', item_name: 'Garbage Disposal 1/2 HP', quantity: 3, unit_cost: 89.99 },
            { item_id: '10', item_name: 'Door Lock (Kwikset)', quantity: 5, unit_cost: 45.99 },
          ],
          total_amount: 499.92,
          status: 'ordered',
          created_date: '2026-01-08',
          expected_date: '2026-01-15',
          created_by: 'Jane Admin',
        },
        {
          id: '2',
          po_number: 'PO-2026-0002',
          supplier: 'Grainger',
          items: [
            { item_id: '6', item_name: 'Smoke Detector (Battery)', quantity: 20, unit_cost: 19.99 },
          ],
          total_amount: 399.80,
          status: 'received',
          created_date: '2025-12-20',
          expected_date: '2025-12-28',
          received_date: '2025-12-27',
          created_by: 'Jane Admin',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: InventoryItem['category']) => {
    const icons: Record<string, string> = {
      plumbing: '🔧',
      electrical: '⚡',
      hvac: '❄️',
      appliances: '🔌',
      hardware: '🔨',
      paint: '🎨',
      cleaning: '🧹',
      other: '📦',
    };
    return icons[category];
  };

  const lowStockItems = items.filter(i => i.quantity <= i.min_quantity);
  const totalValue = items.reduce((sum, i) => sum + (i.quantity * i.unit_cost), 0);
  const recentUsage = transactions.filter(t => t.type === 'used').length;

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
        title="Parts Inventory"
        description="Manage maintenance supplies and parts"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowPOModal(true)}>
              📋 Create PO
            </Button>
            <Button onClick={() => setShowItemModal(true)}>
              + Add Item
            </Button>
          </div>
        }
      />

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-medium text-yellow-800">{lowStockItems.length} Item(s) Low on Stock</p>
              <p className="text-sm text-yellow-600">
                {lowStockItems.slice(0, 3).map(i => i.name).join(', ')}
                {lowStockItems.length > 3 && ` and ${lowStockItems.length - 3} more`}
              </p>
            </div>
          </div>
          <Button size="sm">Reorder Items</Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-bold">{items.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Low Stock</p>
          <p className="text-2xl font-bold text-yellow-600">{lowStockItems.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Inventory Value</p>
          <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Items Used (30d)</p>
          <p className="text-2xl font-bold text-blue-600">{recentUsage}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Orders</p>
          <p className="text-2xl font-bold">{purchaseOrders.filter(p => p.status === 'ordered').length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="inventory">Inventory</Tab>
          <Tab value="transactions">Transactions</Tab>
          <Tab value="orders">Purchase Orders</Tab>
          <Tab value="suppliers">Suppliers</Tab>
        </TabList>

        {/* Inventory Tab */}
        <TabPanel value="inventory">
          <Card>
            <CardHeader 
              title="Parts & Supplies"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Categories' },
                      { value: 'plumbing', label: '🔧 Plumbing' },
                      { value: 'electrical', label: '⚡ Electrical' },
                      { value: 'hvac', label: '❄️ HVAC' },
                      { value: 'appliances', label: '🔌 Appliances' },
                      { value: 'hardware', label: '🔨 Hardware' },
                    ]}
                    className="w-40"
                  />
                  <Input placeholder="Search..." className="w-48" />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>SKU</TableHeader>
                  <TableHeader>Item</TableHeader>
                  <TableHeader>Category</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Qty</TableHeader>
                  <TableHeader>Min Qty</TableHeader>
                  <TableHeader>Unit Cost</TableHeader>
                  <TableHeader>Value</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => {
                  const isLow = item.quantity <= item.min_quantity;
                  return (
                    <TableRow key={item.id} className={isLow ? 'bg-yellow-50' : ''}>
                      <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          {item.supplier && <p className="text-xs text-gray-500">{item.supplier}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          {getCategoryIcon(item.category)}
                          <span className="capitalize">{item.category}</span>
                        </span>
                      </TableCell>
                      <TableCell>{item.location}</TableCell>
                      <TableCell>
                        <span className={isLow ? 'text-red-600 font-bold' : ''}>
                          {item.quantity}
                        </span>
                        {isLow && <Badge variant="danger" size="sm" className="ml-2">Low</Badge>}
                      </TableCell>
                      <TableCell>{item.min_quantity}</TableCell>
                      <TableCell>{formatCurrency(item.unit_cost)}</TableCell>
                      <TableCell>{formatCurrency(item.quantity * item.unit_cost)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedItem(item);
                              setShowUseModal(true);
                            }}
                          >
                            Use
                          </Button>
                          <Button variant="ghost" size="sm">Edit</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Transactions Tab */}
        <TabPanel value="transactions">
          <Card>
            <CardHeader 
              title="Inventory Transactions"
              action={
                <div className="flex gap-2">
                  <Input type="date" className="w-36" />
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'used', label: 'Used' },
                      { value: 'received', label: 'Received' },
                      { value: 'adjusted', label: 'Adjusted' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Item</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Quantity</TableHeader>
                  <TableHeader>Work Order</TableHeader>
                  <TableHeader>Property/Unit</TableHeader>
                  <TableHeader>By</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>{formatDate(tx.date)}</TableCell>
                    <TableCell className="font-medium">{tx.item_name}</TableCell>
                    <TableCell>
                      <Badge variant={
                        tx.type === 'used' ? 'warning' :
                        tx.type === 'received' ? 'success' :
                        tx.type === 'returned' ? 'info' : 'gray'
                      }>
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell className={tx.type === 'used' ? 'text-red-600' : 'text-green-600'}>
                      {tx.type === 'used' ? '-' : '+'}{tx.quantity}
                    </TableCell>
                    <TableCell>
                      {tx.work_order_id ? (
                        <div>
                          <p className="text-sm">#{tx.work_order_id}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[200px]">{tx.work_order_title}</p>
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      {tx.property_name ? (
                        <div>
                          <p>{tx.property_name}</p>
                          {tx.unit && <p className="text-sm text-gray-500">Unit {tx.unit}</p>}
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>{tx.performed_by}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Purchase Orders Tab */}
        <TabPanel value="orders">
          <Card>
            <CardHeader 
              title="Purchase Orders"
              action={<Button size="sm" onClick={() => setShowPOModal(true)}>+ New PO</Button>}
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>PO #</TableHeader>
                  <TableHeader>Supplier</TableHeader>
                  <TableHeader>Items</TableHeader>
                  <TableHeader>Total</TableHeader>
                  <TableHeader>Created</TableHeader>
                  <TableHeader>Expected</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {purchaseOrders.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-mono">{po.po_number}</TableCell>
                    <TableCell>{po.supplier}</TableCell>
                    <TableCell>
                      <div>
                        {po.items.slice(0, 2).map((item, i) => (
                          <p key={i} className="text-sm">{item.quantity}x {item.item_name}</p>
                        ))}
                        {po.items.length > 2 && (
                          <p className="text-xs text-gray-500">+{po.items.length - 2} more items</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(po.total_amount)}</TableCell>
                    <TableCell>{formatDate(po.created_date)}</TableCell>
                    <TableCell>{po.expected_date ? formatDate(po.expected_date) : '-'}</TableCell>
                    <TableCell>
                      <Badge variant={
                        po.status === 'received' ? 'success' :
                        po.status === 'ordered' ? 'info' :
                        po.status === 'approved' ? 'info' :
                        po.status === 'cancelled' ? 'danger' : 'gray'
                      }>
                        {po.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {po.status === 'ordered' && (
                          <Button variant="outline" size="sm">Mark Received</Button>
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

        {/* Suppliers Tab */}
        <TabPanel value="suppliers">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {['HD Supply', 'Grainger', 'FilterBuy', 'Sherwin Williams', 'ApplianceParts'].map((supplier) => (
              <Card key={supplier}>
                <h4 className="font-semibold mb-3">{supplier}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Items from supplier:</span>
                    <span>{items.filter(i => i.supplier === supplier).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total value:</span>
                    <span>{formatCurrency(items.filter(i => i.supplier === supplier).reduce((sum, i) => sum + (i.quantity * i.unit_cost), 0))}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Button variant="outline" size="sm" className="flex-1">View Items</Button>
                  <Button variant="ghost" size="sm">Edit</Button>
                </div>
              </Card>
            ))}
            <Card className="border-dashed flex items-center justify-center min-h-[150px] cursor-pointer hover:border-blue-300">
              <div className="text-center text-gray-400">
                <p className="text-3xl mb-2">+</p>
                <p>Add Supplier</p>
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Add Item Modal */}
      <Modal 
        isOpen={showItemModal} 
        onClose={() => setShowItemModal(false)}
        title="Add Inventory Item"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="SKU *" placeholder="e.g., PLM-004" />
            <Select
              label="Category *"
              options={[
                { value: 'plumbing', label: '🔧 Plumbing' },
                { value: 'electrical', label: '⚡ Electrical' },
                { value: 'hvac', label: '❄️ HVAC' },
                { value: 'appliances', label: '🔌 Appliances' },
                { value: 'hardware', label: '🔨 Hardware' },
                { value: 'paint', label: '🎨 Paint' },
                { value: 'cleaning', label: '🧹 Cleaning' },
                { value: 'other', label: '📦 Other' },
              ]}
            />
          </div>
          <Input label="Item Name *" placeholder="e.g., Toilet Fill Valve" />
          <Input label="Description" placeholder="Optional description" />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Initial Quantity" type="number" defaultValue="0" />
            <Input label="Min Quantity" type="number" defaultValue="5" />
            <Input label="Unit Cost" type="number" placeholder="$" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Location" placeholder="e.g., Main Storage" />
            <Input label="Supplier" placeholder="e.g., HD Supply" />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowItemModal(false)}>Cancel</Button>
            <Button>Add Item</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Use Item Modal */}
      <Modal 
        isOpen={showUseModal} 
        onClose={() => { setShowUseModal(false); setSelectedItem(null); }}
        title="Use Inventory Item"
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium">{selectedItem.name}</h4>
              <p className="text-sm text-gray-500">SKU: {selectedItem.sku}</p>
              <p className="text-sm text-gray-500">Available: {selectedItem.quantity}</p>
            </div>
            <Input label="Quantity to Use *" type="number" defaultValue="1" max={selectedItem.quantity} />
            <Select
              label="Work Order (Optional)"
              options={[
                { value: '', label: 'No work order' },
                { value: '1001', label: '#1001 - Running toilet - Unit 305' },
                { value: '1002', label: '#1002 - Leaky faucet - Unit 203' },
              ]}
            />
            <Select
              label="Property"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
            <Input label="Unit (Optional)" placeholder="e.g., 305" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={2} />
            </div>
            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowUseModal(false); setSelectedItem(null); }}>Cancel</Button>
              <Button>Record Usage</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Create PO Modal */}
      <Modal 
        isOpen={showPOModal} 
        onClose={() => setShowPOModal(false)}
        title="Create Purchase Order"
        size="lg"
      >
        <div className="space-y-4">
          <Select
            label="Supplier *"
            options={[
              { value: '', label: 'Select supplier...' },
              { value: 'HD Supply', label: 'HD Supply' },
              { value: 'Grainger', label: 'Grainger' },
              { value: 'FilterBuy', label: 'FilterBuy' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
            <div className="space-y-2">
              {lowStockItems.map((item) => (
                <label key={item.id} className="flex items-center gap-3 p-2 border rounded-lg">
                  <input type="checkbox" className="rounded" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-gray-500">Current: {item.quantity} / Min: {item.min_quantity}</p>
                  </div>
                  <Input type="number" className="w-20" defaultValue={item.min_quantity * 2} />
                </label>
              ))}
            </div>
          </div>
          <Input label="Expected Delivery Date" type="date" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPOModal(false)}>Cancel</Button>
            <Button variant="outline">Save as Draft</Button>
            <Button>Create PO</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default PartsInventoryPage;
