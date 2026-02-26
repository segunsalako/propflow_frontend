// E2E Tests - Authentication
// frontend/cypress/e2e/auth.cy.ts

describe('Authentication', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('should display login form', () => {
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible');
  });

  it('should show error with invalid credentials', () => {
    cy.get('input[name="email"]').type('invalid@email.com');
    cy.get('input[name="password"]').type('wrongpassword');
    cy.get('button[type="submit"]').click();
    
    cy.contains('Invalid credentials').should('be.visible');
  });

  it('should login successfully with valid credentials', () => {
    cy.get('input[name="email"]').type(Cypress.env('testUser').email);
    cy.get('input[name="password"]').type(Cypress.env('testUser').password);
    cy.get('button[type="submit"]').click();
    
    cy.url().should('include', '/dashboard');
    cy.contains('Dashboard').should('be.visible');
  });

  it('should redirect to login when accessing protected route', () => {
    cy.visit('/properties');
    cy.url().should('include', '/login');
  });

  it('should logout successfully', () => {
    cy.login();
    cy.visit('/dashboard');
    cy.get('[data-testid="user-menu"]').click();
    cy.contains('Logout').click();
    cy.url().should('include', '/login');
  });
});

// E2E Tests - Properties
// frontend/cypress/e2e/properties.cy.ts

describe('Properties', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/properties');
  });

  it('should display properties list', () => {
    cy.get('[data-testid="properties-list"]').should('be.visible');
  });

  it('should open create property modal', () => {
    cy.contains('Add Property').click();
    cy.get('[data-testid="property-modal"]').should('be.visible');
  });

  it('should create a new property', () => {
    cy.contains('Add Property').click();
    
    cy.get('input[name="name"]').type('Test Property');
    cy.get('input[name="address"]').type('123 Test Street');
    cy.get('input[name="city"]').type('Test City');
    cy.get('input[name="state"]').type('TX');
    cy.get('input[name="zip"]').type('75001');
    cy.get('select[name="property_type"]').select('residential');
    cy.get('input[name="total_units"]').type('10');
    
    cy.get('button[type="submit"]').click();
    
    cy.contains('Property created successfully').should('be.visible');
    cy.contains('Test Property').should('be.visible');
  });

  it('should search properties', () => {
    cy.get('input[placeholder*="Search"]').type('Test');
    cy.get('[data-testid="properties-list"]').children().should('have.length.at.least', 1);
  });

  it('should navigate to property detail', () => {
    cy.get('[data-testid="property-card"]').first().click();
    cy.url().should('include', '/properties/');
    cy.get('[data-testid="property-detail"]').should('be.visible');
  });
});

// E2E Tests - Tenants
// frontend/cypress/e2e/tenants.cy.ts

describe('Tenants', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/tenants');
  });

  it('should display tenants list', () => {
    cy.get('[data-testid="tenants-table"]').should('be.visible');
  });

  it('should create a new tenant', () => {
    cy.contains('Add Tenant').click();
    
    cy.get('input[name="first_name"]').type('John');
    cy.get('input[name="last_name"]').type('Doe');
    cy.get('input[name="email"]').type('john.doe@example.com');
    cy.get('input[name="phone"]').type('555-0100');
    
    cy.get('button[type="submit"]').click();
    
    cy.contains('Tenant created successfully').should('be.visible');
  });

  it('should filter tenants by status', () => {
    cy.get('select[name="status"]').select('active');
    cy.get('[data-testid="tenants-table"] tbody tr').each(($row) => {
      cy.wrap($row).should('contain', 'Active');
    });
  });
});

// E2E Tests - Work Orders
// frontend/cypress/e2e/work-orders.cy.ts

describe('Work Orders', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/maintenance');
  });

  it('should display work orders', () => {
    cy.get('[data-testid="work-orders-list"]').should('be.visible');
  });

  it('should create a work order', () => {
    cy.contains('New Work Order').click();
    
    cy.get('select[name="unit_id"]').select(1);
    cy.get('input[name="title"]').type('Leaky Faucet');
    cy.get('textarea[name="description"]').type('Kitchen faucet is dripping');
    cy.get('select[name="category"]').select('plumbing');
    cy.get('select[name="priority"]').select('medium');
    
    cy.get('button[type="submit"]').click();
    
    cy.contains('Work order created').should('be.visible');
  });

  it('should filter by priority', () => {
    cy.get('select[name="priority-filter"]').select('emergency');
    cy.wait(500);
    cy.get('[data-testid="work-order-card"]').each(($card) => {
      cy.wrap($card).should('contain', 'Emergency');
    });
  });

  it('should update work order status', () => {
    cy.get('[data-testid="work-order-card"]').first().click();
    cy.get('select[name="status"]').select('in_progress');
    cy.contains('Save').click();
    cy.contains('Status updated').should('be.visible');
  });
});

// E2E Tests - Dashboard
// frontend/cypress/e2e/dashboard.cy.ts

describe('Dashboard', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/dashboard');
  });

  it('should display dashboard metrics', () => {
    cy.get('[data-testid="metric-card"]').should('have.length.at.least', 4);
  });

  it('should display occupancy chart', () => {
    cy.get('[data-testid="occupancy-chart"]').should('be.visible');
  });

  it('should display recent activity', () => {
    cy.get('[data-testid="recent-activity"]').should('be.visible');
  });

  it('should navigate to property from quick link', () => {
    cy.get('[data-testid="quick-link-properties"]').click();
    cy.url().should('include', '/properties');
  });
});

// E2E Tests - Payments
// frontend/cypress/e2e/payments.cy.ts

describe('Payments', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/payments');
  });

  it('should display payments list', () => {
    cy.get('[data-testid="payments-table"]').should('be.visible');
  });

  it('should record a payment', () => {
    cy.contains('Record Payment').click();
    
    cy.get('select[name="lease_id"]').select(1);
    cy.get('input[name="amount"]').type('1500');
    cy.get('select[name="payment_type"]').select('rent');
    cy.get('select[name="payment_method"]').select('ach');
    
    cy.get('button[type="submit"]').click();
    
    cy.contains('Payment recorded').should('be.visible');
  });

  it('should filter by date range', () => {
    cy.get('input[name="start_date"]').type('2024-01-01');
    cy.get('input[name="end_date"]').type('2024-12-31');
    cy.contains('Apply Filter').click();
    
    cy.get('[data-testid="payments-table"] tbody tr').should('exist');
  });
});
