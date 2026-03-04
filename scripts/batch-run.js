/**
 * Clara Pipeline — Batch Runner
 * Processes all demo and onboarding transcripts end-to-end.
 *
 * Usage: node scripts/batch-run.js
 */

const path = require('path');
const { runPipelineA } = require('./pipeline-a');
const { runPipelineB } = require('./pipeline-b');
const { logger, listFiles, INPUTS_DIR, OUTPUTS_DIR, timestamp } = require('./utils');

function runBatch() {
    const startTime = Date.now();
    logger.info('╔══════════════════════════════════════════════════════╗');
    logger.info('║   Clara Pipeline — Batch Run                        ║');
    logger.info('╚══════════════════════════════════════════════════════╝');
    logger.info(`Start time: ${timestamp()}`);
    logger.info('');

    // ── Phase 1: Pipeline A — Demo Transcripts ──
    logger.info('═══ PHASE 1: Pipeline A (Demo → v1) ═══');
    const demoDir = path.join(INPUTS_DIR, 'demo');
    const demoFiles = listFiles(demoDir, '.txt');
    logger.info(`Found ${demoFiles.length} demo transcripts in ${demoDir}`);
    logger.info('');

    const pipelineAResults = [];
    for (const file of demoFiles) {
        try {
            const result = runPipelineA(file);
            if (result) {
                pipelineAResults.push({ status: 'success', ...result });
            } else {
                pipelineAResults.push({ status: 'skipped', file: path.basename(file) });
            }
        } catch (err) {
            logger.error(`Pipeline A failed for ${path.basename(file)}: ${err.message}`);
            pipelineAResults.push({ status: 'error', file: path.basename(file), error: err.message });
        }
    }

    // ── Phase 2: Pipeline B — Onboarding Transcripts ──
    logger.info('');
    logger.info('═══ PHASE 2: Pipeline B (Onboarding → v2) ═══');
    const onboardDir = path.join(INPUTS_DIR, 'onboarding');
    const onboardFiles = listFiles(onboardDir, '.txt').filter(f => {
        const base = path.basename(f);
        return base.endsWith('-onboarding.txt');
    });
    logger.info(`Found ${onboardFiles.length} onboarding transcripts in ${onboardDir}`);
    logger.info('');

    const pipelineBResults = [];
    for (const file of onboardFiles) {
        try {
            const result = runPipelineB(file);
            if (result) {
                pipelineBResults.push({ status: 'success', ...result });
            } else {
                pipelineBResults.push({ status: 'skipped', file: path.basename(file) });
            }
        } catch (err) {
            logger.error(`Pipeline B failed for ${path.basename(file)}: ${err.message}`);
            pipelineBResults.push({ status: 'error', file: path.basename(file), error: err.message });
        }
    }

    // ── Summary Report ──
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    const aSuccess = pipelineAResults.filter(r => r.status === 'success').length;
    const aErrors = pipelineAResults.filter(r => r.status === 'error').length;
    const bSuccess = pipelineBResults.filter(r => r.status === 'success').length;
    const bErrors = pipelineBResults.filter(r => r.status === 'error').length;

    logger.info('');
    logger.info('╔══════════════════════════════════════════════════════╗');
    logger.info('║   BATCH RUN COMPLETE                                ║');
    logger.info('╚══════════════════════════════════════════════════════╝');
    logger.info(`  Time elapsed:     ${elapsed}s`);
    logger.info(`  Pipeline A (demo):`);
    logger.info(`    Total:          ${demoFiles.length}`);
    logger.info(`    Success:        ${aSuccess}`);
    logger.info(`    Errors:         ${aErrors}`);
    logger.info(`  Pipeline B (onboarding):`);
    logger.info(`    Total:          ${onboardFiles.length}`);
    logger.info(`    Success:        ${bSuccess}`);
    logger.info(`    Errors:         ${bErrors}`);
    logger.info(`  Outputs dir:      ${OUTPUTS_DIR}`);
    logger.info('');

    // ── Account Summary Table ──
    logger.info('  Accounts:');
    for (const r of pipelineAResults) {
        if (r.status === 'success') {
            const hasV2 = pipelineBResults.find(b => b.status === 'success' && b.accountId === r.accountId);
            logger.info(`    ${r.companyName} (${r.accountId}) — v1${hasV2 ? ' → v2' : ''}`);
        }
    }
    logger.info('');

    return {
        elapsed,
        pipelineA: { total: demoFiles.length, success: aSuccess, errors: aErrors },
        pipelineB: { total: onboardFiles.length, success: bSuccess, errors: bErrors },
        results: { a: pipelineAResults, b: pipelineBResults },
    };
}

// ─── CLI Entry Point ────────────────────────────────────
if (require.main === module) {
    runBatch();
}

module.exports = { runBatch };
