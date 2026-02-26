// Marketing & Listing Syndication
// src/features/marketing/MarketingPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate, formatRelativeTime } from '../../lib/utils';

interface Listing {
  id: string;
  unit_id: string;
  unit_number: string;
  property_name: string;
  property_address: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent: number;
  deposit: number;
  available_date: string;
  status: 'active' | 'pending' | 'paused' | 'rented';
  photos: string[];
  description: string;
  amenities: string[];
  pet_policy: string;
  syndications: Array<{
    platform: string;
    status: 'active' | 'pending' | 'error';
    listing_url?: string;
    views: number;
    inquiries: number;
  }>;
  created_at: string;
}

interface SyndicationPlatform {
  id: string;
  name: string;
  logo: string;
  connected: boolean;
  active_listings: number;
  total_views: number;
  total_inquiries: number;
}

export function MarketingPage() {
  const [activeTab, setActiveTab] = useState('listings');
  const [listings, setListings] = useState<Listing[]>([]);
  const [platforms, setPlatforms] = useState<SyndicationPlatform[]>([]);
  const [loading, setLoading] = useState(true);
  const [showListingModal, setShowListingModal] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Demo data
      setListings([
        {
          id: '1',
          unit_id: '1',
          unit_number: '203',
          property_name: 'Sunset Apartments',
          property_address: '456 Sunset Blvd, San Francisco, CA',
          bedrooms: 2,
          bathrooms: 2,
          sqft: 950,
          rent: 3100,
          deposit: 3100,
          available_date: '2026-02-01',
          status: 'active',
          photos: ['/placeholder1.jpg', '/placeholder2.jpg', '/placeholder3.jpg'],
          description: 'Beautiful 2BR/2BA apartment with stunning views...',
          amenities: ['In-Unit Laundry', 'Dishwasher', 'Parking', 'Gym', 'Pool'],
          pet_policy: 'Cats OK, Dogs OK (under 50 lbs)',
          syndications: [
            { platform: 'Zillow', status: 'active', listing_url: 'https://zillow.com/...', views: 1250, inquiries: 15 },
            { platform: 'Apartments.com', status: 'active', listing_url: 'https://apartments.com/...', views: 890, inquiries: 8 },
            { platform: 'Trulia', status: 'active', views: 420, inquiries: 5 },
            { platform: 'Craigslist', status: 'pending', views: 0, inquiries: 0 },
          ],
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          unit_id: '2',
          unit_number: '105',
          property_name: 'Parkview Residences',
          property_address: '789 Park Ave, San Francisco, CA',
          bedrooms: 1,
          bathrooms: 1,
          sqft: 650,
          rent: 2200,
          deposit: 2200,
          available_date: '2026-01-15',
          status: 'active',
          photos: ['/placeholder1.jpg', '/placeholder2.jpg'],
          description: 'Cozy 1BR apartment in prime location...',
          amenities: ['Laundry On-Site', 'Parking', 'Gym'],
          pet_policy: 'No Pets',
          syndications: [
            { platform: 'Zillow', status: 'active', views: 650, inquiries: 9 },
            { platform: 'Apartments.com', status: 'active', views: 420, inquiries: 4 },
          ],
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ]);

      setPlatforms([
        { id: '1', name: 'Zillow', logo: '🏠', connected: true, active_listings: 2, total_views: 1900, total_inquiries: 24 },
        { id: '2', name: 'Apartments.com', logo: '🏢', connected: true, active_listings: 2, total_views: 1310, total_inquiries: 12 },
        { id: '3', name: 'Trulia', logo: '🏡', connected: true, active_listings: 1, total_views: 420, total_inquiries: 5 },
        { id: '4', name: 'Craigslist', logo: '📝', connected: true, active_listings: 0, total_views: 0, total_inquiries: 0 },
        { id: '5', name: 'Facebook Marketplace', logo: '📘', connected: false, active_listings: 0, total_views: 0, total_inquiries: 0 },
        { id: '6', name: 'Realtor.com', logo: '🔑', connected: false, active_listings: 0, total_views: 0, total_inquiries: 0 },
        { id: '7', name: 'Hotpads', logo: '📍', connected: false, active_listings: 0, total_views: 0, total_inquiries: 0 },
        { id: '8', name: 'Rent.com', logo: '🏘️', connected: false, active_listings: 0, total_views: 0, total_inquiries: 0 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const totalViews = listings.reduce((sum, l) => sum + l.syndications.reduce((s, sy) => s + sy.views, 0), 0);
  const totalInquiries = listings.reduce((sum, l) => sum + l.syndications.reduce((s, sy) => s + sy.inquiries, 0), 0);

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
        title="Marketing"
        description="Listing syndication and vacancy marketing"
        actions={
          <Button onClick={() => setShowListingModal(true)}>+ Create Listing</Button>
        }
      />

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Listings</p>
          <p className="text-2xl font-bold text-gray-900">{listings.filter(l => l.status === 'active').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Views (30d)</p>
          <p className="text-2xl font-bold text-blue-600">{totalViews.toLocaleString()}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Inquiries</p>
          <p className="text-2xl font-bold text-green-600">{totalInquiries}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Conversion Rate</p>
          <p className="text-2xl font-bold text-purple-600">{((totalInquiries / totalViews) * 100).toFixed(1)}%</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="listings">Listings</Tab>
          <Tab value="platforms">Syndication Platforms</Tab>
          <Tab value="website">Property Website</Tab>
          <Tab value="social">Social Media</Tab>
        </TabList>

        {/* Listings Tab */}
        <TabPanel value="listings">
          <Card>
            <CardHeader 
              title="Active Listings" 
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'active', label: 'Active' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'paused', label: 'Paused' },
                    ]}
                    className="w-32"
                  />
                  <Input placeholder="Search listings..." className="w-48" />
                </div>
              }
            />
            
            <div className="space-y-4">
              {listings.map((listing) => (
                <div key={listing.id} className="border rounded-lg p-4">
                  <div className="flex gap-4">
                    {/* Photo */}
                    <div className="w-32 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-4xl">🏠</span>
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">Unit {listing.unit_number} - {listing.property_name}</h3>
                          <p className="text-sm text-gray-500">{listing.property_address}</p>
                        </div>
                        <Badge variant={listing.status === 'active' ? 'success' : listing.status === 'pending' ? 'warning' : 'gray'}>
                          {listing.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span>{listing.bedrooms}BR / {listing.bathrooms}BA</span>
                        <span>{listing.sqft} sq ft</span>
                        <span className="font-semibold text-blue-600">{formatCurrency(listing.rent)}/mo</span>
                        <span className="text-gray-500">Available {formatDate(listing.available_date)}</span>
                      </div>

                      {/* Syndication Status */}
                      <div className="flex items-center gap-2 mt-3">
                        {listing.syndications.map((syn) => (
                          <div 
                            key={syn.platform} 
                            className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${
                              syn.status === 'active' ? 'bg-green-100 text-green-700' :
                              syn.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}
                          >
                            <span>{syn.platform}</span>
                            {syn.status === 'active' && <span>({syn.views} views)</span>}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <Button size="sm" variant="outline" onClick={() => setSelectedListing(listing)}>Edit</Button>
                      <Button size="sm" variant="outline">Preview</Button>
                      <Button size="sm" variant="ghost">Pause</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Syndication Platforms Tab */}
        <TabPanel value="platforms">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {platforms.map((platform) => (
              <Card key={platform.id}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{platform.logo}</span>
                  <div>
                    <h3 className="font-semibold">{platform.name}</h3>
                    <Badge variant={platform.connected ? 'success' : 'gray'} size="sm">
                      {platform.connected ? 'Connected' : 'Not Connected'}
                    </Badge>
                  </div>
                </div>
                
                {platform.connected ? (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-center mb-4">
                      <div>
                        <p className="text-lg font-bold">{platform.active_listings}</p>
                        <p className="text-xs text-gray-500">Listings</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold">{platform.total_views.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">Views</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold">{platform.total_inquiries}</p>
                        <p className="text-xs text-gray-500">Inquiries</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">Settings</Button>
                      <Button variant="ghost" size="sm">Disconnect</Button>
                    </div>
                  </>
                ) : (
                  <Button className="w-full">Connect</Button>
                )}
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Property Website Tab */}
        <TabPanel value="website">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader title="Property Websites" action={<Button size="sm">+ Create Website</Button>} />
              
              <div className="space-y-4">
                {[
                  { name: 'Sunset Apartments', url: 'sunset-apartments.propflow.io', status: 'live', visitors: 1240 },
                  { name: 'Parkview Residences', url: 'parkview.propflow.io', status: 'live', visitors: 890 },
                ].map((site) => (
                  <div key={site.url} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{site.name}</h4>
                      <a href={`https://${site.url}`} target="_blank" className="text-sm text-blue-600 hover:underline">
                        {site.url}
                      </a>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">{site.visitors}</p>
                        <p className="text-xs text-gray-500">visitors/mo</p>
                      </div>
                      <Badge variant="success">{site.status}</Badge>
                      <Button variant="outline" size="sm">Edit</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Website Features" />
              <div className="space-y-3">
                {[
                  { feature: 'Custom Domain', enabled: true },
                  { feature: 'Virtual Tours', enabled: true },
                  { feature: 'Online Applications', enabled: true },
                  { feature: 'Self-Scheduling Tours', enabled: true },
                  { feature: 'Live Chat Widget', enabled: false },
                  { feature: 'SEO Optimization', enabled: true },
                  { feature: 'Google Analytics', enabled: true },
                ].map((item) => (
                  <div key={item.feature} className="flex items-center justify-between">
                    <span className="text-sm">{item.feature}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={item.enabled} className="sr-only peer" readOnly />
                      <div className="w-9 h-5 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Social Media Tab */}
        <TabPanel value="social">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Connected Accounts" />
              <div className="space-y-3">
                {[
                  { platform: 'Facebook', icon: '📘', connected: true, followers: '2.4K' },
                  { platform: 'Instagram', icon: '📸', connected: true, followers: '1.8K' },
                  { platform: 'Twitter/X', icon: '🐦', connected: false },
                  { platform: 'LinkedIn', icon: '💼', connected: false },
                ].map((account) => (
                  <div key={account.platform} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{account.icon}</span>
                      <div>
                        <p className="font-medium">{account.platform}</p>
                        {account.connected && (
                          <p className="text-sm text-gray-500">{account.followers} followers</p>
                        )}
                      </div>
                    </div>
                    <Button variant={account.connected ? 'outline' : 'default'} size="sm">
                      {account.connected ? 'Manage' : 'Connect'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Schedule Post" />
              <div className="space-y-4">
                <Select
                  label="Platform"
                  options={[
                    { value: 'facebook', label: 'Facebook' },
                    { value: 'instagram', label: 'Instagram' },
                    { value: 'all', label: 'All Platforms' },
                  ]}
                />
                <Select
                  label="Listing"
                  options={[
                    { value: '', label: 'Select listing...' },
                    ...listings.map(l => ({ value: l.id, label: `Unit ${l.unit_number} - ${l.property_name}` }))
                  ]}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
                  <textarea
                    className="w-full p-2 border rounded-lg"
                    rows={3}
                    placeholder="Write your post caption..."
                  />
                </div>
                <Input label="Schedule Date & Time" type="datetime-local" />
                <Button className="w-full">Schedule Post</Button>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Scheduled Posts" />
              <div className="divide-y">
                {[
                  { platform: 'Facebook', listing: 'Unit 203 - Sunset Apartments', scheduled: '2026-01-15T10:00', status: 'scheduled' },
                  { platform: 'Instagram', listing: 'Unit 105 - Parkview Residences', scheduled: '2026-01-16T14:00', status: 'scheduled' },
                ].map((post, i) => (
                  <div key={i} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{post.platform === 'Facebook' ? '📘' : '📸'}</span>
                      <div>
                        <p className="font-medium">{post.listing}</p>
                        <p className="text-sm text-gray-500">{formatDate(post.scheduled)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="info">{post.status}</Badge>
                      <Button variant="ghost" size="sm">Edit</Button>
                      <Button variant="ghost" size="sm">Cancel</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Create/Edit Listing Modal */}
      <Modal 
        isOpen={showListingModal || !!selectedListing} 
        onClose={() => { setShowListingModal(false); setSelectedListing(null); }} 
        title={selectedListing ? 'Edit Listing' : 'Create Listing'}
        size="lg"
      >
        <ListingForm 
          listing={selectedListing}
          onClose={() => { setShowListingModal(false); setSelectedListing(null); }}
        />
      </Modal>
    </div>
  );
}

function ListingForm({ listing, onClose }: { listing: Listing | null; onClose: () => void }) {
  return (
    <div className="space-y-4">
      <Select
        label="Unit"
        options={[
          { value: '', label: 'Select unit...' },
          { value: '1', label: 'Unit 203 - Sunset Apartments' },
          { value: '2', label: 'Unit 105 - Parkview Residences' },
        ]}
        value={listing?.unit_id || ''}
      />
      
      <div className="grid grid-cols-3 gap-4">
        <Input label="Monthly Rent" type="number" placeholder="$" value={listing?.rent || ''} />
        <Input label="Security Deposit" type="number" placeholder="$" value={listing?.deposit || ''} />
        <Input label="Available Date" type="date" value={listing?.available_date || ''} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          className="w-full p-2 border rounded-lg"
          rows={4}
          placeholder="Describe the unit..."
          defaultValue={listing?.description || ''}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-500">Drag & drop photos or click to upload</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Syndicate To</label>
        <div className="grid grid-cols-4 gap-2">
          {['Zillow', 'Apartments.com', 'Trulia', 'Craigslist', 'Hotpads', 'Rent.com'].map((platform) => (
            <label key={platform} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
              <input type="checkbox" defaultChecked={platform !== 'Craigslist'} className="rounded" />
              <span className="text-sm">{platform}</span>
            </label>
          ))}
        </div>
      </div>

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button>{listing ? 'Update Listing' : 'Create & Publish'}</Button>
      </ModalFooter>
    </div>
  );
}

export default MarketingPage;
