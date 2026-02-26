// Property Map View Component
// src/features/properties/PropertyMapView.tsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Map,
  List,
  Search,
  Filter,
  Building,
  DollarSign,
  Users,
  Home,
  ChevronRight,
  X,
  Plus,
  Minus,
  Locate,
  Layers,
  Loader2,
  MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

interface PropertyMarker {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  type: 'residential' | 'commercial' | 'mixed';
  total_units: number;
  occupied_units: number;
  occupancy_rate: number;
  total_rent: number;
  image_url?: string;
}

interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

const propertyTypeColors = {
  residential: { bg: 'bg-violet-500', text: 'text-violet-700', light: 'bg-violet-100' },
  commercial: { bg: 'bg-blue-500', text: 'text-blue-700', light: 'bg-blue-100' },
  mixed: { bg: 'bg-emerald-500', text: 'text-emerald-700', light: 'bg-emerald-100' }
};

// Mock map API since we can't use real maps without API keys
const mockPropertiesApi = {
  getPropertiesInBounds: async (bounds: MapBounds): Promise<PropertyMarker[]> => {
    // Simulated API response
    return [
      {
        id: '1',
        name: 'Sunset Apartments',
        address: '123 Main St',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90001',
        lat: 34.052235,
        lng: -118.243683,
        type: 'residential',
        total_units: 24,
        occupied_units: 22,
        occupancy_rate: 91.7,
        total_rent: 42000
      },
      {
        id: '2',
        name: 'Downtown Plaza',
        address: '456 Commerce Ave',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90012',
        lat: 34.048927,
        lng: -118.255568,
        type: 'commercial',
        total_units: 12,
        occupied_units: 10,
        occupancy_rate: 83.3,
        total_rent: 85000
      },
      {
        id: '3',
        name: 'Harbor View Complex',
        address: '789 Coastal Blvd',
        city: 'Long Beach',
        state: 'CA',
        zip: '90802',
        lat: 33.768321,
        lng: -118.195618,
        type: 'mixed',
        total_units: 48,
        occupied_units: 45,
        occupancy_rate: 93.8,
        total_rent: 125000
      }
    ];
  }
};

export const PropertyMapView: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<PropertyMarker[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<PropertyMarker | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'satellite'>('map');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showSidebar, setShowSidebar] = useState(true);
  const [mapCenter, setMapCenter] = useState({ lat: 34.052235, lng: -118.243683 });
  const [mapZoom, setMapZoom] = useState(11);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const data = await mockPropertiesApi.getPropertiesInBounds({
        north: mapCenter.lat + 0.5,
        south: mapCenter.lat - 0.5,
        east: mapCenter.lng + 0.5,
        west: mapCenter.lng - 0.5
      });
      setProperties(data);
    } catch (error) {
      showToast('Failed to load properties', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredProperties = properties.filter(p => {
    if (typeFilter !== 'all' && p.type !== typeFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(query) ||
        p.address.toLowerCase().includes(query) ||
        p.city.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const handlePropertySelect = (property: PropertyMarker) => {
    setSelectedProperty(property);
    setMapCenter({ lat: property.lat, lng: property.lng });
  };

  const handleZoomIn = () => setMapZoom(prev => Math.min(prev + 1, 18));
  const handleZoomOut = () => setMapZoom(prev => Math.max(prev - 1, 1));

  const stats = {
    totalProperties: properties.length,
    totalUnits: properties.reduce((sum, p) => sum + p.total_units, 0),
    occupiedUnits: properties.reduce((sum, p) => sum + p.occupied_units, 0),
    totalRent: properties.reduce((sum, p) => sum + p.total_rent, 0)
  };

  return (
    <div className="h-[calc(100vh-120px)] flex">
      {/* Sidebar */}
      {showSidebar && (
        <div className="w-96 bg-white border-r flex flex-col">
          {/* Search & Filters */}
          <div className="p-4 border-b">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search properties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div className="flex items-center gap-2">
              {['all', 'residential', 'commercial', 'mixed'].map(type => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1 text-sm rounded-full transition ${
                    typeFilter === type
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="p-4 bg-gray-50 border-b">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-3">
                <p className="text-lg font-bold text-gray-900">{stats.totalProperties}</p>
                <p className="text-xs text-gray-500">Properties</p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-lg font-bold text-gray-900">{stats.totalUnits}</p>
                <p className="text-xs text-gray-500">Total Units</p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-lg font-bold text-emerald-600">
                  {((stats.occupiedUnits / stats.totalUnits) * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-gray-500">Occupancy</p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-lg font-bold text-gray-900">
                  ${(stats.totalRent / 1000).toFixed(0)}k
                </p>
                <p className="text-xs text-gray-500">Monthly Rent</p>
              </div>
            </div>
          </div>

          {/* Property List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-violet-600" size={24} />
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Building className="mx-auto mb-2" size={32} />
                <p>No properties found</p>
              </div>
            ) : (
              filteredProperties.map(property => {
                const colors = propertyTypeColors[property.type];
                const isSelected = selectedProperty?.id === property.id;

                return (
                  <div
                    key={property.id}
                    onClick={() => handlePropertySelect(property)}
                    className={`
                      p-4 border-b cursor-pointer transition
                      ${isSelected ? 'bg-violet-50 border-l-4 border-l-violet-500' : 'hover:bg-gray-50'}
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-3 h-3 rounded-full ${colors.bg} mt-1.5`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900 truncate">{property.name}</h3>
                            <p className="text-sm text-gray-500 truncate">
                              {property.address}, {property.city}
                            </p>
                          </div>
                          <ChevronRight className="text-gray-400 flex-shrink-0" size={18} />
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="flex items-center gap-1 text-gray-600">
                            <Home size={14} />
                            {property.total_units} units
                          </span>
                          <span className={`flex items-center gap-1 ${
                            property.occupancy_rate >= 90 ? 'text-emerald-600' : 'text-amber-600'
                          }`}>
                            <Users size={14} />
                            {property.occupancy_rate.toFixed(0)}%
                          </span>
                          <span className="flex items-center gap-1 text-gray-600">
                            <DollarSign size={14} />
                            ${(property.total_rent / 1000).toFixed(0)}k
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Map Area */}
      <div className="flex-1 relative bg-gray-100">
        {/* Toggle Sidebar */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="absolute top-4 left-4 z-10 p-2 bg-white rounded-lg shadow-lg hover:bg-gray-50"
        >
          <List size={20} />
        </button>

        {/* Map Controls */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
          {/* Zoom Controls */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <button
              onClick={handleZoomIn}
              className="p-2 hover:bg-gray-100 border-b"
            >
              <Plus size={20} />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 hover:bg-gray-100"
            >
              <Minus size={20} />
            </button>
          </div>

          {/* View Toggle */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <button
              onClick={() => setViewMode('map')}
              className={`p-2 ${viewMode === 'map' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
            >
              <Map size={20} />
            </button>
            <button
              onClick={() => setViewMode('satellite')}
              className={`p-2 ${viewMode === 'satellite' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
            >
              <Layers size={20} />
            </button>
          </div>

          {/* My Location */}
          <button
            onClick={() => {
              navigator.geolocation.getCurrentPosition(
                (pos) => setMapCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => showToast('Could not get location', 'error')
              );
            }}
            className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100"
          >
            <Locate size={20} />
          </button>
        </div>

        {/* Simulated Map */}
        <div 
          ref={mapContainerRef}
          className={`w-full h-full ${viewMode === 'satellite' ? 'bg-gray-700' : 'bg-gray-200'}`}
        >
          {/* Map Placeholder with Markers */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-full h-full">
              {/* Grid Lines */}
              <svg className="absolute inset-0 w-full h-full opacity-20">
                {[...Array(10)].map((_, i) => (
                  <React.Fragment key={i}>
                    <line
                      x1={`${i * 10}%`}
                      y1="0"
                      x2={`${i * 10}%`}
                      y2="100%"
                      stroke={viewMode === 'satellite' ? 'white' : 'gray'}
                      strokeWidth="1"
                    />
                    <line
                      x1="0"
                      y1={`${i * 10}%`}
                      x2="100%"
                      y2={`${i * 10}%`}
                      stroke={viewMode === 'satellite' ? 'white' : 'gray'}
                      strokeWidth="1"
                    />
                  </React.Fragment>
                ))}
              </svg>

              {/* Property Markers */}
              {filteredProperties.map((property, index) => {
                const colors = propertyTypeColors[property.type];
                const isSelected = selectedProperty?.id === property.id;
                
                // Distribute markers across the map for demo
                const x = 20 + (index % 3) * 30;
                const y = 25 + Math.floor(index / 3) * 25;

                return (
                  <div
                    key={property.id}
                    onClick={() => handlePropertySelect(property)}
                    className={`
                      absolute cursor-pointer transform -translate-x-1/2 -translate-y-full
                      transition-all duration-200
                      ${isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'}
                    `}
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    <div className="relative">
                      <div className={`
                        w-8 h-8 rounded-full ${colors.bg} flex items-center justify-center
                        shadow-lg border-2 border-white
                      `}>
                        <Building size={16} className="text-white" />
                      </div>
                      <div className={`
                        absolute -bottom-1 left-1/2 transform -translate-x-1/2
                        w-0 h-0 border-l-4 border-r-4 border-t-8
                        border-l-transparent border-r-transparent
                        ${property.type === 'residential' ? 'border-t-violet-500' :
                          property.type === 'commercial' ? 'border-t-blue-500' : 'border-t-emerald-500'}
                      `} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Property Card */}
        {selectedProperty && (
          <div className="absolute bottom-4 left-4 right-4 max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">
            <div className="relative">
              {selectedProperty.image_url ? (
                <img
                  src={selectedProperty.image_url}
                  alt={selectedProperty.name}
                  className="w-full h-32 object-cover"
                />
              ) : (
                <div className="w-full h-32 bg-gray-200 flex items-center justify-center">
                  <Building className="text-gray-400" size={48} />
                </div>
              )}
              <button
                onClick={() => setSelectedProperty(null)}
                className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-lg"
              >
                <X size={16} />
              </button>
              <Badge 
                className={`absolute bottom-2 left-2 ${propertyTypeColors[selectedProperty.type].light} ${propertyTypeColors[selectedProperty.type].text}`}
              >
                {selectedProperty.type}
              </Badge>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-gray-900">{selectedProperty.name}</h3>
              <p className="text-sm text-gray-500 mt-1">
                <MapPin size={14} className="inline mr-1" />
                {selectedProperty.address}, {selectedProperty.city}, {selectedProperty.state} {selectedProperty.zip}
              </p>
              
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{selectedProperty.total_units}</p>
                  <p className="text-xs text-gray-500">Units</p>
                </div>
                <div className="text-center">
                  <p className={`text-lg font-bold ${
                    selectedProperty.occupancy_rate >= 90 ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {selectedProperty.occupancy_rate.toFixed(0)}%
                  </p>
                  <p className="text-xs text-gray-500">Occupancy</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">
                    ${selectedProperty.total_rent.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">Monthly</p>
                </div>
              </div>
              
              <button
                onClick={() => navigate(`/properties/${selectedProperty.id}`)}
                className="w-full mt-4 px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                View Property
              </button>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-3">
          <p className="text-xs font-medium text-gray-500 mb-2">Property Types</p>
          <div className="space-y-1">
            {Object.entries(propertyTypeColors).map(([type, colors]) => (
              <div key={type} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${colors.bg}`} />
                <span className="text-xs text-gray-600 capitalize">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyMapView;
