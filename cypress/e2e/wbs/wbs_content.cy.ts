/// <reference types="cypress" />

const pages = [
  '/page/mekanisme-pelaporan',
  '/page/ruang-lingkup',
  '/page/perlindungan-pelapor',
  '/page/manual'
];

describe('WBS - Konten Kunci', () => {
  pages.forEach((p) => {
    it(`Halaman ${p} tampil tanpa 404/500`, () => {
      cy.visit(p);
      cy.contains(/mekanisme|ruang lingkup|perlindungan|manual|panduan/i).should('be.visible');
      cy.contains(/404|not found|500/i).should('not.exist');
    });
  });
});
