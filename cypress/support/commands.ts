// Cypress Custom Commands
// frontend/cypress/support/commands.ts

declare global {
  namespace Cypress {
    interface Chainable {
      login(email?: string, password?: string): Chainable<void>;
      logout(): Chainable<void>;
      createProperty(property: Partial<Property>): Chainable<void>;
      createTenant(tenant: Partial<Tenant>): Chainable<void>;
      createWorkOrder(workOrder: Partial<WorkOrder>): Chainable<void>;
      apiLogin(email?: string, password?: string): Chainable<string>;
    }
  }
}

interface Property {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  property_type: string;
  total_units: number;
}

interface Tenant {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
}

interface WorkOrder {
  unit_id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
}

// Login via UI
Cypress.Commands.add('login', (email?: string, password?: string) => {
  const testEmail = email || Cypress.env('testUser').email;
  const testPassword = password || Cypress.env('testUser').password;

  cy.session([testEmail, testPassword], () => {
    cy.visit('/login');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });
});

// Login via API (faster for tests that don't test login)
Cypress.Commands.add('apiLogin', (email?: string, password?: string) => {
  const testEmail = email || Cypress.env('testUser').email;
  const testPassword = password || Cypress.env('testUser').password;

  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/auth/login`,
    body: {
      email: testEmail,
      password: testPassword,
    },
  }).then((response) => {
    const token = response.body.token;
    window.localStorage.setItem('token', token);
    return token;
  });
});

// Logout
Cypress.Commands.add('logout', () => {
  cy.clearLocalStorage('token');
  cy.visit('/login');
});

// Create property helper
Cypress.Commands.add('createProperty', (property: Partial<Property>) => {
  const defaults: Property = {
    name: 'Test Property',
    address: '123 Test St',
    city: 'Test City',
    state: 'TX',
    zip: '75001',
    property_type: 'residential',
    total_units: 10,
  };

  const data = { ...defaults, ...property };

  cy.visit('/properties');
  cy.contains('Add Property').click();
  
  cy.get('input[name="name"]').type(data.name);
  cy.get('input[name="address"]').type(data.address);
  cy.get('input[name="city"]').type(data.city);
  cy.get('input[name="state"]').type(data.state);
  cy.get('input[name="zip"]').type(data.zip);
  cy.get('select[name="property_type"]').select(data.property_type);
  cy.get('input[name="total_units"]').clear().type(data.total_units.toString());
  
  cy.get('button[type="submit"]').click();
  cy.contains('Property created').should('be.visible');
});

// Create tenant helper
Cypress.Commands.add('createTenant', (tenant: Partial<Tenant>) => {
  const defaults: Tenant = {
    first_name: 'Test',
    last_name: 'Tenant',
    email: `test${Date.now()}@example.com`,
    phone: '555-0100',
  };

  const data = { ...defaults, ...tenant };

  cy.visit('/tenants');
  cy.contains('Add Tenant').click();
  
  cy.get('input[name="first_name"]').type(data.first_name);
  cy.get('input[name="last_name"]').type(data.last_name);
  cy.get('input[name="email"]').type(data.email);
  cy.get('input[name="phone"]').type(data.phone);
  
  cy.get('button[type="submit"]').click();
  cy.contains('Tenant created').should('be.visible');
});

// Create work order helper
Cypress.Commands.add('createWorkOrder', (workOrder: Partial<WorkOrder>) => {
  const defaults: WorkOrder = {
    unit_id: '',
    title: 'Test Work Order',
    description: 'Test description',
    category: 'other',
    priority: 'medium',
  };

  const data = { ...defaults, ...workOrder };

  cy.visit('/maintenance');
  cy.contains('New Work Order').click();
  
  if (data.unit_id) {
    cy.get('select[name="unit_id"]').select(data.unit_id);
  } else {
    cy.get('select[name="unit_id"]').select(1);
  }
  
  cy.get('input[name="title"]').type(data.title);
  cy.get('textarea[name="description"]').type(data.description);
  cy.get('select[name="category"]').select(data.category);
  cy.get('select[name="priority"]').select(data.priority);
  
  cy.get('button[type="submit"]').click();
  cy.contains('Work order created').should('be.visible');
});

export {};
