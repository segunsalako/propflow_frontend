// Property Comparison Component
// src/features/properties/PropertyComparison.tsx

import React, { useState, useEffect } from 'react';
import {
  Building,
  X,
  Plus,
  Search,
  DollarSign,
  Home,
  Users,
  MapPin,
  Calendar,
  TrendingUp,
  Check,
  Minus,
  Star,
  Loader2,
  ArrowUpDown
} from 'lucide-react';
import { propertiesApi, Property } from '../../api/propertiesApi';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';

interface ComparisonMetric {
  label: string;
  key: string;
  format?: (value: any) => string;
  higherIsBetter?: boolean;
}

const comparisonMetrics: ComparisonMetric[] = [
  { label: 'Monthly Rent', key: 'avg_rent', format: (v) => `$${v?.toLocaleString() || 0}`, higherIsBetter: true },
  { label: 'Total Units', key: 'total_units', higherIsBetter: true },
  { label: 'Occupancy Rate', key: 'occupancy_rate', format: (v) => `${v || 0}%`, higherIsBetter: true },
  { label: 'Square Footage', key: 'total_sqft', format: (v) => `${v?.toLocaleString() || 0} sqft` },
  { label: 'Year Built', key: 'year_built' },
  { label: 'Price per Sqft', key: 'price_per_sqft', format: (v) => `$${v?.toFixed(2) || 0}` },
  { label: 'Maintenance Costs (YTD)', key: 'maintenance_ytd', format: (v) => `$${v?.toLocaleString() || 0}`, higherIsBetter: false },
  { label: 'Net Operating Income', key: 'noi', format: (v) => `$${v?.toLocaleString() || 0}`, higherIsBetter: true },
  { label: 'Cap Rate', key: 'cap_rate', format: (v) => `${v?.toFixed(2) || 0}%`, higherIsBetter: true },
  { label: 'Average Lease Length', key: 'avg_lease_months', format: (v) => `${v || 0} months`, higherIsBetter: true },
  { label: 'Turnover Rate', key: 'turnover_rate', format: (v) => `${v || 0}%`, higherIsBetter: false },
  { label: 'Days on Market (Avg)', key: 'avg_days_vacant', higherIsBetter: false }
];

const amenityList = [
  'Parking', 'Pool', 'Gym', 'Laundry', 'Pet Friendly', 'Balcony',
  'AC', 'Dishwasher', 'Storage', 'Elevator', 'Doorman', 'Rooftop'
];

export const PropertyComparison: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedProperties, setSelectedProperties] = useState<Property[]>([]);
  const [showSelector, setShowSelector] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const data = await propertiesApi.getProperties();
      setProperties(data.properties || data);
    } catch (error) {
      showToast('Failed to load properties', 'error');
    }
  };

  const addProperty = (property: Property) => {
    if (selectedProperties.length >= 4) {
      showToast('Maximum 4 properties can be compared', 'warning');
      return;
    }
    if (selectedProperties.some(p => p.id === property.id)) {
      showToast('Property already added', 'warning');
      return;
    }
    setSelectedProperties(prev => [...prev, property]);
    setShowSelector(false);
  };

  const removeProperty = (id: string) => {
    setSelectedProperties(prev => prev.filter(p => p.id !== id));
  };

  const getBestValue = (key: string, higherIsBetter?: boolean) => {
    if (selectedProperties.length < 2) return null;
    
    const values = selectedProperties.map(p => p[key as keyof Property] as number).filter(v => v != null);
    if (values.length === 0) return null;
    
    return higherIsBetter !== false ? Math.max(...values) : Math.min(...values);
  };

  const filteredProperties = properties.filter(p =>
    !selectedProperties.some(sp => sp.id === p.id) &&
    (p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
     p.address?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Property Comparison</h1>
          <p className="text-gray-500 mt-1">Compare up to 4 properties side by side</p>
        </div>
      </div>

      {/* Property Selection */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="grid grid-cols-4 gap-4">
          {selectedProperties.map(property => (
            <div key={property.id} className="relative">
              <div className="border rounded-xl overflow-hidden">
                {property.image_url ? (
                  <img
                    src={property.image_url}
                    alt={property.name}
                    className="w-full h-32 object-cover"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                    <Building className="text-gray-300" size={40} />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 truncate">{property.name}</h3>
                  <p className="text-sm text-gray-500 truncate flex items-center gap-1 mt-1">
                    <MapPin size={12} />
                    {property.address}
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeProperty(property.id)}
                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
              >
                <X size={14} />
              </button>
            </div>
          ))}

          {selectedProperties.length < 4 && (
            <button
              onClick={() => setShowSelector(true)}
              className="border-2 border-dashed border-gray-300 rounded-xl h-48 flex flex-col items-center justify-center gap-2 hover:border-violet-500 hover:bg-violet-50 transition"
            >
              <Plus className="text-gray-400" size={24} />
              <span className="text-gray-500">Add Property</span>
            </button>
          )}
        </div>
      </div>

      {/* Comparison Table */}
      {selectedProperties.length >= 2 && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-900">Comparison Details</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 font-medium text-gray-500 w-48">Metric</th>
                  {selectedProperties.map(property => (
                    <th key={property.id} className="text-left p-4 font-semibold text-gray-900">
                      {property.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {comparisonMetrics.map(metric => {
                  const bestValue = getBestValue(metric.key, metric.higherIsBetter);
                  
                  return (
                    <tr key={metric.key} className="hover:bg-gray-50">
                      <td className="p-4 text-gray-600">{metric.label}</td>
                      {selectedProperties.map(property => {
                        const value = property[metric.key as keyof Property];
                        const isBest = bestValue !== null && value === bestValue;
                        const displayValue = metric.format ? metric.format(value) : (value || '-');
                        
                        return (
                          <td key={property.id} className="p-4">
                            <span className={`${isBest ? 'text-emerald-600 font-semibold' : 'text-gray-900'}`}>
                              {displayValue}
                              {isBest && <Star className="inline-block ml-1 text-amber-500" size={14} />}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}

                {/* Amenities Row */}
                <tr className="bg-gray-50">
                  <td colSpan={selectedProperties.length + 1} className="p-4 font-semibold text-gray-900">
                    Amenities
                  </td>
                </tr>
                {amenityList.map(amenity => (
                  <tr key={amenity} className="hover:bg-gray-50">
                    <td className="p-4 text-gray-600">{amenity}</td>
                    {selectedProperties.map(property => {
                      const hasAmenity = property.amenities?.includes(amenity);
                      return (
                        <td key={property.id} className="p-4">
                          {hasAmenity ? (
                            <Check className="text-emerald-500" size={18} />
                          ) : (
                            <Minus className="text-gray-300" size={18} />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {selectedProperties.length < 2 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <ArrowUpDown className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">Select Properties to Compare</h3>
          <p className="text-gray-500 mt-1">Add at least 2 properties to see the comparison</p>
        </div>
      )}

      {/* Property Selector Modal */}
      <Modal
        isOpen={showSelector}
        onClose={() => setShowSelector(false)}
        title="Select Property"
        size="lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2">
            {filteredProperties.map(property => (
              <button
                key={property.id}
                onClick={() => addProperty(property)}
                className="w-full flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 text-left transition"
              >
                {property.image_url ? (
                  <img
                    src={property.image_url}
                    alt={property.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Building className="text-gray-300" size={24} />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{property.name}</p>
                  <p className="text-sm text-gray-500">{property.address}</p>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                    <span>{property.total_units || 0} units</span>
                    <span>${property.avg_rent?.toLocaleString() || 0}/mo avg</span>
                  </div>
                </div>
                <Plus className="text-violet-600" size={20} />
              </button>
            ))}

            {filteredProperties.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No properties found
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PropertyComparison;
