/**
 * Clara Pipeline — Dashboard Server
 * Serves the dashboard UI and exposes a JSON API for account data.
 *
 * Usage: node scripts/serve-dashboard.js [port]
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { OUTPUTS_DIR } = require('./utils');

const DASHBOARD_DIR = path.resolve(__dirname, '..', 'dashboard');
const PORT = parseInt(process.argv[2] || '3939', 10);

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
};

// ─── Load All Account Data ──────────────────────────────
function loadAllAccounts() {
    const accounts = {};
    if (!fs.existsSync(OUTPUTS_DIR)) return accounts;

    const dirs = fs.readdirSync(OUTPUTS_DIR).filter(d => {
        return d !== '_account-index.json' && fs.statSync(path.join(OUTPUTS_DIR, d)).isDirectory();
    });

    for (const accountId of dirs) {
        const accountDir = path.join(OUTPUTS_DIR, accountId);
        const entry = { account_id: accountId, company_name: accountId };

        // Load v1
        const v1MemoPath = path.join(accountDir, 'v1', 'account-memo.json');
        const v1SpecPath = path.join(accountDir, 'v1', 'agent-spec.json');
        if (fs.existsSync(v1MemoPath)) {
            const memo = JSON.parse(fs.readFileSync(v1MemoPath, 'utf-8'));
            entry.company_name = memo.company_name || accountId;
            entry.v1 = {
                memo,
                spec: fs.existsSync(v1SpecPath) ? JSON.parse(fs.readFileSync(v1SpecPath, 'utf-8')) : null,
            };
        }

        // Load v2
        const v2MemoPath = path.join(accountDir, 'v2', 'account-memo.json');
        const v2SpecPath = path.join(accountDir, 'v2', 'agent-spec.json');
        const changelogPath = path.join(accountDir, 'v2', 'changelog.md');
        if (fs.existsSync(v2MemoPath)) {
            entry.v2 = {
                memo: JSON.parse(fs.readFileSync(v2MemoPath, 'utf-8')),
                spec: fs.existsSync(v2SpecPath) ? JSON.parse(fs.readFileSync(v2SpecPath, 'utf-8')) : null,
                changelog: fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, 'utf-8') : null,
            };
        }

        accounts[accountId] = entry;
    }

    return accounts;
}

// ─── HTTP Server ────────────────────────────────────────
const server = http.createServer((req, res) => {
    // API: account data
    if (req.url === '/api/accounts') {
        const data = loadAllAccounts();
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify(data));
        return;
    }

    // Static files
    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = path.join(DASHBOARD_DIR, filePath);

    const ext = path.extname(filePath);
    const mime = MIME_TYPES[ext] || 'text/plain';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not Found');
            return;
        }
        res.writeHead(200, { 'Content-Type': mime });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`\n  ┌─────────────────────────────────────────┐`);
    console.log(`  │  Clara Pipeline Dashboard               │`);
    console.log(`  │  http://localhost:${PORT}                  │`);
    console.log(`  └─────────────────────────────────────────┘\n`);
    console.log(`  Serving dashboard from: ${DASHBOARD_DIR}`);
    console.log(`  Account data from:      ${OUTPUTS_DIR}`);
    console.log(`  Press Ctrl+C to stop.\n`);
});
