/// <reference types="cypress" />

describe('WBS - Pelaporan Anonim minimal', () => {
  it('Submit anonim menampilkan info cek status', () => {
    cy.visit('/laporan/tambah');
    cy.contains(/anonim|anonymous/i).parents('label,div,li')
      .find('input[type="checkbox"], input[type="radio"]').check({ force: true });
    cy.get('input[placeholder*="judul" i], input[name="judul"]').type('Laporan Anonim – Local');
    cy.get('textarea[placeholder*="deskripsi" i], textarea[name="deskripsi"]').type('Deskripsi uji anonim (local run)');
    cy.contains(/kirim|submit|laporkan/i).click();
    cy.contains(/kode|token|cara cek|status laporan/i, { timeout: 10000 }).should('be.visible');
  });
});
