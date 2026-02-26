// Rent Comparison & Market Analysis
// src/features/market/RentAnalysisPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatPercent } from '../../lib/utils';

interface MarketComp {
  id: string;
  address: string;
  distance: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent: number;
  rent_per_sqft: number;
  amenities: string[];
  days_on_market: number;
  source: string;
  last_updated: string;
}

interface UnitRentAnalysis {
  unit_id: string;
  unit_number: string;
  property_name: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  current_rent: number;
  market_rent: number;
  rent_variance: number;
  rent_variance_pct: number;
  last_increase_date: string;
  recommendation: 'increase' | 'decrease' | 'maintain';
  potential_revenue: number;
}

interface MarketTrend {
  month: string;
  avg_rent_1br: number;
  avg_rent_2br: number;
  avg_rent_3br: number;
  vacancy_rate: number;
}

export function RentAnalysisPage() {
  const [activeTab, setActiveTab] = useState('analysis');
  const [units, setUnits] = useState<UnitRentAnalysis[]>([]);
  const [comps, setComps] = useState<MarketComp[]>([]);
  const [trends, setTrends] = useState<MarketTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setUnits([
        { unit_id: '1', unit_number: '101', property_name: 'Sunset Apartments', bedrooms: 1, bathrooms: 1, sqft: 650, current_rent: 2200, market_rent: 2450, rent_variance: -250, rent_variance_pct: -10.2, last_increase_date: '2024-09-01', recommendation: 'increase', potential_revenue: 3000 },
        { unit_id: '2', unit_number: '102', property_name: 'Sunset Apartments', bedrooms: 1, bathrooms: 1, sqft: 680, current_rent: 2400, market_rent: 2500, rent_variance: -100, rent_variance_pct: -4.0, last_increase_date: '2025-03-01', recommendation: 'increase', potential_revenue: 1200 },
        { unit_id: '3', unit_number: '201', property_name: 'Sunset Apartments', bedrooms: 2, bathrooms: 1, sqft: 950, current_rent: 3200, market_rent: 3100, rent_variance: 100, rent_variance_pct: 3.2, last_increase_date: '2025-06-01', recommendation: 'maintain', potential_revenue: 0 },
        { unit_id: '4', unit_number: '202', property_name: 'Sunset Apartments', bedrooms: 2, bathrooms: 2, sqft: 1050, current_rent: 3100, market_rent: 3400, rent_variance: -300, rent_variance_pct: -8.8, last_increase_date: '2024-06-01', recommendation: 'increase', potential_revenue: 3600 },
        { unit_id: '5', unit_number: '301', property_name: 'Sunset Apartments', bedrooms: 3, bathrooms: 2, sqft: 1350, current_rent: 4200, market_rent: 4500, rent_variance: -300, rent_variance_pct: -6.7, last_increase_date: '2024-12-01', recommendation: 'increase', potential_revenue: 3600 },
        { unit_id: '6', unit_number: '101', property_name: 'Parkview Residences', bedrooms: 1, bathrooms: 1, sqft: 700, current_rent: 2100, market_rent: 2200, rent_variance: -100, rent_variance_pct: -4.5, last_increase_date: '2025-01-01', recommendation: 'increase', potential_revenue: 1200 },
        { unit_id: '7', unit_number: '102', property_name: 'Parkview Residences', bedrooms: 2, bathrooms: 1, sqft: 900, current_rent: 2900, market_rent: 2850, rent_variance: 50, rent_variance_pct: 1.8, last_increase_date: '2025-06-01', recommendation: 'maintain', potential_revenue: 0 },
      ]);

      setComps([
        { id: '1', address: '123 Oak Street #4', distance: 0.2, bedrooms: 2, bathrooms: 1, sqft: 950, rent: 3150, rent_per_sqft: 3.32, amenities: ['Parking', 'Laundry', 'Gym'], days_on_market: 5, source: 'Zillow', last_updated: '2026-01-10' },
        { id: '2', address: '456 Pine Ave #201', distance: 0.3, bedrooms: 2, bathrooms: 2, sqft: 1100, rent: 3500, rent_per_sqft: 3.18, amenities: ['Parking', 'Pool', 'Gym', 'Doorman'], days_on_market: 12, source: 'Apartments.com', last_updated: '2026-01-09' },
        { id: '3', address: '789 Maple Blvd #8', distance: 0.4, bedrooms: 1, bathrooms: 1, sqft: 680, rent: 2400, rent_per_sqft: 3.53, amenities: ['Parking', 'Laundry'], days_on_market: 3, source: 'Zillow', last_updated: '2026-01-11' },
        { id: '4', address: '321 Elm Court #3B', distance: 0.5, bedrooms: 2, bathrooms: 1, sqft: 920, rent: 3000, rent_per_sqft: 3.26, amenities: ['Parking'], days_on_market: 18, source: 'Craigslist', last_updated: '2026-01-08' },
        { id: '5', address: '555 Cedar Lane #102', distance: 0.6, bedrooms: 1, bathrooms: 1, sqft: 720, rent: 2550, rent_per_sqft: 3.54, amenities: ['Parking', 'Gym', 'Rooftop'], days_on_market: 8, source: 'Apartments.com', last_updated: '2026-01-10' },
        { id: '6', address: '888 Birch Way #5', distance: 0.7, bedrooms: 3, bathrooms: 2, sqft: 1400, rent: 4650, rent_per_sqft: 3.32, amenities: ['Parking', 'Laundry', 'Pool'], days_on_market: 14, source: 'Zillow', last_updated: '2026-01-07' },
      ]);

      setTrends([
        { month: '2025-07', avg_rent_1br: 2280, avg_rent_2br: 3050, avg_rent_3br: 4200, vacancy_rate: 5.2 },
        { month: '2025-08', avg_rent_1br: 2310, avg_rent_2br: 3080, avg_rent_3br: 4250, vacancy_rate: 4.8 },
        { month: '2025-09', avg_rent_1br: 2340, avg_rent_2br: 3120, avg_rent_3br: 4300, vacancy_rate: 4.5 },
        { month: '2025-10', avg_rent_1br: 2380, avg_rent_2br: 3150, avg_rent_3br: 4350, vacancy_rate: 4.3 },
        { month: '2025-11', avg_rent_1br: 2400, avg_rent_2br: 3180, avg_rent_3br: 4380, vacancy_rate: 4.6 },
        { month: '2025-12', avg_rent_1br: 2420, avg_rent_2br: 3200, avg_rent_3br: 4420, vacancy_rate: 4.9 },
        { month: '2026-01', avg_rent_1br: 2450, avg_rent_2br: 3250, avg_rent_3br: 4500, vacancy_rate: 5.1 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUnits = selectedProperty === 'all' 
    ? units 
    : units.filter(u => u.property_name === selectedProperty);

  const totalPotentialRevenue = filteredUnits.reduce((sum, u) => sum + u.potential_revenue, 0);
  const avgVariance = filteredUnits.reduce((sum, u) => sum + u.rent_variance_pct, 0) / filteredUnits.length;
  const belowMarketCount = filteredUnits.filter(u => u.rent_variance < 0).length;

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
        title="Rent Analysis"
        description="Market comparison and rent optimization"
        actions={
          <div className="flex gap-2">
            <Select
              options={[
                { value: 'all', label: 'All Properties' },
                { value: 'Sunset Apartments', label: 'Sunset Apartments' },
                { value: 'Parkview Residences', label: 'Parkview Residences' },
              ]}
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="w-48"
            />
            <Button variant="outline">📥 Export Report</Button>
            <Button>🔄 Refresh Comps</Button>
          </div>
        }
      />

      {/* Revenue Opportunity Alert */}
      {totalPotentialRevenue > 0 && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">💰</span>
              <div>
                <p className="font-medium text-green-800">Revenue Opportunity Identified</p>
                <p className="text-sm text-green-600">
                  {belowMarketCount} units are below market rate. Potential annual revenue increase of {formatCurrency(totalPotentialRevenue)}.
                </p>
              </div>
            </div>
            <Button size="sm">View Recommendations</Button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg. Market Rent (2BR)</p>
          <p className="text-2xl font-bold">{formatCurrency(3250)}</p>
          <p className="text-xs text-green-600">+1.6% vs last month</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Your Avg vs Market</p>
          <p className={`text-2xl font-bold ${avgVariance < 0 ? 'text-yellow-600' : 'text-green-600'}`}>
            {avgVariance > 0 ? '+' : ''}{avgVariance.toFixed(1)}%
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Units Below Market</p>
          <p className="text-2xl font-bold text-yellow-600">{belowMarketCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Revenue Opportunity</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPotentialRevenue)}/yr</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="analysis">Rent Analysis</Tab>
          <Tab value="comps">Market Comps</Tab>
          <Tab value="trends">Market Trends</Tab>
          <Tab value="recommendations">Recommendations</Tab>
        </TabList>

        {/* Rent Analysis Tab */}
        <TabPanel value="analysis">
          <Card>
            <CardHeader title="Unit Rent Analysis" />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-3 font-medium">Unit</th>
                    <th className="pb-3 font-medium">Bed/Bath</th>
                    <th className="pb-3 font-medium">Sq Ft</th>
                    <th className="pb-3 font-medium">Current Rent</th>
                    <th className="pb-3 font-medium">Market Rent</th>
                    <th className="pb-3 font-medium">Variance</th>
                    <th className="pb-3 font-medium">Last Increase</th>
                    <th className="pb-3 font-medium">Recommendation</th>
                    <th className="pb-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredUnits.map((unit) => (
                    <tr key={unit.unit_id} className="hover:bg-gray-50">
                      <td className="py-3">
                        <div>
                          <p className="font-medium">{unit.unit_number}</p>
                          <p className="text-xs text-gray-500">{unit.property_name}</p>
                        </div>
                      </td>
                      <td className="py-3">{unit.bedrooms}bd/{unit.bathrooms}ba</td>
                      <td className="py-3">{unit.sqft.toLocaleString()}</td>
                      <td className="py-3">{formatCurrency(unit.current_rent)}</td>
                      <td className="py-3">{formatCurrency(unit.market_rent)}</td>
                      <td className="py-3">
                        <span className={unit.rent_variance < 0 ? 'text-red-600' : 'text-green-600'}>
                          {unit.rent_variance >= 0 ? '+' : ''}{formatCurrency(unit.rent_variance)}
                          <span className="text-xs ml-1">({formatPercent(Math.abs(unit.rent_variance_pct))})</span>
                        </span>
                      </td>
                      <td className="py-3 text-sm text-gray-500">{unit.last_increase_date}</td>
                      <td className="py-3">
                        <Badge variant={
                          unit.recommendation === 'increase' ? 'success' :
                          unit.recommendation === 'decrease' ? 'danger' : 'gray'
                        }>
                          {unit.recommendation === 'increase' ? '↑ Increase' :
                           unit.recommendation === 'decrease' ? '↓ Decrease' : '→ Maintain'}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <Button variant="ghost" size="sm">Details</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabPanel>

        {/* Market Comps Tab */}
        <TabPanel value="comps">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Filters */}
            <Card className="lg:col-span-1">
              <CardHeader title="Search Filters" />
              <div className="space-y-4">
                <Input label="Location" placeholder="Address or ZIP" defaultValue="94102" />
                <Input label="Radius (miles)" type="number" defaultValue="1" />
                <Select
                  label="Bedrooms"
                  options={[
                    { value: 'all', label: 'All' },
                    { value: '1', label: '1 Bedroom' },
                    { value: '2', label: '2 Bedrooms' },
                    { value: '3', label: '3 Bedrooms' },
                  ]}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Min Rent" type="number" placeholder="$" />
                  <Input label="Max Rent" type="number" placeholder="$" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Min Sq Ft" type="number" placeholder="Sq ft" />
                  <Input label="Max Sq Ft" type="number" placeholder="Sq ft" />
                </div>
                <Button className="w-full">Search Comps</Button>
              </div>
            </Card>

            {/* Comps List */}
            <Card className="lg:col-span-2">
              <CardHeader 
                title={`${comps.length} Comparable Listings`}
                action={
                  <Select
                    options={[
                      { value: 'distance', label: 'Sort by Distance' },
                      { value: 'rent_low', label: 'Rent: Low to High' },
                      { value: 'rent_high', label: 'Rent: High to Low' },
                      { value: 'newest', label: 'Newest First' },
                    ]}
                    className="w-40"
                  />
                }
              />
              <div className="space-y-3">
                {comps.map((comp) => (
                  <div key={comp.id} className="p-4 border rounded-lg hover:border-blue-300">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium">{comp.address}</h4>
                        <p className="text-sm text-gray-500">
                          {comp.bedrooms}bd/{comp.bathrooms}ba • {comp.sqft.toLocaleString()} sq ft • {comp.distance} mi away
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-blue-600">{formatCurrency(comp.rent)}/mo</p>
                        <p className="text-xs text-gray-500">{formatCurrency(comp.rent_per_sqft)}/sq ft</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1 flex-wrap">
                        {comp.amenities.slice(0, 3).map((amenity, i) => (
                          <Badge key={i} variant="gray" size="sm">{amenity}</Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>{comp.days_on_market} days on market</span>
                        <span>•</span>
                        <span>{comp.source}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Market Trends Tab */}
        <TabPanel value="trends">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Rent Trends (6 Month)" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Line chart showing rent trends by bedroom count</p>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">1BR Avg</p>
                  <p className="text-lg font-bold">{formatCurrency(trends[trends.length - 1].avg_rent_1br)}</p>
                  <p className="text-xs text-green-600">+7.5% YoY</p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">2BR Avg</p>
                  <p className="text-lg font-bold">{formatCurrency(trends[trends.length - 1].avg_rent_2br)}</p>
                  <p className="text-xs text-green-600">+6.6% YoY</p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">3BR Avg</p>
                  <p className="text-lg font-bold">{formatCurrency(trends[trends.length - 1].avg_rent_3br)}</p>
                  <p className="text-xs text-green-600">+7.1% YoY</p>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Vacancy Rate Trends" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📊 Area chart showing vacancy rate over time</p>
              </div>
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Current Vacancy Rate</p>
                    <p className="text-sm text-gray-600">San Francisco Market</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{trends[trends.length - 1].vacancy_rate}%</p>
                    <p className="text-xs text-yellow-600">+0.2% vs last month</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Historical Rent Data" />
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-3 font-medium">Month</th>
                    <th className="pb-3 font-medium text-right">1BR Avg</th>
                    <th className="pb-3 font-medium text-right">2BR Avg</th>
                    <th className="pb-3 font-medium text-right">3BR Avg</th>
                    <th className="pb-3 font-medium text-right">Vacancy Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {trends.slice().reverse().map((trend) => (
                    <tr key={trend.month} className="hover:bg-gray-50">
                      <td className="py-3">{trend.month}</td>
                      <td className="py-3 text-right">{formatCurrency(trend.avg_rent_1br)}</td>
                      <td className="py-3 text-right">{formatCurrency(trend.avg_rent_2br)}</td>
                      <td className="py-3 text-right">{formatCurrency(trend.avg_rent_3br)}</td>
                      <td className="py-3 text-right">{trend.vacancy_rate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        </TabPanel>

        {/* Recommendations Tab */}
        <TabPanel value="recommendations">
          <div className="space-y-4">
            {filteredUnits.filter(u => u.recommendation === 'increase').map((unit) => (
              <Card key={unit.unit_id}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📈</span>
                    </div>
                    <div>
                      <h4 className="font-semibold">
                        Increase Rent for {unit.property_name} - Unit {unit.unit_number}
                      </h4>
                      <p className="text-gray-600 mt-1">
                        Current rent of {formatCurrency(unit.current_rent)} is {formatPercent(Math.abs(unit.rent_variance_pct))} below 
                        market rate of {formatCurrency(unit.market_rent)}.
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="text-gray-500">
                          {unit.bedrooms}bd/{unit.bathrooms}ba • {unit.sqft.toLocaleString()} sq ft
                        </span>
                        <span className="text-gray-500">
                          Last increase: {unit.last_increase_date}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Potential Annual Revenue</p>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(unit.potential_revenue)}</p>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm">Generate Notice</Button>
                      <Button variant="outline" size="sm">Dismiss</Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {filteredUnits.filter(u => u.recommendation === 'increase').length === 0 && (
              <Card className="text-center py-12">
                <span className="text-4xl">✅</span>
                <h4 className="font-medium mt-4">All Units at Market Rate</h4>
                <p className="text-gray-500">No rent increase recommendations at this time.</p>
              </Card>
            )}
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}

export default RentAnalysisPage;
