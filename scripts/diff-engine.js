/**
 * Clara Pipeline — Diff / Patch Engine
 * Compares v1 and v2 account memos, generates changelogs.
 */

// ─── Deep Diff ──────────────────────────────────────────

function deepDiff(v1, v2, path = '') {
    const changes = [];

    const allKeys = new Set([...Object.keys(v1 || {}), ...Object.keys(v2 || {})]);

    for (const key of allKeys) {
        const currentPath = path ? `${path}.${key}` : key;
        const oldVal = v1?.[key];
        const newVal = v2?.[key];

        // Skip metadata fields
        if (['account_id', 'notes'].includes(key) && !path) continue;

        if (oldVal === undefined && newVal !== undefined) {
            changes.push({
                field: currentPath,
                type: 'added',
                old_value: null,
                new_value: newVal,
                description: `Added: ${currentPath}`,
            });
        } else if (newVal === undefined && oldVal !== undefined) {
            changes.push({
                field: currentPath,
                type: 'removed',
                old_value: oldVal,
                new_value: null,
                description: `Removed: ${currentPath}`,
            });
        } else if (Array.isArray(oldVal) && Array.isArray(newVal)) {
            if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
                const added = newVal.filter(v => !oldVal.includes(v));
                const removed = oldVal.filter(v => !newVal.includes(v));
                changes.push({
                    field: currentPath,
                    type: 'modified',
                    old_value: oldVal,
                    new_value: newVal,
                    added,
                    removed,
                    description: `Modified array: ${currentPath}`,
                });
            }
        } else if (typeof oldVal === 'object' && typeof newVal === 'object' && oldVal !== null && newVal !== null) {
            changes.push(...deepDiff(oldVal, newVal, currentPath));
        } else if (oldVal !== newVal) {
            // Determine if this is a confirmation of previously unknown data
            const isConfirmation = (oldVal === '' || oldVal === null || oldVal === undefined) && newVal;
            changes.push({
                field: currentPath,
                type: isConfirmation ? 'confirmed' : 'modified',
                old_value: oldVal ?? null,
                new_value: newVal,
                description: isConfirmation
                    ? `Confirmed: ${currentPath} (was unknown, now set)`
                    : `Modified: ${currentPath}`,
            });
        }
    }

    return changes;
}

// ─── Generate Markdown Changelog ────────────────────────

function generateChangelog(accountId, companyName, changes, v1Memo, v2Memo) {
    const ts = new Date().toISOString();
    const lines = [];

    lines.push(`# Changelog — ${companyName}`);
    lines.push(`**Account ID:** ${accountId}`);
    lines.push(`**Updated:** ${ts}`);
    lines.push(`**Version:** v1 → v2`);
    lines.push('');
    lines.push('---');
    lines.push('');

    // Categorize changes
    const confirmed = changes.filter(c => c.type === 'confirmed');
    const modified = changes.filter(c => c.type === 'modified');
    const added = changes.filter(c => c.type === 'added');
    const removed = changes.filter(c => c.type === 'removed');

    if (confirmed.length > 0) {
        lines.push('## ✅ Confirmed (previously unknown, now set)');
        lines.push('');
        for (const c of confirmed) {
            lines.push(`- **${c.field}**: \`${formatValue(c.new_value)}\``);
        }
        lines.push('');
    }

    if (modified.length > 0) {
        lines.push('## ✏️ Modified');
        lines.push('');
        for (const c of modified) {
            lines.push(`- **${c.field}**:`);
            lines.push(`  - Before: \`${formatValue(c.old_value)}\``);
            lines.push(`  - After: \`${formatValue(c.new_value)}\``);
            if (c.added?.length > 0) {
                lines.push(`  - Added: ${c.added.map(v => `\`${v}\``).join(', ')}`);
            }
            if (c.removed?.length > 0) {
                lines.push(`  - Removed: ${c.removed.map(v => `\`${v}\``).join(', ')}`);
            }
        }
        lines.push('');
    }

    if (added.length > 0) {
        lines.push('## ➕ Added');
        lines.push('');
        for (const c of added) {
            lines.push(`- **${c.field}**: \`${formatValue(c.new_value)}\``);
        }
        lines.push('');
    }

    if (removed.length > 0) {
        lines.push('## ➖ Removed');
        lines.push('');
        for (const c of removed) {
            lines.push(`- **${c.field}**: was \`${formatValue(c.old_value)}\``);
        }
        lines.push('');
    }

    // Questions resolved
    const v1Questions = v1Memo.questions_or_unknowns || [];
    const v2Questions = v2Memo.questions_or_unknowns || [];
    const resolved = v1Questions.filter(q => !v2Questions.includes(q));
    const remaining = v2Questions;

    if (resolved.length > 0) {
        lines.push('## 🔍 Questions Resolved');
        lines.push('');
        for (const q of resolved) {
            lines.push(`- ~~${q}~~`);
        }
        lines.push('');
    }

    if (remaining.length > 0) {
        lines.push('## ❓ Remaining Questions');
        lines.push('');
        for (const q of remaining) {
            lines.push(`- ${q}`);
        }
        lines.push('');
    }

    lines.push('---');
    lines.push(`*Total changes: ${changes.length} | Confirmed: ${confirmed.length} | Modified: ${modified.length} | Added: ${added.length} | Removed: ${removed.length}*`);

    return lines.join('\n');
}

function formatValue(val) {
    if (val === null || val === undefined) return '(empty)';
    if (Array.isArray(val)) return val.length === 0 ? '(empty array)' : val.join(', ');
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
}

// ─── Generate JSON Changes ──────────────────────────────

function generateChangesJson(accountId, companyName, changes) {
    return {
        account_id: accountId,
        company_name: companyName,
        updated_at: new Date().toISOString(),
        version_transition: 'v1 → v2',
        total_changes: changes.length,
        changes: changes,
    };
}

module.exports = { deepDiff, generateChangelog, generateChangesJson };
