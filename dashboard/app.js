/**
 * Clara Answers — Dashboard Application
 * Handles data loading, account selection, tab navigation, diff viewing.
 */

// ── State ──
let accounts = {};
let activeAccount = null;
let activeVersion = 'v1';

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
    loadAccounts();
    setupSearch();
    setupTabs();
    setupVersionToggle();
});

// ── Data Loading ──
async function loadAccounts() {
    try {
        const res = await fetch('/api/accounts');
        accounts = await res.json();
        renderAccountList();
        updateStats();
    } catch (e) {
        console.error('Failed to load accounts:', e);
    }
}

function updateStats() {
    const ids = Object.keys(accounts);
    document.getElementById('totalAccounts').textContent = ids.length;
    document.getElementById('v2Count').textContent = ids.filter(id => accounts[id].v2).length;
}

// ── Account List ──
function renderAccountList(filter = '') {
    const list = document.getElementById('accountList');
    list.innerHTML = '';

    const sortedEntries = Object.entries(accounts).sort((a, b) =>
        (a[1].company_name || '').localeCompare(b[1].company_name || '')
    );

    for (const [id, account] of sortedEntries) {
        const name = account.company_name || id;
        if (filter && !name.toLowerCase().includes(filter.toLowerCase())) continue;

        const initials = name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
        const hasV2 = !!account.v2;

        const item = document.createElement('div');
        item.className = `account-item${activeAccount === id ? ' active' : ''}`;
        item.dataset.id = id;
        item.innerHTML = `
            <div class="account-avatar">${initials}</div>
            <div class="account-info">
                <div class="account-name">${esc(name)}</div>
                <div class="account-badges">
                    <span class="version-badge v1">v1</span>
                    ${hasV2 ? '<span class="version-badge v2">v2</span>' : ''}
                </div>
            </div>
        `;
        item.addEventListener('click', () => selectAccount(id));
        list.appendChild(item);
    }
}

// ── Search ──
function setupSearch() {
    const input = document.getElementById('searchInput');
    input.addEventListener('input', (e) => {
        renderAccountList(e.target.value);
    });
}

// ── Select Account ──
function selectAccount(id) {
    activeAccount = id;
    const account = accounts[id];
    if (!account) return;

    // Default to latest version
    activeVersion = account.v2 ? 'v2' : 'v1';

    // Update sidebar
    document.querySelectorAll('.account-item').forEach(el => {
        el.classList.toggle('active', el.dataset.id === id);
    });

    // Show detail
    document.getElementById('welcomeState').style.display = 'none';
    document.getElementById('detailState').style.display = 'block';

    // Header
    document.getElementById('detailCompanyName').textContent = account.company_name || id;
    document.getElementById('detailAccountId').textContent = id;

    // Version toggle
    const btns = document.querySelectorAll('.version-btn');
    btns.forEach(btn => {
        const v = btn.dataset.version;
        btn.classList.toggle('active', v === activeVersion);
        btn.classList.toggle('disabled', v === 'v2' && !account.v2);
    });

    renderDetail();
}

// ── Version Toggle ──
function setupVersionToggle() {
    document.getElementById('versionToggle').addEventListener('click', (e) => {
        const btn = e.target.closest('.version-btn');
        if (!btn || btn.classList.contains('disabled')) return;

        activeVersion = btn.dataset.version;
        document.querySelectorAll('.version-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.version === activeVersion);
        });
        renderDetail();
    });
}

// ── Tabs ──
function setupTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
            document.querySelectorAll('.tab-panel').forEach(p => {
                p.classList.toggle('active', p.id === `panel-${target}`);
            });
        });
    });
}

// ── Render Detail ──
function renderDetail() {
    if (!activeAccount) return;
    const account = accounts[activeAccount];
    const data = account[activeVersion];
    const memo = data?.memo;
    const spec = data?.spec;

    renderOverviewCards(memo);
    renderMemo(memo);
    renderSpec(spec);
    renderPrompt(spec);
    renderDiff(account);
    renderChangelog(account);
}

// ── Overview Cards ──
function renderOverviewCards(memo) {
    if (!memo) { document.getElementById('overviewCards').innerHTML = ''; return; }

    const cards = [
        { label: 'Company', value: memo.company_name, accent: '#e53e3e' },
        { label: 'Contact', value: memo.contact_name, accent: '#ffffff' },
        { label: 'Location', value: memo.location || memo.office_address || '—', accent: '#e53e3e' },
        { label: 'CRM', value: memo.crm || '—', accent: '#ffffff' },
        { label: 'Version', value: memo.version?.toUpperCase(), accent: '#e53e3e', highlight: true },
    ];

    if (memo.business_hours?.days?.length) {
        cards.push({ label: 'Hours', value: `${memo.business_hours.start} – ${memo.business_hours.end}`, accent: '#ffffff' });
    }

    if (typeof memo.team_size === 'string' && memo.team_size) {
        cards.push({ label: 'Team', value: memo.team_size.split('.')[0], accent: '#e53e3e' });
    }

    const container = document.getElementById('overviewCards');
    container.innerHTML = cards.map(c => `
        <div class="overview-card" style="--card-accent: ${c.accent}">
            <div class="card-label">${esc(c.label)}</div>
            <div class="card-value${c.highlight ? ' highlight' : ''}">${esc(c.value || '—')}</div>
        </div>
    `).join('');
}

// ── Memo Tab ──
function renderMemo(memo) {
    const panel = document.getElementById('panel-memo');
    if (!memo) { panel.innerHTML = '<div class="diff-empty-state">No memo data available.</div>'; return; }

    let html = '<div class="memo-grid">';

    // Company Info
    html += memoSection('Company Info', [
        field('Company', memo.company_name),
        field('Contact', memo.contact_name),
        field('Role', memo.contact_role),
        field('Email', memo.contact_email),
        field('Location', memo.location),
        field('CRM', memo.crm),
    ]);

    // Business Hours
    if (memo.business_hours) {
        const bh = memo.business_hours;
        html += memoSection('Business Hours', [
            field('Days', bh.days?.length ? bh.days.join(', ') : 'Not confirmed'),
            field('Start', bh.start || 'Not confirmed'),
            field('End', bh.end || 'Not confirmed'),
            field('Timezone', bh.timezone || 'Not confirmed'),
        ]);
    }

    // Services
    html += memoSection('Services Offered', [], memo.services_supported);
    if (memo.services_not_offered?.length) {
        html += memoSection('Services Not Offered', [], memo.services_not_offered);
    }

    // Team
    if (memo.team_size) {
        html += memoSection('Team', [field('Composition', memo.team_size)]);
    }

    // Service Call Fee
    if (memo.service_call_fee) {
        const fee = memo.service_call_fee;
        html += memoSection('Pricing', [
            field('Callout Fee', fee.callout_fee),
            field('Hourly Rate', fee.hourly_rate),
            field('Billing', fee.billing_increment),
            field('Policy', fee.mention_policy),
        ]);
    }

    // Emergency
    html += memoSection('Emergency Policy', [], memo.emergency_definition);

    // Routing
    if (memo.emergency_routing_rules) {
        html += memoSection('Emergency Routing', [
            field('Who to Call', (memo.emergency_routing_rules.who_to_call || []).join(', ')),
            field('Fallback', memo.emergency_routing_rules.fallback),
        ]);
    }

    // VIP
    if (memo.vip_routing?.length) {
        html += memoSection('VIP Routing', [], memo.vip_routing);
    }

    // Plan
    if (memo.plan_details) {
        const p = memo.plan_details;
        html += memoSection('Plan Details', [
            field('Plan', p.plan),
            field('Duration', p.duration),
            field('Minutes', p.minutes),
            field('Payment', p.payment),
        ]);
    }

    html += '</div>';

    // Questions / Unknowns
    if (memo.questions_or_unknowns?.length) {
        html += `
            <div class="unknowns-section">
                <div class="unknowns-title">⚠ Questions & Unknowns (${memo.questions_or_unknowns.length})</div>
                <ul class="unknowns-list">
                    ${memo.questions_or_unknowns.map(q => `<li>${esc(q)}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    panel.innerHTML = html;
}

function memoSection(title, fields, list) {
    let content = '';
    if (fields?.length) {
        content = fields.filter(f => f).join('');
    }
    if (list?.length) {
        content += `<ul class="memo-list">${list.map(item => `<li>${esc(typeof item === 'string' ? item : JSON.stringify(item))}</li>`).join('')}</ul>`;
    }
    const count = list?.length || fields?.filter(f => f).length || 0;
    return `
        <div class="memo-section">
            <div class="memo-section-title">${esc(title)} ${count > 0 ? `<span class="count">${count}</span>` : ''}</div>
            ${content}
        </div>
    `;
}

function field(label, value) {
    if (!value) return '';
    return `
        <div class="memo-field">
            <div class="memo-field-label">${esc(label)}</div>
            <div class="memo-field-value">${esc(String(value))}</div>
        </div>
    `;
}

// ── Agent Spec Tab ──
function renderSpec(spec) {
    const panel = document.getElementById('panel-spec');
    if (!spec) { panel.innerHTML = '<div class="diff-empty-state">No agent spec available.</div>'; return; }

    const display = { ...spec };
    delete display.system_prompt; // shown in its own tab

    panel.innerHTML = `
        <div class="json-viewer">
            <button class="copy-btn" onclick="copyText(this, 'spec')">Copy JSON</button>
            <pre id="specContent">${esc(JSON.stringify(display, null, 2))}</pre>
        </div>
    `;
}

// ── System Prompt Tab ──
function renderPrompt(spec) {
    const panel = document.getElementById('panel-prompt');
    if (!spec?.system_prompt) {
        panel.innerHTML = '<div class="diff-empty-state">No system prompt available.</div>';
        return;
    }

    panel.innerHTML = `
        <div class="prompt-block">
            <button class="copy-btn" onclick="copyText(this, 'prompt')">Copy Prompt</button>
            <pre id="promptContent">${esc(spec.system_prompt)}</pre>
        </div>
    `;
}

// ── Diff Viewer Tab ──
function renderDiff(account) {
    const panel = document.getElementById('panel-diff');

    if (!account.v1 || !account.v2) {
        panel.innerHTML = '<div class="diff-empty-state">Diff view requires both v1 and v2 data. Complete the onboarding pipeline to generate v2.</div>';
        return;
    }

    const v1 = account.v1.memo;
    const v2 = account.v2.memo;
    const diffHtml = generateDiffHtml(v1, v2);

    panel.innerHTML = `
        <div class="diff-container">
            <div class="diff-panel">
                <div class="diff-panel-header v1-header">v1 — Demo Extraction</div>
                <div class="diff-panel-body">${diffHtml.left}</div>
            </div>
            <div class="diff-panel">
                <div class="diff-panel-header v2-header">v2 — Post-Onboarding</div>
                <div class="diff-panel-body">${diffHtml.right}</div>
            </div>
        </div>
    `;
}

function generateDiffHtml(v1, v2) {
    const allKeys = new Set([...Object.keys(v1), ...Object.keys(v2)]);
    const skipKeys = new Set(['version', 'created_at', 'updated_at', 'source', 'source_file']);
    let left = '', right = '';

    for (const key of allKeys) {
        if (skipKeys.has(key)) continue;
        const val1 = JSON.stringify(v1[key], null, 2) || '';
        const val2 = JSON.stringify(v2[key], null, 2) || '';

        if (val1 === val2) {
            const lines = `${key}: ${truncateVal(val1)}`;
            left += `<span class="diff-line-same">${esc(lines)}</span>`;
            right += `<span class="diff-line-same">${esc(lines)}</span>`;
        } else {
            left += `<span class="diff-line-old">${esc(`${key}: ${truncateVal(val1)}`)}</span>`;
            right += `<span class="diff-line-new">${esc(`${key}: ${truncateVal(val2)}`)}</span>`;
        }
    }

    return { left, right };
}

function truncateVal(str) {
    if (!str) return '(empty)';
    if (str.length > 120) return str.substring(0, 117) + '...';
    return str;
}

// ── Changelog Tab ──
function renderChangelog(account) {
    const panel = document.getElementById('panel-changelog');

    if (!account.v2?.changelog) {
        panel.innerHTML = '<div class="changelog-empty">No changelog available. Run Pipeline B to generate v2 and changelog.</div>';
        return;
    }

    panel.innerHTML = `<div class="changelog-content">${markdownToHtml(account.v2.changelog)}</div>`;
}

// ── Markdown → HTML (minimal) ──
function markdownToHtml(md) {
    let html = esc(md);

    // Headers
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    // HR
    html = html.replace(/^---$/gm, '<hr>');

    // Tables
    html = html.replace(/^\|(.+)\|$/gm, (match, content) => {
        const cells = content.split('|').map(c => c.trim());
        if (cells.every(c => /^[-:]+$/.test(c))) return ''; // separator row
        const isHeader = content.includes('---');
        const tag = isHeader ? 'th' : 'td';
        return '<tr>' + cells.map(c => `<${tag}>${c}</${tag}>`).join('') + '</tr>';
    });

    // Wrap consecutive <tr> in <table>
    html = html.replace(/((?:<tr>.*<\/tr>\s*)+)/g, '<table>$1</table>');

    // Lists  
    html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
    html = html.replace(/((?:<li>.*<\/li>\s*)+)/g, '<ul>$1</ul>');

    // Paragraphs
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p>(<h[1-3]>)/g, '$1');
    html = html.replace(/(<\/h[1-3]>)<\/p>/g, '$1');
    html = html.replace(/<p>(<hr>)<\/p>/g, '$1');
    html = html.replace(/<p>(<table>)/g, '$1');
    html = html.replace(/(<\/table>)<\/p>/g, '$1');
    html = html.replace(/<p>(<ul>)/g, '$1');
    html = html.replace(/(<\/ul>)<\/p>/g, '$1');

    return html;
}

// ── Utils ──
function esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function copyText(btn, type) {
    let text = '';
    if (type === 'spec') {
        text = document.getElementById('specContent')?.textContent || '';
    } else if (type === 'prompt') {
        text = document.getElementById('promptContent')?.textContent || '';
    }

    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy.');
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}
