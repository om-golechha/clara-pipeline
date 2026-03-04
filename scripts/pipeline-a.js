/**
 * Clara Pipeline A — Demo Call → v1 Agent
 * Reads a demo transcript, extracts account data, generates v1 memo + agent spec.
 *
 * Usage: node scripts/pipeline-a.js <transcript-file>
 *   or:  node scripts/pipeline-a.js --all   (process all demo transcripts)
 */

const path = require('path');
const { extractFromTranscript } = require('./extract');
const { generateAgentSpec } = require('./prompt-generator');
const {
    logger, readText, writeJSON, writeText, listFiles,
    generateAccountId, getMemoPath, getAgentSpecPath,
    registerAccount, INPUTS_DIR, timestamp,
} = require('./utils');

function runPipelineA(transcriptPath) {
    const filename = path.basename(transcriptPath);
    logger.info(`━━━ Pipeline A: Processing "${filename}" ━━━`);

    // 1. Read transcript
    logger.info('Step 1: Reading transcript...');
    const transcriptText = readText(transcriptPath);
    if (!transcriptText.trim()) {
        logger.error(`Empty transcript file: ${transcriptPath}`);
        return null;
    }
    logger.info(`  Read ${transcriptText.length} characters, ${transcriptText.split('\n').length} lines`);

    // 2. Extract structured data
    logger.info('Step 2: Extracting structured data (rule-based)...');
    const extracted = extractFromTranscript(transcriptText, 'demo');

    // Derive company name from filename if extraction failed
    if (!extracted.company_name) {
        const nameFromFile = filename
            .replace(/-demo\.txt$/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());
        extracted.company_name = nameFromFile;
        logger.warn(`  Company name extracted from filename: "${nameFromFile}"`);
    }

    logger.info(`  Company: ${extracted.company_name}`);
    logger.info(`  Services found: ${extracted.services_supported.length}`);
    logger.info(`  Unknowns flagged: ${extracted.questions_or_unknowns.length}`);

    // 3. Generate account ID
    const accountId = generateAccountId(extracted.company_name);
    logger.info(`Step 3: Account ID: ${accountId}`);

    // 4. Build v1 Account Memo
    logger.info('Step 4: Building v1 Account Memo...');
    const memo = {
        account_id: accountId,
        ...extracted,
        version: 'v1',
        source: 'demo_call_transcript',
        source_file: filename,
        created_at: timestamp(),
        updated_at: timestamp(),
    };

    const memoPath = getMemoPath(accountId, 'v1');
    writeJSON(memoPath, memo);
    logger.info(`  Saved: ${memoPath}`);

    // 5. Generate Agent Spec
    logger.info('Step 5: Generating Retell Agent Spec v1...');
    const agentSpec = generateAgentSpec(memo, 'v1');
    const specPath = getAgentSpecPath(accountId, 'v1');
    writeJSON(specPath, agentSpec);
    logger.info(`  Saved: ${specPath}`);

    // 6. Register in account index
    registerAccount(extracted.company_name, accountId, filename);
    logger.info('Step 6: Registered in account index.');

    // 7. Summary
    logger.info('━━━ Pipeline A Complete ━━━');
    logger.info(`  Account: ${extracted.company_name} (${accountId})`);
    logger.info(`  Version: v1`);
    logger.info(`  Memo: ${memoPath}`);
    logger.info(`  Spec: ${specPath}`);
    logger.info('');

    return { accountId, companyName: extracted.company_name, memo, agentSpec };
}

// ─── CLI Entry Point ────────────────────────────────────
if (require.main === module) {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log('Usage: node scripts/pipeline-a.js <transcript-file>');
        console.log('       node scripts/pipeline-a.js --all');
        process.exit(1);
    }

    if (args[0] === '--all') {
        const demoDir = path.join(INPUTS_DIR, 'demo');
        const files = listFiles(demoDir, '.txt');
        if (files.length === 0) {
            logger.error(`No .txt files found in ${demoDir}`);
            process.exit(1);
        }
        logger.info(`Found ${files.length} demo transcripts. Processing all...`);
        logger.info('');
        const results = [];
        for (const file of files) {
            try {
                const result = runPipelineA(file);
                if (result) results.push(result);
            } catch (err) {
                logger.error(`Failed to process ${file}: ${err.message}`);
            }
        }
        logger.info(`\n━━━ Batch Summary: ${results.length}/${files.length} demo transcripts processed ━━━`);
    } else {
        const filePath = path.resolve(args[0]);
        runPipelineA(filePath);
    }
}

module.exports = { runPipelineA };
