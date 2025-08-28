/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      loginExternal(email: string, password: string): Chainable<void>;
    }
  }
}

/**
 * Contoh command login eksternal generik (sesuaikan selector).
 * Untuk WBS, gunakan di spec wbs kalau diperlukan.
 */
Cypress.Commands.add('loginExternal', (email: string, password: string) => {
  cy.visit('/login');
  cy.contains(/login eksternal/i).click({ force: true });
  cy.get('input[type="email"], input[placeholder*="email" i]').first().clear().type(email, { log: false });
  cy.get('input[type="password"], input[placeholder*="password" i]').first().clear().type(password, { log: false });
  cy.contains('button, [role="button"]', /masuk|login/i).click();
  cy.contains(/tambah laporan|mekanisme|beranda|dashboard/i, { timeout: 10000 }).should('be.visible');
});

export {};
