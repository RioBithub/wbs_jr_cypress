// server.js — WBS Cypress GUI Runner (production-safe)
const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5176;

// Serve static UI
app.use(express.static(path.join(__dirname, 'public')));

// SSE untuk live log
const clients = new Set();
app.get('/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders();
  res.write('retry: 1000\n\n');
  clients.add(res);
  req.on('close', () => clients.delete(res));
});

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(payload);
}

const resultsDir = path.join(__dirname, 'results');
if (!fs.existsSync(resultsDir)) fs.mkdirSync(resultsDir);
const latestPath = path.join(resultsDir, 'latest.json');

let running = false;
let lastSummary = null;

app.get('/status', (_req, res) => res.json({ running, lastSummary }));

app.get('/results/latest', (_req, res) => {
  if (fs.existsSync(latestPath)) res.sendFile(latestPath);
  else res.json({ message: 'no results yet' });
});

app.post('/run', (req, res) => {
  if (running) return res.status(409).json({ error: 'A run is already in progress' });

  const baseUrl = req.body.baseUrl || 'https://wbs.jasaraharja.co.id';
  const browser = req.body.browser || 'chrome';
  const spec = req.body.spec || 'cypress/e2e/wbs/wbs_e2e_public.cy.js';

  running = true;
  lastSummary = null;
  broadcast('run-start', { baseUrl, browser, spec });

  const args = [
    'cypress',
    'run',
    '--browser', browser,
    '--reporter', 'json',
    '--spec', spec,
    '--config', `baseUrl=${baseUrl}`,
  ];

  const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', args, {
    cwd: __dirname,
    shell: false,
    env: { ...process.env },
  });

  let stdoutBuf = '';
  child.stdout.on('data', (d) => {
    const s = d.toString();
    stdoutBuf += s;
    broadcast('log', { stream: 'stdout', data: s });
  });
  child.stderr.on('data', (d) => {
    broadcast('log', { stream: 'stderr', data: d.toString() });
  });
  child.on('close', (code) => {
    running = false;

    // Ambil JSON reporter terakhir dari output
    let parsed = null;
    try {
      const start = stdoutBuf.lastIndexOf('{');
      const end = stdoutBuf.lastIndexOf('}');
      if (start !== -1 && end !== -1 && end > start) {
        parsed = JSON.parse(stdoutBuf.slice(start, end + 1));
      }
    } catch { /* ignore */ }

    if (parsed) {
      fs.writeFileSync(latestPath, JSON.stringify(parsed, null, 2));
      lastSummary = {
        totalTests: parsed.totalTests || 0,
        totalFailed: parsed.totalFailed || 0,
        totalPassed: parsed.totalPassed || 0,
        totalPending: parsed.totalPending || 0,
        totalDuration: parsed.totalDuration,
        browserName: parsed.browserName,
        osName: parsed.osName,
        startedTestsAt: parsed.startedTestsAt,
        endedTestsAt: parsed.endedTestsAt,
        code,
      };
    } else {
      lastSummary = { code, note: 'Could not parse JSON reporter output' };
    }
    broadcast('run-end', lastSummary);
  });

  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[WBS GUI] http://localhost:${PORT}`);
});
