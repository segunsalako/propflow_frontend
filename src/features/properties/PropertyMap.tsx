// Property Map View Component
// src/features/properties/PropertyMap.tsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MapPin,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  Layers,
  Filter,
  Search,
  X,
  Building,
  Home,
  Users,
  DollarSign,
  ChevronRight,
  Loader2,
  Navigation
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common';

interface PropertyLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  type: 'residential' | 'commercial' | 'mixed';
  units: number;
  occupancy_rate: number;
  monthly_revenue: number;
  status: 'active' | 'inactive' | 'pending';
}

interface MapCluster {
  id: string;
  lat: number;
  lng: number;
  count: number;
  properties: PropertyLocation[];
}

interface PropertyMapProps {
  properties: PropertyLocation[];
  loading?: boolean;
  onPropertySelect?: (property: PropertyLocation) => void;
  initialCenter?: { lat: number; lng: number };
  initialZoom?: number;
}

// Mock map implementation (in production, would use Mapbox or Google Maps)
export const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  loading = false,
  onPropertySelect,
  initialCenter = { lat: 39.8283, lng: -98.5795 }, // Center of US
  initialZoom = 4
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(initialZoom);
  const [center, setCenter] = useState(initialCenter);
  const [selectedProperty, setSelectedProperty] = useState<PropertyLocation | null>(null);
  const [hoveredProperty, setHoveredProperty] = useState<PropertyLocation | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    types: [] as string[],
    minOccupancy: 0,
    status: 'all'
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Filter properties
  const filteredProperties = properties.filter(p => {
    if (filters.types.length > 0 && !filters.types.includes(p.type)) return false;
    if (p.occupancy_rate < filters.minOccupancy) return false;
    if (filters.status !== 'all' && p.status !== filters.status) return false;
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

  // Calculate clusters for zoom levels
  const clusters = useCallback((): MapCluster[] => {
    if (zoom > 10) return []; // No clustering at high zoom

    const clusterRadius = 50; // pixels
    const clustered: MapCluster[] = [];
    const processed = new Set<string>();

    filteredProperties.forEach(property => {
      if (processed.has(property.id)) return;

      const nearbyProperties = filteredProperties.filter(p => {
        if (processed.has(p.id)) return false;
        const distance = Math.sqrt(
          Math.pow(property.lat - p.lat, 2) + Math.pow(property.lng - p.lng, 2)
        );
        return distance < clusterRadius / (zoom * 10);
      });

      if (nearbyProperties.length > 1) {
        const avgLat = nearbyProperties.reduce((sum, p) => sum + p.lat, 0) / nearbyProperties.length;
        const avgLng = nearbyProperties.reduce((sum, p) => sum + p.lng, 0) / nearbyProperties.length;
        
        clustered.push({
          id: `cluster-${property.id}`,
          lat: avgLat,
          lng: avgLng,
          count: nearbyProperties.length,
          properties: nearbyProperties
        });

        nearbyProperties.forEach(p => processed.add(p.id));
      } else {
        clustered.push({
          id: property.id,
          lat: property.lat,
          lng: property.lng,
          count: 1,
          properties: [property]
        });
        processed.add(property.id);
      }
    });

    return clustered;
  }, [filteredProperties, zoom]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 1, 18));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 1, 1));
  
  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      mapRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handlePropertyClick = (property: PropertyLocation) => {
    setSelectedProperty(property);
    onPropertySelect?.(property);
    setCenter({ lat: property.lat, lng: property.lng });
    setZoom(14);
  };

  const typeColors = {
    residential: 'bg-emerald-500',
    commercial: 'bg-blue-500',
    mixed: 'bg-violet-500'
  };

  if (loading) {
    return (
      <div className="h-[600px] bg-gray-100 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-violet-600 mx-auto mb-2" size={32} />
          <p className="text-gray-500">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={mapRef}
      className={`relative bg-gray-100 rounded-xl overflow-hidden ${
        isFullscreen ? 'h-screen' : 'h-[600px]'
      }`}
    >
      {/* Map Background (placeholder) */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100">
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-20">
          {[...Array(20)].map((_, i) => (
            <React.Fragment key={i}>
              <div 
                className="absolute w-full h-px bg-gray-400"
                style={{ top: `${i * 5}%` }}
              />
              <div 
                className="absolute h-full w-px bg-gray-400"
                style={{ left: `${i * 5}%` }}
              />
            </React.Fragment>
          ))}
        </div>

        {/* Property Markers */}
        {filteredProperties.map(property => {
          // Simple positioning based on lat/lng (would use proper projection in production)
          const x = ((property.lng + 130) / 60) * 100;
          const y = ((50 - property.lat) / 30) * 100;
          
          return (
            <button
              key={property.id}
              onClick={() => handlePropertyClick(property)}
              onMouseEnter={() => setHoveredProperty(property)}
              onMouseLeave={() => setHoveredProperty(null)}
              className={`absolute transform -translate-x-1/2 -translate-y-full transition-all ${
                selectedProperty?.id === property.id ? 'z-20 scale-125' : 'z-10'
              }`}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className={`relative`}>
                <MapPin 
                  size={selectedProperty?.id === property.id ? 32 : 24}
                  className={`${typeColors[property.type]} text-white drop-shadow-lg`}
                  fill="currentColor"
                />
                {property.units > 1 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full text-xs font-bold flex items-center justify-center shadow">
                    {property.units}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="absolute top-4 left-4 right-4 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search properties..."
            className="w-full pl-10 pr-4 py-2 bg-white rounded-lg shadow-lg border-0 focus:ring-2 focus:ring-violet-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <button
            onClick={handleZoomIn}
            className="p-2 hover:bg-gray-100 border-b"
          >
            <ZoomIn size={18} />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 hover:bg-gray-100"
          >
            <ZoomOut size={18} />
          </button>
        </div>
        
        <button
          onClick={handleFullscreen}
          className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100"
        >
          {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2 rounded-lg shadow-lg ${
            showFilters ? 'bg-violet-600 text-white' : 'bg-white hover:bg-gray-100'
          }`}
        >
          <Filter size={18} />
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="absolute top-16 right-4 w-64 bg-white rounded-lg shadow-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Filters</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Property Type
              </label>
              <div className="space-y-2">
                {['residential', 'commercial', 'mixed'].map(type => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.types.includes(type)}
                      onChange={(e) => {
                        setFilters(prev => ({
                          ...prev,
                          types: e.target.checked
                            ? [...prev.types, type]
                            : prev.types.filter(t => t !== type)
                        }));
                      }}
                      className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                    />
                    <span className="text-sm capitalize">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Min Occupancy: {filters.minOccupancy}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={filters.minOccupancy}
                onChange={(e) => setFilters(prev => ({ ...prev, minOccupancy: Number(e.target.value) }))}
                className="w-full"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <button
              onClick={() => setFilters({ types: [], minOccupancy: 0, status: 'all' })}
              className="text-sm text-violet-600 hover:text-violet-700"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* Hover Tooltip */}
      {hoveredProperty && !selectedProperty && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 pointer-events-none z-30">
          <p className="font-medium text-gray-900">{hoveredProperty.name}</p>
          <p className="text-sm text-gray-500">{hoveredProperty.address}</p>
        </div>
      )}

      {/* Selected Property Card */}
      {selectedProperty && (
        <div className="absolute bottom-4 left-4 w-80 bg-white rounded-xl shadow-lg overflow-hidden z-30">
          <button
            onClick={() => setSelectedProperty(null)}
            className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded"
          >
            <X size={18} />
          </button>
          
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${typeColors[selectedProperty.type].replace('bg-', 'bg-').replace('-500', '-100')}`}>
                <Building className={typeColors[selectedProperty.type].replace('bg-', 'text-')} size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{selectedProperty.name}</h3>
                <p className="text-sm text-gray-500">{selectedProperty.address}</p>
                <p className="text-sm text-gray-500">
                  {selectedProperty.city}, {selectedProperty.state} {selectedProperty.zip}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <Home className="mx-auto text-gray-400 mb-1" size={16} />
                <p className="text-sm font-medium text-gray-900">{selectedProperty.units}</p>
                <p className="text-xs text-gray-500">Units</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <Users className="mx-auto text-gray-400 mb-1" size={16} />
                <p className="text-sm font-medium text-gray-900">{selectedProperty.occupancy_rate}%</p>
                <p className="text-xs text-gray-500">Occupied</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <DollarSign className="mx-auto text-gray-400 mb-1" size={16} />
                <p className="text-sm font-medium text-gray-900">
                  ${(selectedProperty.monthly_revenue / 1000).toFixed(0)}k
                </p>
                <p className="text-xs text-gray-500">Monthly</p>
              </div>
            </div>

            <Link
              to={`/properties/${selectedProperty.id}`}
              className="mt-4 w-full py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center justify-center gap-2"
            >
              View Property
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-3">
        <p className="text-xs font-medium text-gray-500 uppercase mb-2">Property Types</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-sm text-gray-600">Residential</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-sm text-gray-600">Commercial</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-violet-500"></div>
            <span className="text-sm text-gray-600">Mixed Use</span>
          </div>
        </div>
      </div>

      {/* Property Count */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow text-sm text-gray-600">
        Showing {filteredProperties.length} of {properties.length} properties
      </div>
    </div>
  );
};

export default PropertyMap;
