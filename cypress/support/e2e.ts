import './commands'

// Opsional: jangan matikan test kalau ada error JS dari app
Cypress.on('uncaught:exception', () => false)

// Reset & tanda mulai run
before(() => {
  cy.task('jr:reset')
  cy.task('jr:append', { type: 'run:start', startedAt: new Date().toISOString() })
})

// Tanda selesai run
after(() => {
  cy.task('jr:append', { type: 'run:end', endedAt: new Date().toISOString() })
})

// Log setiap test case (gunakan function, bukan arrow, agar Mocha context tersedia)
afterEach(function () {
  // Mocha context bisa beda versi → pakai cast agar aman
  const t: any = (this as any).currentTest || {}

  // Beberapa environment expose titlePath sebagai function, sebagian sebagai array
  const titlePath =
    typeof t.titlePath === 'function' ? t.titlePath() :
    Array.isArray(t.titlePath) ? t.titlePath :
    t.fullTitle?.() ? [t.fullTitle()] :
    [t.title]

  const rec = {
    type: 'test' as const,
    spec: (Cypress.spec as any)?.relative || Cypress.spec.name,
    title: titlePath,
    state: t.state,               // 'passed' | 'failed'
    duration: t.duration ?? null, // ms
    startedAt: t.startedAt || null,
    finishedAt: t.wallClockEndedAt || null,
    err: t.err
      ? { message: t.err.message || String(t.err), stack: t.err.stack || null }
      : null,
  }

  cy.task('jr:append', rec)
})
