/**
 * Clara Pipeline B — Onboarding → v2 Agent
 * Reads onboarding transcript, matches to existing account, applies updates,
 * generates v2 memo + agent spec + changelog.
 *
 * Usage: node scripts/pipeline-b.js <transcript-file>
 *   or:  node scripts/pipeline-b.js --all   (process all onboarding transcripts)
 */

const path = require('path');
const { extractFromTranscript } = require('./extract');
const { generateAgentSpec } = require('./prompt-generator');
const { deepDiff, generateChangelog, generateChangesJson } = require('./diff-engine');
const {
    logger, readText, readJSON, writeJSON, writeText, listFiles, deepMerge,
    generateAccountId, getMemoPath, getAgentSpecPath, getChangelogPath, getChangesJsonPath,
    findAccountByCompany, registerAccount, INPUTS_DIR, timestamp,
} = require('./utils');

function runPipelineB(transcriptPath) {
    const filename = path.basename(transcriptPath);
    logger.info(`━━━ Pipeline B: Processing "${filename}" ━━━`);

    // 1. Read transcript
    logger.info('Step 1: Reading onboarding transcript...');
    const transcriptText = readText(transcriptPath);
    if (!transcriptText.trim()) {
        logger.error(`Empty transcript file: ${transcriptPath}`);
        return null;
    }
    logger.info(`  Read ${transcriptText.length} characters, ${transcriptText.split('\n').length} lines`);

    // 2. Extract structured data from onboarding
    logger.info('Step 2: Extracting onboarding data (rule-based)...');
    const extracted = extractFromTranscript(transcriptText, 'onboarding');

    // Derive company name from filename if extraction failed
    if (!extracted.company_name) {
        const nameFromFile = filename
            .replace(/-onboarding\.txt$/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());
        extracted.company_name = nameFromFile;
        logger.warn(`  Company name extracted from filename: "${nameFromFile}"`);
    }

    logger.info(`  Company: ${extracted.company_name}`);

    // 3. Find existing v1 account
    logger.info('Step 3: Matching to existing account...');
    const existingAccount = findAccountByCompany(extracted.company_name);
    let accountId;
    let v1Memo;

    if (existingAccount) {
        accountId = existingAccount.account_id;
        logger.info(`  Found existing account: ${accountId}`);
        try {
            v1Memo = readJSON(getMemoPath(accountId, 'v1'));
            logger.info('  Loaded v1 memo successfully.');
        } catch (err) {
            logger.warn(`  Could not load v1 memo: ${err.message}. Starting fresh.`);
            v1Memo = null;
        }
    } else {
        accountId = generateAccountId(extracted.company_name);
        logger.warn(`  No existing account found. Creating new: ${accountId}`);
        v1Memo = null;
    }

    // 4. Merge v1 + onboarding data to create v2
    logger.info('Step 4: Merging v1 data with onboarding updates...');
    const v2Memo = v1Memo
        ? deepMerge(v1Memo, {
            ...extracted,
            account_id: accountId,
            version: 'v2',
            source: 'onboarding_transcript',
            source_file: filename,
            updated_at: timestamp(),
        })
        : {
            account_id: accountId,
            ...extracted,
            version: 'v2',
            source: 'onboarding_transcript',
            source_file: filename,
            created_at: timestamp(),
            updated_at: timestamp(),
        };

    // Re-evaluate unknowns for v2
    v2Memo.questions_or_unknowns = [];
    if (!v2Memo.business_hours?.start) v2Memo.questions_or_unknowns.push('Business hours start time still not confirmed');
    if (!v2Memo.business_hours?.end) v2Memo.questions_or_unknowns.push('Business hours end time still not confirmed');
    if (v2Memo.business_hours?.days?.length === 0) v2Memo.questions_or_unknowns.push('Business days still not confirmed');
    if (!v2Memo.business_hours?.timezone) v2Memo.questions_or_unknowns.push('Timezone still not confirmed');
    if (!v2Memo.office_address) v2Memo.questions_or_unknowns.push('Office address still not confirmed');
    if (v2Memo.emergency_routing_rules?.who_to_call?.length === 0) v2Memo.questions_or_unknowns.push('Emergency routing contacts still not specified');
    if (!v2Memo.call_transfer_rules?.timeouts) v2Memo.questions_or_unknowns.push('Transfer timeout still not specified');

    v2Memo.notes = 'Updated from onboarding transcript. Onboarding data takes precedence over demo assumptions.';

    const memoPath = getMemoPath(accountId, 'v2');
    writeJSON(memoPath, v2Memo);
    logger.info(`  Saved v2 memo: ${memoPath}`);

    // 5. Generate v2 Agent Spec
    logger.info('Step 5: Generating Retell Agent Spec v2...');
    const agentSpec = generateAgentSpec(v2Memo, 'v2');
    const specPath = getAgentSpecPath(accountId, 'v2');
    writeJSON(specPath, agentSpec);
    logger.info(`  Saved v2 spec: ${specPath}`);

    // 6. Generate Changelog
    logger.info('Step 6: Generating changelog...');
    if (v1Memo) {
        const changes = deepDiff(v1Memo, v2Memo);
        const changelogMd = generateChangelog(accountId, extracted.company_name, changes, v1Memo, v2Memo);
        const changelogPath = getChangelogPath(accountId);
        writeText(changelogPath, changelogMd);
        logger.info(`  Saved changelog (MD): ${changelogPath}`);
        logger.info(`  Total changes: ${changes.length}`);

        const changesJson = generateChangesJson(accountId, extracted.company_name, changes);
        const changesJsonPath = getChangesJsonPath(accountId);
        writeJSON(changesJsonPath, changesJson);
        logger.info(`  Saved changelog (JSON): ${changesJsonPath}`);
    } else {
        logger.warn('  No v1 memo found — changelog shows full initial data.');
        const changelogPath = getChangelogPath(accountId);
        writeText(changelogPath, `# Changelog — ${extracted.company_name}\n\nNo v1 data available. v2 represents initial onboarding configuration.\n`);
    }

    // 7. Update account index
    registerAccount(extracted.company_name, accountId, filename);
    logger.info('Step 7: Updated account index.');

    // 8. Summary
    logger.info('━━━ Pipeline B Complete ━━━');
    logger.info(`  Account: ${extracted.company_name} (${accountId})`);
    logger.info(`  Version: v2`);
    logger.info(`  Memo: ${memoPath}`);
    logger.info(`  Spec: ${specPath}`);
    logger.info('');

    return { accountId, companyName: extracted.company_name, v2Memo, agentSpec };
}

// ─── CLI Entry Point ────────────────────────────────────
if (require.main === module) {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log('Usage: node scripts/pipeline-b.js <transcript-file>');
        console.log('       node scripts/pipeline-b.js --all');
        process.exit(1);
    }

    if (args[0] === '--all') {
        const onboardDir = path.join(INPUTS_DIR, 'onboarding');
        const files = listFiles(onboardDir, '.txt');
        if (files.length === 0) {
            logger.error(`No .txt files found in ${onboardDir}`);
            process.exit(1);
        }
        logger.info(`Found ${files.length} onboarding transcripts. Processing all...`);
        logger.info('');
        const results = [];
        for (const file of files) {
            try {
                const result = runPipelineB(file);
                if (result) results.push(result);
            } catch (err) {
                logger.error(`Failed to process ${file}: ${err.message}`);
            }
        }
        logger.info(`\n━━━ Batch Summary: ${results.length}/${files.length} onboarding transcripts processed ━━━`);
    } else {
        const filePath = path.resolve(args[0]);
        runPipelineB(filePath);
    }
}

module.exports = { runPipelineB };
