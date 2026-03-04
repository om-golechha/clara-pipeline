# Changelog — Guardian Alarm Services
**Account ID:** guardian-alarm-7821b7
**Updated:** 2026-03-04T16:11:32.384Z
**Version:** v1 → v2

---

## ✏️ Modified

- **company_name**:
  - Before: `Guardian Alarm`
  - After: `Guardian Alarm Services`
- **location**:
  - Before: `Dallas, Texas`
  - After: `Dallas`
- **emergency_definition**:
  - Before: `We also do some fire alarm work but that's maybe 20% of our business., Clara Rep: For after-hours situations, what constitutes an emergency?, Client: If a customer's alarm system is going off and they can't disarm it — that's an emergency., Clara Rep: And for those urgent situations after hours, who should the call go to?, Let me show you how Clara handles a typical alarm emergency call...`
  - After: `Fire alarm activation at a monitored site., For emergency routing, you mentioned the on-call tech at (214) 555-0891 and backup at (214) 555-0445., Clara Rep: So different routing based on the type of emergency — that's important., If someone calls and says they're from a property management company, those calls are always priority — treat them like VIP customers even if it's not an emergency.`
  - Added: `Fire alarm activation at a monitored site.`, `For emergency routing, you mentioned the on-call tech at (214) 555-0891 and backup at (214) 555-0445.`, `Clara Rep: So different routing based on the type of emergency — that's important.`, `If someone calls and says they're from a property management company, those calls are always priority — treat them like VIP customers even if it's not an emergency.`
  - Removed: `We also do some fire alarm work but that's maybe 20% of our business.`, `Clara Rep: For after-hours situations, what constitutes an emergency?`, `Client: If a customer's alarm system is going off and they can't disarm it — that's an emergency.`, `Clara Rep: And for those urgent situations after hours, who should the call go to?`, `Let me show you how Clara handles a typical alarm emergency call...`
- **emergency_routing_rules.who_to_call**:
  - Before: `(214) 555-0891, (214) 555-0445`
  - After: `(214) 555-0891, (214) 555-0445, (214) 555-0777`
  - Added: `(214) 555-0777`
- **emergency_routing_rules.order**:
  - Before: `1. (214) 555-0891, 2. (214) 555-0445`
  - After: `1. (214) 555-0891, 2. (214) 555-0445, 3. (214) 555-0777`
  - Added: `3. (214) 555-0777`
- **emergency_routing_rules.fallback**:
  - Before: `backup guy at (214) 555-0445.`
  - After: `If the call fails after all attempts, tell the caller their issue has been logged and someone will call back within 30 minutes.`
- **call_transfer_rules.fail_message**:
  - Before: `backup guy at (214) 555-0445.`
  - After: `If the call fails after all attempts, tell the caller their issue has been logged and someone will call back within 30 minutes.`
- **integration_constraints**:
  - Before: `(empty array)`
  - After: `Client: For now, don't create anything in ConnectWise automatically. Just capture the information. We want to manually review before anything goes into our system. Maybe in Phase 2 we'll automate that.`
  - Added: `Client: For now, don't create anything in ConnectWise automatically. Just capture the information. We want to manually review before anything goes into our system. Maybe in Phase 2 we'll automate that.`
- **vip_routing**:
  - Before: `(empty array)`
  - After: `priority — treat them like VIP customers even if it's not an emergency.`
  - Added: `priority — treat them like VIP customers even if it's not an emergency.`
- **questions_or_unknowns**:
  - Before: `Integration constraints not discussed`
  - After: `(empty array)`
  - Removed: `Integration constraints not discussed`
- **version**:
  - Before: `v1`
  - After: `v2`
- **source**:
  - Before: `demo_call_transcript`
  - After: `onboarding_transcript`
- **source_file**:
  - Before: `guardian-alarm-services-demo.txt`
  - After: `guardian-alarm-services-onboarding.txt`
- **updated_at**:
  - Before: `2026-03-04T16:11:32.366Z`
  - After: `2026-03-04T16:11:32.383Z`

## 🔍 Questions Resolved

- ~~Integration constraints not discussed~~

---
*Total changes: 14 | Confirmed: 0 | Modified: 14 | Added: 0 | Removed: 0*