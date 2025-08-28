/// <reference types="cypress" />

describe('WBS JR - Smoke Flow (Production-safe)', () => {
  it('Landing → Mekanisme Pelaporan (robust)', () => {
    cy.visit('/');

    // Klik link di dropdown (boleh hidden) → paksa
    cy.get('a[href*="/page/mekanisme-pelaporan"]')
      .first()
      .click({ force: true });

    // Pastikan sudah di halaman target
    cy.location('pathname', { timeout: 10000 })
      .should('include', '/page/mekanisme-pelaporan');

    // Asersi yang tidak ketabrak dropdown:
    // 1) Judul tab (title) memuat kata "Mekanisme Pelaporan"
    cy.title().should('match', /mekanisme pelaporan/i);

    // 2) Heading/elemen visible mengandung teks "Mekanisme"
    cy.get('h1, h2, h3, .page-title, .title, .breadcrumb')
      .filter(':visible')
      .should('contain.text', 'Mekanisme');
  });

  it('Login page menampilkan JR-SSO & Login Eksternal', () => {
    cy.visit('/login');
    cy.contains(/jr-?sso/i).should('be.visible');
    cy.contains(/login eksternal/i).should('be.visible');
  });

  it('Tambah Laporan (Step 1) kosong → muncul validasi (tanpa lewati reCAPTCHA)', () => {
    cy.visit('/laporan/tambah');
    cy.contains('button, [role="button"]',
      /(ke step 2\/2|lanjut|selanjutnya|berikut|next)/i,
      { timeout: 10000 }
    ).click();

    cy.url().should('include', '/laporan/tambah');
    cy.contains(/wajib|harus diisi|required|tidak boleh kosong|silakan isi/i).should('be.visible');
    cy.get('iframe[src*="recaptcha"]').should('exist');
  });
});
