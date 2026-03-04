# Changelog — Brightspark Electrical
**Account ID:** brightspark-electrical-f65626
**Updated:** 2026-03-04T16:11:32.382Z
**Version:** v1 → v2

---

## ✅ Confirmed (previously unknown, now set)

- **office_address**: `1205 East Washington Street`

## ✏️ Modified

- **company_name**:
  - Before: `BrightSpark Electrical`
  - After: `Brightspark Electrical`
- **services_supported**:
  - Before: `electrical, renovation, service_calls`
  - After: `electrical`
  - Removed: `renovation`, `service_calls`
- **emergency_definition**:
  - Before: `We do everything — new construction wiring, panel upgrades, lighting installations, generator installs, troubleshooting, and emergency electrical work., Clara Rep: What would you consider an electrical emergency?, A generator failure during a power outage — especially for businesses that depend on backup power like medical offices., Electrical fires or burning smell from panels., Clara Rep: And if someone calls after hours with a real emergency, who should Clara try to reach?, Client: First try our main emergency line, which is (602) 555-0789., Clara Rep: And non-emergency after-hours calls?, [Clara demonstrates handling an emergency power outage call]`
  - After: `You mentioned total power loss, exposed live wires, electrical fires, and generator failures., Electrical fire or smell of burning from an electrical panel., Generator failure during a power outage, especially for medical facilities, data centers, or refrigeration businesses., One rule: if someone calls about a standard electrical outlet not working or a light that went out, that is NOT an emergency, even at night.`
  - Added: `You mentioned total power loss, exposed live wires, electrical fires, and generator failures.`, `Electrical fire or smell of burning from an electrical panel.`, `Generator failure during a power outage, especially for medical facilities, data centers, or refrigeration businesses.`, `One rule: if someone calls about a standard electrical outlet not working or a light that went out, that is NOT an emergency, even at night.`
  - Removed: `We do everything — new construction wiring, panel upgrades, lighting installations, generator installs, troubleshooting, and emergency electrical work.`, `Clara Rep: What would you consider an electrical emergency?`, `A generator failure during a power outage — especially for businesses that depend on backup power like medical offices.`, `Electrical fires or burning smell from panels.`, `Clara Rep: And if someone calls after hours with a real emergency, who should Clara try to reach?`, `Client: First try our main emergency line, which is (602) 555-0789.`, `Clara Rep: And non-emergency after-hours calls?`, `[Clara demonstrates handling an emergency power outage call]`
- **emergency_routing_rules.who_to_call**:
  - Before: `(602) 555-0789, (602) 555-0456`
  - After: `(602) 555-0789, (602) 555-0456, (602) 555-0333`
  - Added: `(602) 555-0333`
- **emergency_routing_rules.order**:
  - Before: `1. (602) 555-0789, 2. (602) 555-0456`
  - After: `1. (602) 555-0789, 2. (602) 555-0456, 3. (602) 555-0333`
  - Added: `3. (602) 555-0333`
- **emergency_routing_rules.fallback**:
  - Before: `backup power like medical offices.`
  - After: `backup.`
- **call_transfer_rules.fail_message**:
  - Before: `backup power like medical offices.`
  - After: `backup.`
- **integration_constraints**:
  - Before: `(empty array)`
  - After: `Client: No automated job creation in Jobber. Just collect the info and our office will enter it manually. We've had bad experiences with automated systems creating duplicate jobs.`
  - Added: `Client: No automated job creation in Jobber. Just collect the info and our office will enter it manually. We've had bad experiences with automated systems creating duplicate jobs.`
- **questions_or_unknowns**:
  - Before: `Exact billing/office address not confirmed, Integration constraints not discussed`
  - After: `(empty array)`
  - Removed: `Exact billing/office address not confirmed`, `Integration constraints not discussed`
- **version**:
  - Before: `v1`
  - After: `v2`
- **source**:
  - Before: `demo_call_transcript`
  - After: `onboarding_transcript`
- **source_file**:
  - Before: `brightspark-electrical-demo.txt`
  - After: `brightspark-electrical-onboarding.txt`
- **updated_at**:
  - Before: `2026-03-04T16:11:32.364Z`
  - After: `2026-03-04T16:11:32.380Z`

## 🔍 Questions Resolved

- ~~Exact billing/office address not confirmed~~
- ~~Integration constraints not discussed~~

---
*Total changes: 14 | Confirmed: 1 | Modified: 13 | Added: 0 | Removed: 0*