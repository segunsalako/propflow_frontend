// Application Constants
// src/constants/index.ts

// ============ STATUS OPTIONS ============

export const PROPERTY_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'under_construction', label: 'Under Construction' },
  { value: 'sold', label: 'Sold' }
];

export const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment Complex' },
  { value: 'single_family', label: 'Single Family' },
  { value: 'condo', label: 'Condominium' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'mixed_use', label: 'Mixed Use' },
  { value: 'mobile_home', label: 'Mobile Home' },
  { value: 'student_housing', label: 'Student Housing' },
  { value: 'senior_living', label: 'Senior Living' }
];

export const UNIT_STATUSES = [
  { value: 'vacant', label: 'Vacant', color: 'emerald' },
  { value: 'occupied', label: 'Occupied', color: 'blue' },
  { value: 'notice', label: 'Notice Given', color: 'amber' },
  { value: 'make_ready', label: 'Make Ready', color: 'orange' },
  { value: 'offline', label: 'Offline', color: 'gray' },
  { value: 'model', label: 'Model Unit', color: 'purple' }
];

export const UNIT_TYPES = [
  { value: 'studio', label: 'Studio' },
  { value: '1br', label: '1 Bedroom' },
  { value: '2br', label: '2 Bedrooms' },
  { value: '3br', label: '3 Bedrooms' },
  { value: '4br', label: '4 Bedrooms' },
  { value: 'penthouse', label: 'Penthouse' },
  { value: 'loft', label: 'Loft' },
  { value: 'townhouse', label: 'Townhouse' }
];

export const LEASE_STATUSES = [
  { value: 'draft', label: 'Draft', color: 'gray' },
  { value: 'pending_signature', label: 'Pending Signature', color: 'amber' },
  { value: 'active', label: 'Active', color: 'emerald' },
  { value: 'expired', label: 'Expired', color: 'red' },
  { value: 'terminated', label: 'Terminated', color: 'red' },
  { value: 'renewed', label: 'Renewed', color: 'blue' },
  { value: 'month_to_month', label: 'Month to Month', color: 'purple' }
];

export const LEASE_TYPES = [
  { value: 'fixed', label: 'Fixed Term' },
  { value: 'month_to_month', label: 'Month to Month' },
  { value: 'student', label: 'Student' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'affordable', label: 'Affordable Housing' }
];

export const WORK_ORDER_PRIORITIES = [
  { value: 'emergency', label: 'Emergency', color: 'red', icon: 'alert-circle' },
  { value: 'high', label: 'High', color: 'orange', icon: 'alert-triangle' },
  { value: 'medium', label: 'Medium', color: 'amber', icon: 'clock' },
  { value: 'low', label: 'Low', color: 'blue', icon: 'check-circle' }
];

export const WORK_ORDER_STATUSES = [
  { value: 'open', label: 'Open', color: 'amber' },
  { value: 'assigned', label: 'Assigned', color: 'blue' },
  { value: 'in_progress', label: 'In Progress', color: 'violet' },
  { value: 'on_hold', label: 'On Hold', color: 'gray' },
  { value: 'completed', label: 'Completed', color: 'emerald' },
  { value: 'cancelled', label: 'Cancelled', color: 'red' }
];

export const MAINTENANCE_CATEGORIES = [
  { value: 'plumbing', label: 'Plumbing', icon: 'droplet' },
  { value: 'electrical', label: 'Electrical', icon: 'zap' },
  { value: 'hvac', label: 'HVAC', icon: 'thermometer' },
  { value: 'appliances', label: 'Appliances', icon: 'box' },
  { value: 'locks', label: 'Locks & Keys', icon: 'key' },
  { value: 'pest_control', label: 'Pest Control', icon: 'bug' },
  { value: 'general', label: 'General', icon: 'wrench' },
  { value: 'cosmetic', label: 'Cosmetic', icon: 'paint-bucket' },
  { value: 'structural', label: 'Structural', icon: 'home' },
  { value: 'landscaping', label: 'Landscaping', icon: 'trees' }
];

export const PAYMENT_METHODS = [
  { value: 'ach', label: 'ACH Bank Transfer' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'check', label: 'Check' },
  { value: 'cash', label: 'Cash' },
  { value: 'money_order', label: 'Money Order' },
  { value: 'wire', label: 'Wire Transfer' }
];

export const PAYMENT_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'amber' },
  { value: 'processing', label: 'Processing', color: 'blue' },
  { value: 'completed', label: 'Completed', color: 'emerald' },
  { value: 'failed', label: 'Failed', color: 'red' },
  { value: 'refunded', label: 'Refunded', color: 'gray' }
];

export const CHARGE_TYPES = [
  { value: 'rent', label: 'Rent' },
  { value: 'late_fee', label: 'Late Fee' },
  { value: 'pet_fee', label: 'Pet Fee' },
  { value: 'parking', label: 'Parking' },
  { value: 'utility', label: 'Utility' },
  { value: 'deposit', label: 'Deposit' },
  { value: 'application_fee', label: 'Application Fee' },
  { value: 'move_in_fee', label: 'Move-In Fee' },
  { value: 'other', label: 'Other' }
];

export const LEAD_STATUSES = [
  { value: 'new', label: 'New', color: 'blue' },
  { value: 'contacted', label: 'Contacted', color: 'cyan' },
  { value: 'qualified', label: 'Qualified', color: 'violet' },
  { value: 'tour_scheduled', label: 'Tour Scheduled', color: 'amber' },
  { value: 'tour_completed', label: 'Tour Completed', color: 'orange' },
  { value: 'application_sent', label: 'Application Sent', color: 'pink' },
  { value: 'application_received', label: 'Application Received', color: 'purple' },
  { value: 'approved', label: 'Approved', color: 'emerald' },
  { value: 'lease_signed', label: 'Lease Signed', color: 'green' },
  { value: 'lost', label: 'Lost', color: 'gray' }
];

export const LEAD_SOURCES = [
  { value: 'website', label: 'Website' },
  { value: 'zillow', label: 'Zillow' },
  { value: 'apartments_com', label: 'Apartments.com' },
  { value: 'realtor_com', label: 'Realtor.com' },
  { value: 'walk_in', label: 'Walk-In' },
  { value: 'referral', label: 'Referral' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'google', label: 'Google' },
  { value: 'craigslist', label: 'Craigslist' },
  { value: 'phone', label: 'Phone Call' },
  { value: 'email', label: 'Email' },
  { value: 'other', label: 'Other' }
];

export const APPLICATION_STATUSES = [
  { value: 'draft', label: 'Draft', color: 'gray' },
  { value: 'submitted', label: 'Submitted', color: 'blue' },
  { value: 'in_review', label: 'In Review', color: 'amber' },
  { value: 'pending_documents', label: 'Pending Documents', color: 'orange' },
  { value: 'screening', label: 'Screening', color: 'violet' },
  { value: 'approved', label: 'Approved', color: 'emerald' },
  { value: 'conditionally_approved', label: 'Conditionally Approved', color: 'cyan' },
  { value: 'denied', label: 'Denied', color: 'red' },
  { value: 'withdrawn', label: 'Withdrawn', color: 'gray' }
];

export const VENDOR_CATEGORIES = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'appliance_repair', label: 'Appliance Repair' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'pest_control', label: 'Pest Control' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'painting', label: 'Painting' },
  { value: 'flooring', label: 'Flooring' },
  { value: 'general_contractor', label: 'General Contractor' },
  { value: 'locksmith', label: 'Locksmith' },
  { value: 'other', label: 'Other' }
];

export const INSPECTION_TYPES = [
  { value: 'move_in', label: 'Move-In' },
  { value: 'move_out', label: 'Move-Out' },
  { value: 'routine', label: 'Routine' },
  { value: 'annual', label: 'Annual' },
  { value: 'pre_lease', label: 'Pre-Lease' },
  { value: 'safety', label: 'Safety' }
];

export const INSPECTION_CONDITIONS = [
  { value: 'excellent', label: 'Excellent', color: 'emerald' },
  { value: 'good', label: 'Good', color: 'blue' },
  { value: 'fair', label: 'Fair', color: 'amber' },
  { value: 'poor', label: 'Poor', color: 'red' },
  { value: 'na', label: 'N/A', color: 'gray' }
];

// ============ TIME OPTIONS ============

export const LEASE_TERMS = [
  { value: 6, label: '6 Months' },
  { value: 12, label: '12 Months' },
  { value: 18, label: '18 Months' },
  { value: 24, label: '24 Months' }
];

export const PAYMENT_DUE_DAYS = [
  { value: 1, label: '1st of the month' },
  { value: 5, label: '5th of the month' },
  { value: 10, label: '10th of the month' },
  { value: 15, label: '15th of the month' }
];

export const GRACE_PERIOD_DAYS = [
  { value: 0, label: 'No grace period' },
  { value: 3, label: '3 days' },
  { value: 5, label: '5 days' },
  { value: 7, label: '7 days' },
  { value: 10, label: '10 days' }
];

// ============ US STATES ============

export const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
  { value: 'DC', label: 'District of Columbia' }
];

// ============ TIMEZONES ============

export const TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Anchorage', label: 'Alaska Time (AKT)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)' }
];

// ============ CURRENCIES ============

export const CURRENCIES = [
  { value: 'USD', label: 'US Dollar ($)', symbol: '$' },
  { value: 'CAD', label: 'Canadian Dollar ($)', symbol: '$' },
  { value: 'EUR', label: 'Euro (€)', symbol: '€' },
  { value: 'GBP', label: 'British Pound (£)', symbol: '£' }
];

// ============ DATE FORMATS ============

export const DATE_FORMATS = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' }
];

// ============ REPORT TYPES ============

export const REPORT_TYPES = [
  { value: 'rent_roll', label: 'Rent Roll', category: 'financial' },
  { value: 'income_statement', label: 'Income Statement', category: 'financial' },
  { value: 'balance_sheet', label: 'Balance Sheet', category: 'financial' },
  { value: 'cash_flow', label: 'Cash Flow', category: 'financial' },
  { value: 'aged_receivables', label: 'Aged Receivables', category: 'financial' },
  { value: 'aged_payables', label: 'Aged Payables', category: 'financial' },
  { value: 'occupancy', label: 'Occupancy Report', category: 'operations' },
  { value: 'vacancy', label: 'Vacancy Report', category: 'operations' },
  { value: 'lease_expiration', label: 'Lease Expiration', category: 'leasing' },
  { value: 'tenant_ledger', label: 'Tenant Ledger', category: 'financial' },
  { value: 'maintenance_summary', label: 'Maintenance Summary', category: 'operations' },
  { value: 'vendor_spend', label: 'Vendor Spend', category: 'financial' },
  { value: 'owner_statement', label: 'Owner Statement', category: 'financial' },
  { value: 'tax_1099', label: '1099 Report', category: 'compliance' }
];

// ============ AMENITIES ============

export const COMMON_AMENITIES = [
  'Pool',
  'Fitness Center',
  'Clubhouse',
  'Business Center',
  'Dog Park',
  'Playground',
  'BBQ Area',
  'Tennis Court',
  'Basketball Court',
  'Laundry Facility',
  'Package Lockers',
  'Covered Parking',
  'Garage',
  'EV Charging',
  'Storage Units',
  'Concierge',
  'Doorman',
  'Rooftop Deck'
];

export const UNIT_AMENITIES = [
  'Air Conditioning',
  'Dishwasher',
  'Washer/Dryer',
  'Washer/Dryer Hookups',
  'Balcony',
  'Patio',
  'Hardwood Floors',
  'Carpet',
  'Fireplace',
  'Walk-in Closet',
  'High Ceilings',
  'Stainless Steel Appliances',
  'Granite Counters',
  'Island Kitchen',
  'Smart Thermostat',
  'Smart Lock',
  'Pet Friendly'
];

// ============ NOTIFICATION TYPES ============

export const NOTIFICATION_TYPES = [
  { value: 'rent_reminder', label: 'Rent Reminder' },
  { value: 'payment_received', label: 'Payment Received' },
  { value: 'payment_failed', label: 'Payment Failed' },
  { value: 'late_payment', label: 'Late Payment' },
  { value: 'lease_expiring', label: 'Lease Expiring' },
  { value: 'maintenance_update', label: 'Maintenance Update' },
  { value: 'maintenance_completed', label: 'Maintenance Completed' },
  { value: 'new_message', label: 'New Message' },
  { value: 'announcement', label: 'Announcement' },
  { value: 'document_ready', label: 'Document Ready' }
];

// ============ FILE TYPES ============

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
