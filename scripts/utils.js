/**
 * Clara Pipeline — Shared Utilities
 * Zero external dependencies. Pure Node.js.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ─── Paths ───────────────────────────────────────────────
const ROOT = path.resolve(__dirname, '..');
const INPUTS_DIR = path.join(ROOT, 'inputs');
const OUTPUTS_DIR = path.join(ROOT, 'outputs', 'accounts');
const TEMPLATES_DIR = path.join(ROOT, 'templates');

// ─── ID Generation ──────────────────────────────────────
function generateAccountId(companyName) {
    const slug = companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const hash = crypto.createHash('md5').update(companyName).digest('hex').slice(0, 6);
    return `${slug}-${hash}`;
}

// ─── File I/O ────────────────────────────────────────────
function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

function readJSON(filePath) {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeJSON(filePath, data) {
    ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
}

function writeText(filePath, text) {
    ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, text, 'utf-8');
}

function readText(filePath) {
    return fs.readFileSync(filePath, 'utf-8');
}

function listFiles(dir, ext) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter(f => f.endsWith(ext))
        .map(f => path.join(dir, f))
        .sort();
}

// ─── Deep Merge ──────────────────────────────────────────
function deepMerge(target, source) {
    const result = { ...target };
    for (const key of Object.keys(source)) {
        const srcVal = source[key];
        const tgtVal = target[key];
        if (srcVal === null || srcVal === undefined || srcVal === '') continue;
        if (Array.isArray(srcVal)) {
            if (srcVal.length === 0) continue;
            result[key] = srcVal;
        } else if (typeof srcVal === 'object' && typeof tgtVal === 'object' && !Array.isArray(tgtVal)) {
            result[key] = deepMerge(tgtVal, srcVal);
        } else {
            result[key] = srcVal;
        }
    }
    return result;
}

// ─── Logging ─────────────────────────────────────────────
const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
let currentLogLevel = LOG_LEVELS.INFO;

function setLogLevel(level) {
    currentLogLevel = LOG_LEVELS[level] || LOG_LEVELS.INFO;
}

function log(level, ...args) {
    if (LOG_LEVELS[level] >= currentLogLevel) {
        const ts = new Date().toISOString();
        const prefix = `[${ts}] [${level}]`;
        console.log(prefix, ...args);
    }
}

const logger = {
    debug: (...args) => log('DEBUG', ...args),
    info: (...args) => log('INFO', ...args),
    warn: (...args) => log('WARN', ...args),
    error: (...args) => log('ERROR', ...args),
};

// ─── Timestamp ───────────────────────────────────────────
function timestamp() {
    return new Date().toISOString();
}

// ─── Account output paths ────────────────────────────────
function getAccountDir(accountId, version) {
    return path.join(OUTPUTS_DIR, accountId, version);
}

function getMemoPath(accountId, version) {
    return path.join(getAccountDir(accountId, version), 'account-memo.json');
}

function getAgentSpecPath(accountId, version) {
    return path.join(getAccountDir(accountId, version), 'agent-spec.json');
}

function getChangelogPath(accountId) {
    return path.join(getAccountDir(accountId, 'v2'), 'changelog.md');
}

function getChangesJsonPath(accountId) {
    return path.join(getAccountDir(accountId, 'v2'), 'changes.json');
}

// ─── Account index (for matching onboarding to demo) ────
const ACCOUNT_INDEX_PATH = path.join(OUTPUTS_DIR, '_account-index.json');

function loadAccountIndex() {
    if (fs.existsSync(ACCOUNT_INDEX_PATH)) {
        return readJSON(ACCOUNT_INDEX_PATH);
    }
    return {};
}

function saveAccountIndex(index) {
    writeJSON(ACCOUNT_INDEX_PATH, index);
}

function registerAccount(companyName, accountId, sourceFile) {
    const index = loadAccountIndex();
    const key = companyName.toLowerCase().trim();
    index[key] = { account_id: accountId, company_name: companyName, source_file: sourceFile };
    saveAccountIndex(index);
}

function findAccountByCompany(companyName) {
    const index = loadAccountIndex();
    const key = companyName.toLowerCase().trim();
    // Direct match
    if (index[key]) return index[key];

    // Normalize: strip apostrophes, extra spaces, and known suffixes
    const normalize = str => str
        .toLowerCase()
        .replace(/['']/g, '')
        .replace(/\s+(services|solutions|systems|inc|llc|corp|co|ltd|protection|electrical|electric|alarm|sprinkler|hvac)\b/gi, '')
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const normalizedKey = normalize(companyName);

    // Fuzzy match — check normalized versions
    for (const [k, v] of Object.entries(index)) {
        const normalizedK = normalize(k);
        if (normalizedK === normalizedKey) return v;
        if (normalizedK.includes(normalizedKey) || normalizedKey.includes(normalizedK)) return v;
        // Word overlap check: if 50%+ of words match
        const wordsA = normalizedKey.split(' ').filter(w => w.length > 2);
        const wordsB = normalizedK.split(' ').filter(w => w.length > 2);
        const overlap = wordsA.filter(w => wordsB.includes(w)).length;
        if (overlap > 0 && overlap >= Math.min(wordsA.length, wordsB.length) * 0.5) return v;
    }
    return null;
}

module.exports = {
    ROOT, INPUTS_DIR, OUTPUTS_DIR, TEMPLATES_DIR,
    generateAccountId, ensureDir, readJSON, writeJSON, writeText, readText, listFiles,
    deepMerge, logger, setLogLevel, timestamp,
    getAccountDir, getMemoPath, getAgentSpecPath, getChangelogPath, getChangesJsonPath,
    loadAccountIndex, saveAccountIndex, registerAccount, findAccountByCompany,
};
