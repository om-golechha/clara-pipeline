# Clara Pipeline — Zero-Cost Automation Pipeline

> **Demo Call → Retell Agent Draft → Onboarding Updates → Agent Revision**

An end-to-end automation pipeline that converts human conversations (demo & onboarding call transcripts) into structured, versioned AI voice agent configurations for [Clara Answers](https://retell.ai) — with zero paid services.

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│  Transcript  │────▶│  Extraction  │────▶│  Account Memo  │────▶│  Agent Spec  │
│  (.txt file) │     │  (rule-based)│     │  (JSON v1/v2)  │     │  (Retell)    │
└─────────────┘     └──────────────┘     └────────────────┘     └──────────────┘
                                                │                       │
                           Pipeline B:          ▼                       ▼
                    ┌──────────────┐     ┌────────────────┐     ┌──────────────┐
                    │  Onboarding  │────▶│  Diff / Patch  │────▶│  Changelog   │
                    │  Transcript  │     │  Engine        │     │  (v1 → v2)   │
                    └──────────────┘     └────────────────┘     └──────────────┘
```

### Key Design Decisions

| Decision | Rationale |
|---|---|
| **Rule-based extraction** | Zero-cost constraint — no paid LLM APIs. Uses regex, keyword matching, and pattern detection. |
| **Pure Node.js** | No `npm install` required. Zero external dependencies. |
| **File-based storage** | Simple, portable, version-controllable. Each account gets its own directory. |
| **Deterministic IDs** | Account IDs are derived from company names (MD5 hash) for idempotency. |
| **Explicit unknowns** | Missing data is flagged in `questions_or_unknowns` — never hallucinated. |

---

## Quick Start

```bash
# 1. Clone the repo
git clone <repo-url> && cd clara-pipeline

# 2. Run the full pipeline (all 10 transcripts)
node scripts/batch-run.js

# 3. View the dashboard
node scripts/serve-dashboard.js
# Open http://localhost:3939
```

No `npm install` needed — pure Node.js, zero dependencies.

---

## How to Run

### Pipeline A — Demo → v1

```bash
# Single file
node scripts/pipeline-a.js inputs/demo/apex-fire-protection-demo.txt

# All demo transcripts
node scripts/pipeline-a.js --all
```

**Outputs** (per account):
- `outputs/accounts/<id>/v1/account-memo.json` — Structured account data
- `outputs/accounts/<id>/v1/agent-spec.json` — Retell agent configuration + system prompt

### Pipeline B — Onboarding → v2

```bash
# Single file
node scripts/pipeline-b.js inputs/onboarding/apex-fire-protection-onboarding.txt

# All onboarding transcripts
node scripts/pipeline-b.js --all
```

**Outputs** (per account):
- `outputs/accounts/<id>/v2/account-memo.json` — Updated account data
- `outputs/accounts/<id>/v2/agent-spec.json` — Updated agent configuration
- `outputs/accounts/<id>/v2/changelog.md` — Human-readable diff (what changed and why)
- `outputs/accounts/<id>/v2/changes.json` — Machine-readable diff

### Batch Run (All 10 Files)

```bash
node scripts/batch-run.js
```

Processes all demo transcripts (Pipeline A), then all onboarding transcripts (Pipeline B), with summary metrics.

### Dashboard

```bash
node scripts/serve-dashboard.js
# Open http://localhost:3939
```

Features:
- Account list with v1/v2 status indicators
- Account memo card grid with field-level detail
- Agent spec JSON viewer
- System prompt reader
- **Side-by-side diff viewer** with change highlighting
- Changelog renderer

---

## Plugging In Your Dataset

1. Place demo call transcripts in `inputs/demo/` as `.txt` files
2. Place onboarding transcripts in `inputs/onboarding/` as `.txt` files
3. **Naming convention**: `<company-slug>-demo.txt` and `<company-slug>-onboarding.txt`
4. The pipeline matches onboarding to demo by company name extracted from the transcript
5. Run `node scripts/batch-run.js`

### Transcript Format

Transcripts should be plain text with speaker labels:

```
Speaker A: Hello, thanks for calling...
Speaker B: Hi, I'm John from Acme Fire Protection...
```

The extraction engine looks for natural conversation patterns — company names, business hours, emergency definitions, phone numbers, etc.

---

## Output Structure

```
outputs/accounts/
├── _account-index.json          # Maps company names → account IDs
├── apex-fire-protection-8f3a1b/
│   ├── v1/
│   │   ├── account-memo.json    # Demo-derived data
│   │   └── agent-spec.json      # Preliminary agent config
│   └── v2/
│       ├── account-memo.json    # Onboarding-confirmed data
│       ├── agent-spec.json      # Production agent config
│       ├── changelog.md         # What changed v1 → v2
│       └── changes.json         # Machine-readable changes
├── guardian-alarm-services-.../
│   ├── v1/ ...
│   └── v2/ ...
└── ...
```

### Account Memo JSON Schema

```json
{
  "account_id": "apex-fire-protection-8f3a1b",
  "company_name": "Apex Fire Protection",
  "business_hours": { "days": [...], "start": "7:00 AM", "end": "5:30 PM", "timezone": "Eastern" },
  "office_address": "2847 Peachtree Industrial Blvd...",
  "services_supported": ["fire_protection", "sprinkler", "inspection"],
  "emergency_definition": ["Active sprinkler leak...", ...],
  "emergency_routing_rules": { "who_to_call": [...], "order": [...], "fallback": "..." },
  "non_emergency_routing_rules": { ... },
  "call_transfer_rules": { "timeouts": "60 seconds", ... },
  "integration_constraints": ["Never create sprinkler jobs in ServiceTrade"],
  "questions_or_unknowns": ["Transfer timeout not specified"],
  "version": "v1",
  "source": "demo_call_transcript"
}
```

---

## Retell Agent Import

The free tier of Retell does not support programmatic agent creation via API. To use the generated agent specs:

1. Go to [Retell Dashboard](https://app.retell.ai/)
2. Create a new agent
3. Open `outputs/accounts/<id>/v2/agent-spec.json`
4. Copy the `system_prompt` field and paste it into the agent's "System Prompt" in Retell
5. Configure voice settings, transfer numbers, and tools as specified in the spec's `key_variables` and `call_transfer_protocol`

---

## n8n Setup (Optional Orchestration)

```bash
# Start n8n via Docker
docker-compose up -d

# Access n8n at http://localhost:5678
# Login: admin / clara2024

# Import workflows:
# 1. Go to Workflows → Import
# 2. Upload workflows/pipeline-a-workflow.json
# 3. Upload workflows/pipeline-b-workflow.json
```

The n8n workflows mirror the Node.js scripts and can be used for visual orchestration. The Code nodes contain the same extraction logic.

---

## Known Limitations

| Limitation | Impact | Mitigation |
|---|---|---|
| Rule-based extraction | May miss nuanced information in unusual transcript formats | Extraction patterns cover common service trade terminology; add custom patterns in `extract.js` |
| No LLM | Cannot handle ambiguous or indirect language | `questions_or_unknowns` flags anything uncertain |
| File-based storage | Not suitable for multi-user/concurrent access | Migrate to Supabase or SQLite for production |
| No Retell API | Agent must be imported manually | Spec JSON is Retell-compatible; automate when API access is available |
| Company name matching | Fuzzy match may fail on very different names | Account index uses partial matching; manual override possible |

---

## What I Would Improve With Production Access

1. **LLM-powered extraction** (GPT-4 / Claude) for much higher extraction accuracy
2. **Retell API integration** for automated agent creation and updates
3. **Supabase/PostgreSQL** backend for proper multi-user storage
4. **Webhook triggers** — auto-process transcripts when uploaded
5. **Asana/Linear integration** for task tracking on each account
6. **Audio transcription** via Whisper for processing raw recordings
7. **Confidence scoring** on each extracted field
8. **Approval workflow** — human review before v2 goes live
9. **Test call simulation** — validate agent behavior before deployment
10. **Multi-location support** — accounts with multiple offices/branches

---

## File Structure

```
clara-pipeline/
├── README.md                          # This file
├── package.json                       # Project config (zero deps)
├── docker-compose.yml                 # n8n self-hosted setup
├── scripts/
│   ├── utils.js                       # Shared utilities
│   ├── extract.js                     # Rule-based extraction engine
│   ├── prompt-generator.js            # Agent prompt & spec generator
│   ├── diff-engine.js                 # Deep diff & changelog generator
│   ├── pipeline-a.js                  # Pipeline A: Demo → v1
│   ├── pipeline-b.js                  # Pipeline B: Onboarding → v2
│   ├── batch-run.js                   # Batch processor
│   └── serve-dashboard.js             # Dashboard HTTP server
├── templates/
│   └── account-memo-schema.json       # JSON Schema for validation
├── inputs/
│   ├── demo/                          # Demo call transcripts
│   └── onboarding/                    # Onboarding call transcripts
├── outputs/
│   └── accounts/                      # Generated account data
├── workflows/
│   ├── pipeline-a-workflow.json       # n8n export
│   └── pipeline-b-workflow.json       # n8n export
└── dashboard/
    ├── index.html                     # Dashboard UI
    ├── style.css                      # Dark theme styles
    └── app.js                         # Dashboard logic
```

---

## License

MIT
