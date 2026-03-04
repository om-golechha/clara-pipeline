# Retell AI Import Guide — Ben's Electric Solutions (v1 Draft)

> ⚠️ **This is the v1 draft configuration based on the demo call only.** Some fields are incomplete because they were not confirmed during the demo. A v2 configuration will be available after the onboarding call.

---

## Agent Name
**Clara — Ben's Electric Solutions**

## System Prompt
Copy the `system_prompt` value from `v1/agent-spec.json` and paste it into Retell's System Prompt field.

## Key Configuration Notes

| Setting | Value | Status |
|---|---|---|
| Language | en-US | ✅ Ready |
| Business Hours | NOT YET CONFIRMED | ⚠️ Do NOT state hours |
| Transfer Number | Ben's cell — NOT CAPTURED | ⚠️ Must obtain |
| Notification Email | ben@benselectricsolutionsteam.com | ✅ Ready |
| Transfer Timeout | 30 seconds | ✅ Default |

## ⚠️ Incomplete Fields — Must Be Resolved Before Going Live

1. **Business hours** — Ben did not state hours during the demo. Do not configure hours until confirmed.
2. **Transfer phone number** — Ben's cell number was not captured. Must ask before enabling transfers.
3. **Timezone** — Calgary is Mountain Time, but should be explicitly confirmed.
4. **Office address** — Not stated in demo.

## Next Steps
Wait for the onboarding call to confirm missing details, then use the v2 agent-spec and retell-import-guide.
