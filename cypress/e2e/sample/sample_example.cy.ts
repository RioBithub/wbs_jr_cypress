/// <reference types="cypress" />

/**
 * Contoh untuk web lain: set baseUrl via env/config,
 * lalu pakai pola spec ini.
 */
describe('Sample Site - Example Cypress', () => {
  it('Visits example and asserts', () => {
    cy.visit('/'); // gunakan baseUrl dari config/env
    cy.contains(/type/i).click();
    cy.url().should('include', '/commands/actions');
    cy.get('.action-email').type('fake@email.com').should('have.value', 'fake@email.com');
  });
});
