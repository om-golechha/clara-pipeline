# Changelog: Ben's Electric Solutions
## v1 → v2 | Onboarding Update

**Account:** Ben's Electric Solutions (bens-electric-001)
**Updated:** 2026-03-04
**Total changes:** 12

---

### CONFIRMED — Previously Unknown, Now Set

| Field | v1 Value | v2 Value | Status |
|---|---|---|---|
| `business_hours.days` | *(empty — not stated in demo)* | Monday, Tuesday, Wednesday, Thursday, Friday | **CONFIRMED** |
| `business_hours.start` | *(empty)* | 8:30 AM | **CONFIRMED** |
| `business_hours.end` | *(empty)* | 5:00 PM | **CONFIRMED** |
| `business_hours.timezone` | *(empty)* | Mountain Time (MT) — Calgary, Alberta | **CONFIRMED** |

---

### NEW — Data Added in Onboarding

| Field | v1 Value | v2 Value | Status |
|---|---|---|---|
| `notification_email` | *(not present)* | info@benselectricsolutionsteam.com | **NEW** |
| `service_call_fee.callout_fee` | *(not present)* | $115 | **NEW** |
| `service_call_fee.hourly_rate` | *(not present)* | $98/hour (residential) | **NEW** |
| `service_call_fee.billing_increment` | *(not present)* | Half-hour increments | **NEW** |
| `service_call_fee.mention_policy` | *(not present)* | Only mention if customer asks | **NEW** |
| `phone_setup.device` | *(not present)* | Android | **NEW** |
| `phone_setup.forwarding` | *(not present)* | Forward on no-answer/decline to Clara | **NEW** |
| `vip_routing[0]` | One property manager (gas stations) | G&M Pressure Washing / Shelley K — manages Chevron and SOS gas stations (~20 locations) | **CONFIRMED + ENRICHED** |

---

### PRESERVED — Unchanged from v1

The following fields were carried forward without changes:
- `company_name`: Ben's Electric Solutions
- `contact_name`: Ben Penoyer
- `contact_email`: ben@benselectricsolutionsteam.com
- `location`: Calgary, Alberta, Canada
- `crm`: Jobber
- `services_supported`: All 10 service categories preserved
- `services_not_offered`: Gemstone lights, Full hot tub installation
- `team_size`: 3 journeymen, 2 subcontractors, plus Ben and incoming Greg
- `emergency_routing_rules.who_to_call`: Ben Penoyer (owner)
- `booking_rules`: All 3 rules preserved

---

### QUESTIONS RESOLVED

| v1 Unknown | Resolution |
|---|---|
| Exact business hours | **RESOLVED:** Monday–Friday, 8:30 AM – 5:00 PM |
| Timezone | **RESOLVED:** Mountain Time (MT) — confirmed by Calgary location |
| Whether non-emergency after-hours calls should go to voicemail or be collected | **RESOLVED:** Clara collects details, follow up next business day |

### QUESTIONS STILL OPEN (v2)

- Ben's second personal phone number (for call transfers) — not yet set up
- Greg's contact details and start date for call routing — not confirmed
- Exact office/billing address — not confirmed
- Whether Clara should handle outbound calls or only inbound
- Shelley K's direct phone number and G&M contact details — provided in chat (not in transcript audio)
