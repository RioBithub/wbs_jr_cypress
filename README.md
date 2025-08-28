# Cypress Local (Multi Web) — Fokus WBS JR

## 1) Prasyarat
- Node.js LTS (v18+ disarankan)
- NPM

## 2) Instalasi
```bash
npm i
```
*(Jika belum init: `npm init -y && npm i -D cypress typescript`)*

## 3) Menjalankan Cypress
### GUI (runner):
- **Linux/Mac**
  ```bash
  CYPRESS_baseUrl=https://wbs.jasaraharja.co.id npx cypress open
  ```
- **Windows PowerShell**
  ```powershell
  $env:CYPRESS_baseUrl="https://wbs.jasaraharja.co.id"; npx cypress open
  ```

Atau gunakan script siap pakai:
```bash
# Linux/Mac
npm run cy:open:wbs
# Headless
npm run cy:run:wbs
```

### Headless umum:
```bash
npx cypress run --config baseUrl=https://wbs.jasaraharja.co.id
```

## 4) Struktur
- `cypress/e2e/wbs/*` → test untuk WBS
- `cypress/e2e/sample/*` → contoh untuk web lain
- `cypress/support/commands.ts` → command generik (loginExternal)
- `cypress.config.ts` → bisa override baseUrl via env `CYPRESS_baseUrl`

## 5) Tips Selector
- Minta tim dev menambahkan atribut `data-testid` pada elemen penting.
- Gunakan selector stabil: `[data-testid="submit-report"]`, bukan `.btn:nth-child(3)`.

## 6) Jalur cepat
```bash
# GUI WBS (Windows)
$env:CYPRESS_baseUrl="https://wbs.jasaraharja.co.id"; npx cypress open

# Headless WBS
npx cypress run --browser chrome --config baseUrl=https://wbs.jasaraharja.co.id
```
