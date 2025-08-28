/// <reference types="cypress" />

/**
 * Production-safe E2E suite untuk WBS JR.
 * Jalankan dengan baseUrl:
 *  - Windows PS: $env:CYPRESS_baseUrl="https://wbs.jasaraharja.co.id"; npx cypress open
 *  - Headless  : npx cypress run --browser chrome --config baseUrl=https://wbs.jasaraharja.co.id
 */

describe('WBS JR - Public E2E (Production-safe)', () => {
  // Helper robust nav ke halaman konten (meski menu item di dropdown hidden)
  const goToContent = (hrefContains: string, titleRegex: RegExp, visibleText: RegExp) => {
    cy.visit('/');
    cy.get(`a[href*="${hrefContains}"]`).first().click({ force: true });
    cy.location('pathname', { timeout: 10000 }).should('include', hrefContains);
    cy.title().should('match', titleRegex);
    cy.get('h1, h2, h3, .page-title, .title, .breadcrumb')
      .filter(':visible')
      .should(($el) => {
        const txt = ($el.text() || '').toLowerCase();
        expect(txt).to.match(visibleText);
      });
  };

  it('Halaman Mekanisme Pelaporan dapat diakses & menampilkan judul', () => {
    goToContent('/page/mekanisme-pelaporan', /mekanisme/i, /mekanisme/);
  });

  it('Halaman Ruang Lingkup dapat diakses & menampilkan judul', () => {
    goToContent('/page/ruang-lingkup', /ruang lingkup/i, /ruang|lingkup/);
  });

  it('Halaman Perlindungan Pelapor dapat diakses & menampilkan judul', () => {
    goToContent('/page/perlindungan-pelapor', /perlindungan/i, /perlindungan|pelapor/);
  });

  it('Route yang harus login → redirect ke /login ATAU tampil halaman Laporan Saya', () => {
  cy.visit('/laporan/detail', { failOnStatusCode: false });

  cy.location('pathname', { timeout: 8000 }).then((path) => {
    if (String(path).includes('/login')) {
      cy.log('Redirected ke /login');
      cy.contains(/login eksternal|jr-?sso|masuk/i).should('be.visible');
    } else {
      // Tidak redirect: pastikan halaman memang menampilkan konten "Laporan Saya"
      cy.title().should('match', /laporan/i);
      cy.get('h1, h2, h3, .page-title, .title, .breadcrumb').filter(':visible')
        .should(($el) => {
          const txt = ($el.text() || '').toLowerCase();
          expect(txt).to.match(/laporan/);
        });
    }
  });
});


  it('Reset password: halaman terbuka & form bisa dikirim (tanpa verifikasi hasil)', () => {
    cy.visit('/password/reset');
    cy.get('input[type="email"], input[placeholder*="email" i]').first().type('user@invalid-example.test');
    cy.contains('button, [type="submit"], [role="button"]', /kirim|submit|send|reset/i).first().click();
    cy.get('div, .alert, [role="alert"]').filter(':visible').should('exist');
  });

  it('Tambah Laporan (Step 1) - isi minimal lalu klik next → terblokir reCAPTCHA (validasi muncul)', () => {
  cy.visit('/laporan/tambah');

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = String(today.getFullYear());
  const dateStr = `${dd}/${mm}/${yyyy}`;

  // Tanggal (jika ada)
  cy.get('body').then(($b) => {
    const selDate = 'input[name="tanggal"], input[placeholder*="tanggal" i], input[placeholder*="dd/mm/yyyy" i]';
    if ($b.find(selDate).length) {
      cy.get(selDate).first().clear().type(dateStr, { force: true });
    }
  });

  // Tempat/Lokasi (jika ada)
  cy.get('body').then(($b) => {
    const selLoc = 'input[name="tempat"], input[placeholder*="tempat" i], input[placeholder*="lokasi" i]';
    if ($b.find(selLoc).length) {
      cy.get(selLoc).first().type('Bekasi', { force: true });
    }
  });

  // Judul (jika ada)
  cy.get('body').then(($b) => {
    const selTitle = 'input[name="judul"], input[placeholder*="judul" i]';
    if ($b.find(selTitle).length) {
      cy.get(selTitle).first().type('Uji E2E - Cypress', { force: true });
    }
  });

  // Deskripsi: coba textarea, kalau tidak ada → coba editor WYSIWYG (contenteditable/Quill)
  cy.get('body').then(($b) => {
    const selTA = 'textarea[name="deskripsi"], textarea[placeholder*="uraian" i], textarea[placeholder*="deskripsi" i]';
    const selCE = '[contenteditable="true"], .ql-editor';
    if ($b.find(selTA).length) {
      cy.get(selTA).first().type('Deskripsi uji otomatis (production-safe).', { force: true });
    } else if ($b.find(selCE).length) {
      cy.get(selCE).first().click().type('Deskripsi uji otomatis (production-safe).');
    } else {
      cy.log('Tidak ada field deskripsi yang terdeteksi — lanjutkan saja');
    }
  });

  cy.contains('button, [role="button"]', /(ke step 2\/2|lanjut|selanjutnya|berikut|next)/i, { timeout: 10000 })
    .click();

  cy.location('pathname').should('include', '/laporan/tambah');
  cy.contains(/wajib|harus diisi|required|captcha|recaptcha|verifikasi/i).should('be.visible');
  cy.get('iframe[src*="recaptcha"]').should('exist');
});


  it('Cek Status Anonim - form tampil & ID palsu menghasilkan feedback', () => {
    cy.visit('/laporan/tambah');
    cy.contains('a, button', /cek status/i).first().click({ force: true });

    cy.get('input[type="text"], input[placeholder*="id" i], input[name*="kode" i]')
      .first()
      .type('ID-SALAH-12345', { force: true });

    cy.contains('button, [type="submit"], [role="button"]', /cek|submit|kirim|search/i)
      .first()
      .click({ force: true });

    cy.get('.alert, [role="alert"], .text-danger, .text-warning')
      .filter(':visible')
      .should('exist');
  });

  it('Responsif - navbar dapat diakses di mobile', () => {
  cy.viewport(360, 720);
  cy.visit('/');

  cy.get('body').then(($b) => {
    const togglerSel = 'button.navbar-toggler, .navbar-toggler, [data-bs-toggle="collapse"]';
    if ($b.find(togglerSel).length) {
      cy.get(togglerSel).filter(':visible').first().click({ force: true });
    } else {
      cy.log('Tidak ada toggler — kemungkinan navbar selalu visible di mobile');
    }
  });

  // Setelah toggler diklik (atau jika memang visible), pastikan ada link navbar yang terlihat
  cy.get('a[href*="/page/mekanisme-pelaporan"], a[href*="/login"], a[href*="/laporan/tambah"]')
    .filter(':visible')
    .should('exist');
});

// --- Tambahan: verifikasi dropdown & semua halaman "Tentang WBS" ---

it('Dropdown "TENTANG WBS" berisi item lengkap', () => {
  cy.visit('/');

  // buka dropdown
  cy.contains('.dropdown-toggle, [data-bs-toggle="dropdown"]', /tentang wbs/i)
    .should('be.visible')
    .click({ force: true });

  // pastikan semua item muncul (case-insensitive)
  cy.contains('ul.dropdown-menu a', /apa itu wbs\?/i).should('be.visible');
  cy.contains('ul.dropdown-menu a', /mekanisme pelaporan/i).should('be.visible');
  cy.contains('ul.dropdown-menu a', /ruang lingkup/i).should('be.visible');
  cy.contains('ul.dropdown-menu a', /perlindungan pelapor/i).should('be.visible');
  cy.contains('ul.dropdown-menu a', /manual\s*-\s*user pelapor/i).should('be.visible');
});

// ============== FIX 1: Anchor "Apa itu WBS?" ==============
it('Anchor "Apa itu WBS?" bekerja', () => {
  cy.visit('/#apaituwbs');

  // Hash harus benar
  cy.location('hash').should('eq', '#apaituwbs');

  // Target anchor/elemen dengan id terkait harus ada
  cy.get('[id="apaituwbs"], a[name="apaituwbs"], [id*="apa-itu-wbs" i]').should('exist');

  // Konten sekitar anchor tampil (copy di halaman kamu)
  cy.contains(/whistleblowing system jasa raharja/i).should('be.visible');
});

// ============== FIX 2: Halaman Manual (PDF) ==============
it('Manual – User Pelapor tersedia (PDF dapat diunduh)', () => {
  // Karena /page/manual mengembalikan PDF, gunakan cy.request alih-alih cy.visit
  cy.request({
    url: '/page/manual',
    encoding: 'binary',        // agar body berupa buffer, bukan UTF-8 string
    failOnStatusCode: false,   // kalau server kirim 206 Partial Content tetap aman
  }).then((res) => {
    expect(res.status, 'HTTP status PDF').to.be.oneOf([200, 206]);
    const ct = res.headers['content-type'] || res.headers['Content-Type'];
    expect(ct).to.match(/application\/pdf|octet-stream/i);

    // ukuran minimal 10KB agar tidak berupa halaman kosong
    expect(res.body.length, 'ukuran body PDF (>10KB)').to.be.greaterThan(10_000);
  });
});


});
