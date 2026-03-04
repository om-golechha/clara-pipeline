# Changelog — TrueFlow Sprinkler Systems
**Account ID:** trueflow-sprinkler-2ec5b1
**Updated:** 2026-03-04T16:11:32.389Z
**Version:** v1 → v2

---

## ✅ Confirmed (previously unknown, now set)

- **office_address**: `783 Raymond Boulevard`
- **emergency_routing_rules.fallback**: `if the transfer fails.`
- **call_transfer_rules.fail_message**: `if the transfer fails.`

## ✏️ Modified

- **company_name**:
  - Before: `TrueFlow Sprinkler`
  - After: `TrueFlow Sprinkler Systems`
- **business_hours.timezone**:
  - Before: `Eastern Time`
  - After: `Eastern Time (ET)`
- **services_supported**:
  - Before: `fire_protection, sprinkler, inspection, maintenance`
  - After: `fire_protection, sprinkler, plumbing, inspection`
  - Added: `plumbing`
  - Removed: `maintenance`
- **emergency_definition**:
  - Before: `Design, installation, inspection, repair, and 24/7 emergency service., Last week, a building manager called about water flowing from a broken sprinkler head, and our answering service marked it as "routine maintenance., Clara Rep: How do you define an emergency for TrueFlow?, If Carlos doesn't answer, try our office emergency line at (973) 555-0100., Clara Rep: What about non-emergency after-hours calls?, [Live demo of Clara handling a sprinkler emergency call]`
  - After: `We don't work weekends except for emergency call-outs., Now let's lock down the emergency definitions., After Maria, try the office emergency line at (973) 555-0100., If all three fail, tell the caller: "I've notified our emergency team and someone will call you back within 10 minutes., Client: Yes — if someone calls about a fire alarm issue, not a sprinkler issue, let them know we do sprinklers only and suggest they call a fire alarm company.`
  - Added: `We don't work weekends except for emergency call-outs.`, `Now let's lock down the emergency definitions.`, `After Maria, try the office emergency line at (973) 555-0100.`, `If all three fail, tell the caller: "I've notified our emergency team and someone will call you back within 10 minutes.`, `Client: Yes — if someone calls about a fire alarm issue, not a sprinkler issue, let them know we do sprinklers only and suggest they call a fire alarm company.`
  - Removed: `Design, installation, inspection, repair, and 24/7 emergency service.`, `Last week, a building manager called about water flowing from a broken sprinkler head, and our answering service marked it as "routine maintenance.`, `Clara Rep: How do you define an emergency for TrueFlow?`, `If Carlos doesn't answer, try our office emergency line at (973) 555-0100.`, `Clara Rep: What about non-emergency after-hours calls?`, `[Live demo of Clara handling a sprinkler emergency call]`
- **emergency_routing_rules.who_to_call**:
  - Before: `(973) 555-0312, (973) 555-0100`
  - After: `(973) 555-0312, (973) 555-0488, (973) 555-0100`
  - Added: `(973) 555-0488`
- **emergency_routing_rules.order**:
  - Before: `1. (973) 555-0312, 2. (973) 555-0100`
  - After: `1. (973) 555-0312, 2. (973) 555-0488, 3. (973) 555-0100`
  - Added: `2. (973) 555-0488`, `3. (973) 555-0100`
  - Removed: `2. (973) 555-0100`
- **integration_constraints**:
  - Before: `(empty array)`
  - After: `Client: Hey Tom! We got approval and we're ready to go., Client: Same rule as before. Never create sprinkler jobs in ServiceTrade automatically. Everything sprinkler goes through our dispatch. We might eventually set up automatic ticket creation for inspection requests only, but not yet.`
  - Added: `Client: Hey Tom! We got approval and we're ready to go.`, `Client: Same rule as before. Never create sprinkler jobs in ServiceTrade automatically. Everything sprinkler goes through our dispatch. We might eventually set up automatic ticket creation for inspection requests only, but not yet.`
- **booking_rules**:
  - Before: `(empty array)`
  - After: `Can suggest preferred job dates and times`
  - Added: `Can suggest preferred job dates and times`
- **questions_or_unknowns**:
  - Before: `Exact billing/office address not confirmed, Fallback routing if transfer fails not defined, Call transfer timeout not specified, Integration constraints not discussed`
  - After: `Transfer timeout still not specified`
  - Added: `Transfer timeout still not specified`
  - Removed: `Exact billing/office address not confirmed`, `Fallback routing if transfer fails not defined`, `Call transfer timeout not specified`, `Integration constraints not discussed`
- **version**:
  - Before: `v1`
  - After: `v2`
- **source**:
  - Before: `demo_call_transcript`
  - After: `onboarding_transcript`
- **source_file**:
  - Before: `trueflow-sprinkler-demo.txt`
  - After: `trueflow-sprinkler-onboarding.txt`
- **updated_at**:
  - Before: `2026-03-04T16:11:32.368Z`
  - After: `2026-03-04T16:11:32.388Z`

## 🔍 Questions Resolved

- ~~Exact billing/office address not confirmed~~
- ~~Fallback routing if transfer fails not defined~~
- ~~Call transfer timeout not specified~~
- ~~Integration constraints not discussed~~

## ❓ Remaining Questions

- Transfer timeout still not specified

---
*Total changes: 16 | Confirmed: 3 | Modified: 13 | Added: 0 | Removed: 0*