# Changelog — Summit HVAC
**Account ID:** summit-hvac-16ef38
**Updated:** 2026-03-04T16:11:32.386Z
**Version:** v1 → v2

---

## ✏️ Modified

- **business_hours.end**:
  - Before: `6:00 PM`
  - After: `4:00 AM`
- **office_address**:
  - Before: `911 if they smell gas st`
  - After: `5150 South Federal Boulevard`
- **location**:
  - Before: `Denver, Colorado`
  - After: `Denver`
- **emergency_definition**:
  - Before: `What's an emergency for Summit?, Also, a gas leak or gas smell — that's life safety., Carbon monoxide detector going off near HVAC equipment., If the call is about a gas leak specifically, we actually want to tell the caller to also call the gas company and 911 if they smell gas strongly., For non-emergency after-hours calls?, Let me show you a quick demo of how Clara would handle a "no heat" emergency call in the middle of the night...`
  - After: `Let me read them back: no heat in winter, gas leak or gas smell, AC failure during heat wave with medical conditions, carbon monoxide detector going off near HVAC equipment, and boiler making unusual noises or leaking., No heat when outdoor temperature is below 40°F — life safety issue., Gas leak or gas smell — always an emergency, always., Carbon monoxide alarm going off associated with any HVAC equipment., Conditional: AC failure in a normal commercial space during summer heat is urgent but not "drop everything" emergency unless there's a health risk., For gas leaks specifically, you wanted Clara to also advise calling the gas company and 911?, I'm going to connect you with our emergency technician right away., If the caller mentions gas smell or gas leak, Clara should immediately say: "For your safety, if you smell gas strongly, please leave the building immediately and call 911 and your gas company., If all fail, tell the caller: "Our emergency team has been notified and will call you back within 15 minutes.`
  - Added: `Let me read them back: no heat in winter, gas leak or gas smell, AC failure during heat wave with medical conditions, carbon monoxide detector going off near HVAC equipment, and boiler making unusual noises or leaking.`, `No heat when outdoor temperature is below 40°F — life safety issue.`, `Gas leak or gas smell — always an emergency, always.`, `Carbon monoxide alarm going off associated with any HVAC equipment.`, `Conditional: AC failure in a normal commercial space during summer heat is urgent but not "drop everything" emergency unless there's a health risk.`, `For gas leaks specifically, you wanted Clara to also advise calling the gas company and 911?`, `I'm going to connect you with our emergency technician right away.`, `If the caller mentions gas smell or gas leak, Clara should immediately say: "For your safety, if you smell gas strongly, please leave the building immediately and call 911 and your gas company.`, `If all fail, tell the caller: "Our emergency team has been notified and will call you back within 15 minutes.`
  - Removed: `What's an emergency for Summit?`, `Also, a gas leak or gas smell — that's life safety.`, `Carbon monoxide detector going off near HVAC equipment.`, `If the call is about a gas leak specifically, we actually want to tell the caller to also call the gas company and 911 if they smell gas strongly.`, `For non-emergency after-hours calls?`, `Let me show you a quick demo of how Clara would handle a "no heat" emergency call in the middle of the night...`
- **emergency_routing_rules.who_to_call**:
  - Before: `(303) 555-0667, (303) 555-0200`
  - After: `(303) 555-0667, (303) 555-0200, (303) 555-0178`
  - Added: `(303) 555-0178`
- **emergency_routing_rules.order**:
  - Before: `1. (303) 555-0667, 2. (303) 555-0200`
  - After: `1. (303) 555-0667, 2. (303) 555-0200, 3. (303) 555-0178`
  - Added: `3. (303) 555-0178`
- **emergency_routing_rules.fallback**:
  - Before: `If they don't answer, try our dispatcher at (303) 555-0200.`
  - After: `fallback.`
- **call_transfer_rules.fail_message**:
  - Before: `If they don't answer, try our dispatcher at (303) 555-0200.`
  - After: `fallback.`
- **integration_constraints**:
  - Before: `(empty array)`
  - After: `Client: Don't create jobs automatically in ServiceTitan. We want to manually triage calls first. Maybe after we're comfortable with Clara for a few weeks, we'll turn that on.`
  - Added: `Client: Don't create jobs automatically in ServiceTitan. We want to manually triage calls first. Maybe after we're comfortable with Clara for a few weeks, we'll turn that on.`
- **questions_or_unknowns**:
  - Before: `Call transfer timeout not specified, Integration constraints not discussed`
  - After: `Transfer timeout still not specified`
  - Added: `Transfer timeout still not specified`
  - Removed: `Call transfer timeout not specified`, `Integration constraints not discussed`
- **version**:
  - Before: `v1`
  - After: `v2`
- **source**:
  - Before: `demo_call_transcript`
  - After: `onboarding_transcript`
- **source_file**:
  - Before: `summit-hvac-demo.txt`
  - After: `summit-hvac-onboarding.txt`
- **updated_at**:
  - Before: `2026-03-04T16:11:32.367Z`
  - After: `2026-03-04T16:11:32.385Z`

## 🔍 Questions Resolved

- ~~Call transfer timeout not specified~~
- ~~Integration constraints not discussed~~

## ❓ Remaining Questions

- Transfer timeout still not specified

---
*Total changes: 14 | Confirmed: 0 | Modified: 14 | Added: 0 | Removed: 0*