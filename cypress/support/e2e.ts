// Cypress Support File
// frontend/cypress/support/e2e.ts

import './commands';

// Prevent uncaught exception failures
Cypress.on('uncaught:exception', (err, runnable) => {
  // Return false to prevent test failure
  return false;
});

// Global before each
beforeEach(() => {
  // Clear local storage between tests
  cy.clearLocalStorage();
});
