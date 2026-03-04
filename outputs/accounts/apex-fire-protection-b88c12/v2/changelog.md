# Changelog — Apex Fire Protection
**Account ID:** apex-fire-protection-b88c12
**Updated:** 2026-03-04T16:11:32.371Z
**Version:** v1 → v2

---

## ✅ Confirmed (previously unknown, now set)

- **office_address**: `2847 Peachtree Industrial Blvd`
- **location**: `Atlanta`

## ✏️ Modified

- **business_hours.timezone**:
  - Before: `Eastern time`
  - After: `Eastern Time (ET)`
- **emergency_definition**:
  - Before: `We handle fire alarm systems, fire sprinkler installation and repair, fire extinguisher servicing, and we do annual inspections for commercial buildings., We get emergency calls at all hours — sprinkler leaks, fire alarms going off, and our current answering service just takes messages., Then they email or text us, and our on-call technician has to figure out if it's a real emergency., Clara Rep: What would you define as a true emergency for Apex?, Basically anything where there's active water damage or a life safety issue., Client: A fire alarm going off and the system won't reset., A sprinkler head break or a sprinkler leak with water flowing., Clara Rep: What about non-emergency calls that come in after hours?, Client: If it's not an emergency — like someone wants to schedule an inspection or get a quote — just collect their info and let them know we'll call back the next business day., Now let me show you how Clara would handle one of these after-hours emergency calls...`
  - After: `We also have a half day on Saturday — 8 AM to 12 PM — for emergency pickups and parts., You mentioned sprinkler leaks and fire alarms that won't reset., Active sprinkler leak or sprinkler head break with water flowing., Fire alarm system in active alarm that cannot be reset., Any impairment to a fire protection system in an occupied building — like a sprinkler system down in a hospital., Even if someone says it's urgent, extinguisher requests should always be treated as non-emergency., For fire alarm and fire extinguisher jobs, those can be created automatically once we get the integration set up., Also, if anyone from the fire department calls, that should always be treated as priority, even if it's technically not an emergency.`
  - Added: `We also have a half day on Saturday — 8 AM to 12 PM — for emergency pickups and parts.`, `You mentioned sprinkler leaks and fire alarms that won't reset.`, `Active sprinkler leak or sprinkler head break with water flowing.`, `Fire alarm system in active alarm that cannot be reset.`, `Any impairment to a fire protection system in an occupied building — like a sprinkler system down in a hospital.`, `Even if someone says it's urgent, extinguisher requests should always be treated as non-emergency.`, `For fire alarm and fire extinguisher jobs, those can be created automatically once we get the integration set up.`, `Also, if anyone from the fire department calls, that should always be treated as priority, even if it's technically not an emergency.`
  - Removed: `We handle fire alarm systems, fire sprinkler installation and repair, fire extinguisher servicing, and we do annual inspections for commercial buildings.`, `We get emergency calls at all hours — sprinkler leaks, fire alarms going off, and our current answering service just takes messages.`, `Then they email or text us, and our on-call technician has to figure out if it's a real emergency.`, `Clara Rep: What would you define as a true emergency for Apex?`, `Basically anything where there's active water damage or a life safety issue.`, `Client: A fire alarm going off and the system won't reset.`, `A sprinkler head break or a sprinkler leak with water flowing.`, `Clara Rep: What about non-emergency calls that come in after hours?`, `Client: If it's not an emergency — like someone wants to schedule an inspection or get a quote — just collect their info and let them know we'll call back the next business day.`, `Now let me show you how Clara would handle one of these after-hours emergency calls...`
- **emergency_routing_rules.who_to_call**:
  - Before: `(404) 555-0187, (404) 555-0234`
  - After: `(404) 555-0187, (404) 555-0299, (404) 555-0234`
  - Added: `(404) 555-0299`
- **emergency_routing_rules.order**:
  - Before: `1. (404) 555-0187, 2. (404) 555-0234`
  - After: `1. (404) 555-0187, 2. (404) 555-0299, 3. (404) 555-0234`
  - Added: `2. (404) 555-0299`, `3. (404) 555-0234`
  - Removed: `2. (404) 555-0234`
- **non_emergency_routing_rules.details**:
  - Before: `non-emergency calls that come in after hours?

Client: If it's not an emergency — like someone wants to schedule an inspection or get a quote — just collect their info and let them know we'll call back the next business day.`
  - After: `non-emergency.`
- **integration_constraints**:
  - Before: `(empty array)`
  - After: `Client: Yes, very important. Clara should never create sprinkler jobs in ServiceTrade. Sprinkler work always goes through our dispatch team manually. For fire alarm and fire extinguisher jobs, those can be created automatically once we get the integration set up. But for now, just collect the info.`
  - Added: `Client: Yes, very important. Clara should never create sprinkler jobs in ServiceTrade. Sprinkler work always goes through our dispatch team manually. For fire alarm and fire extinguisher jobs, those can be created automatically once we get the integration set up. But for now, just collect the info.`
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
  - Before: `apex-fire-protection-demo.txt`
  - After: `apex-fire-protection-onboarding.txt`
- **updated_at**:
  - Before: `2026-03-04T16:11:32.353Z`
  - After: `2026-03-04T16:11:32.370Z`

## 🔍 Questions Resolved

- ~~Exact billing/office address not confirmed~~
- ~~Fallback routing if transfer fails not defined~~
- ~~Call transfer timeout not specified~~
- ~~Integration constraints not discussed~~

## ❓ Remaining Questions

- Transfer timeout still not specified

---
*Total changes: 13 | Confirmed: 2 | Modified: 11 | Added: 0 | Removed: 0*